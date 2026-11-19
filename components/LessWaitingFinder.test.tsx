import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { screen, within, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithIntl } from "@/lib/test-utils";
import { locations } from "@/data/locations";
import { busynessFor } from "@/data/clinicCapacity";
import { BOOKING_URL } from "@/lib/constants";
import { LessWaitingFinder } from "./LessWaitingFinder";

// Wednesday 10AM in Los Angeles, when every clinic with readable hours is open.
const WED_10AM_LA = new Date("2026-11-04T18:00:00Z");

const beverlyHills = locations.find((l) => l.id === "beverly-hills")!;
const BEVERLY_HILLS = { latitude: beverlyHills.lat!, longitude: beverlyHills.lng! };

function physicalClinics() {
  return locations.filter((l) => typeof l.lat === "number");
}

describe("LessWaitingFinder", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: WED_10AM_LA, toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("lists every physical clinic with a Book here link to its own Healow page", () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);

    const list = screen.getByRole("list", { name: /most openings first/i });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(physicalClinics().length);

    const agoura = physicalClinics().find((l) => l.id === "agoura-hills")!;
    const link = screen.getByRole("link", { name: /book at agoura hills/i });
    expect(link).toHaveAttribute("href", agoura.bookingUrl);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });

  it("falls back to the shared booking link for a clinic with no Healow facility page", () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);

    // Camarillo has no per-facility link (see data/locations.ts).
    expect(screen.getByRole("link", { name: /book at camarillo/i })).toHaveAttribute(
      "href",
      BOOKING_URL
    );
  });

  it("puts the clinics with more openings at the top and highlights only those", () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);

    const items = within(screen.getByRole("list", { name: /most openings first/i })).getAllByRole("listitem");
    const levels = items.map((item) => {
      const name = within(item).getByRole("heading").textContent;
      return busynessFor(physicalClinics().find((l) => l.name === name)!.id);
    });
    const order = { less: 0, typical: 1, more: 2, unknown: 3 } as const;
    expect(levels.map((l) => order[l])).toEqual([...levels.map((l) => order[l])].sort((x, y) => x - y));
    expect(levels[0]).toBe("less");

    const moreOpeningsCount = levels.filter((l) => l === "less").length;
    expect(screen.getAllByText(/^more openings$/i)).toHaveLength(moreOpeningsCount);
    items.forEach((item, i) => {
      const badged = within(item).queryByText(/^more openings$/i) !== null;
      expect(badged).toBe(levels[i] === "less");
    });

    // Open/closed badges stay off the cards ("Open now" is only a filter).
    for (const item of items) expect(item).not.toHaveTextContent(/open now|closed now/i);
  });

  it("filters the list down to the clinics with more openings and back", async () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    const moreOpeningsIds = physicalClinics().filter((l) => busynessFor(l.id) === "less");
    const all = screen.getByRole("button", { name: /^all \(/i });
    const moreOpenings = screen.getByRole("button", { name: /more openings \(/i });
    expect(all).toHaveAttribute("aria-pressed", "true");
    expect(all).toHaveTextContent(`(${physicalClinics().length})`);
    expect(moreOpenings).toHaveTextContent(`(${moreOpeningsIds.length})`);

    await user.click(moreOpenings);
    expect(moreOpenings).toHaveAttribute("aria-pressed", "true");
    const items = within(screen.getByRole("list", { name: /most openings first/i })).getAllByRole("listitem");
    expect(items).toHaveLength(moreOpeningsIds.length);
    for (const item of items) expect(within(item).getByText(/^more openings$/i)).toBeInTheDocument();

    await user.click(all);
    expect(
      within(screen.getByRole("list", { name: /most openings first/i })).getAllByRole("listitem")
    ).toHaveLength(physicalClinics().length);
  });

  it("offers to clear the filters when nothing matches them", async () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    // Pick More openings first, then search for Mission Hills, one of the busiest
    // clinics in the report, so the filtered list comes up empty.
    await user.click(screen.getByRole("button", { name: /more openings \(/i }));
    await user.type(screen.getByRole("searchbox", { name: /city, zip/i }), "Mission Hills");

    const empty = screen.getByRole("status", { name: /no clinic matches those filters/i });
    await user.click(within(empty).getByRole("button", { name: /show all clinics/i }));

    const items = within(screen.getByRole("list", { name: /most openings first/i })).getAllByRole("listitem");
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent(/mission hills/i);
    expect(screen.getByRole("button", { name: /^all \(/i })).toHaveAttribute("aria-pressed", "true");
  });

  it("filters to clinics with Saturday hours and tags them on the card", async () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    const saturday = physicalClinics().filter((l) => /saturday/i.test(l.hours.officeHours));
    expect(saturday.length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^open saturdays$/i)).toHaveLength(saturday.length);

    await user.click(screen.getByRole("button", { name: /open saturday \(/i }));

    const items = within(screen.getByRole("list", { name: /most openings first/i })).getAllByRole("listitem");
    expect(items.map((item) => within(item).getByRole("heading").textContent).sort()).toEqual(
      saturday.map((l) => l.name).sort()
    );
  });

  it("combines filters, and counts each chip against the ones already on", async () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    const both = physicalClinics().filter(
      (l) => busynessFor(l.id) === "less" && /saturday/i.test(l.hours.officeHours)
    );

    await user.click(screen.getByRole("button", { name: /more openings \(/i }));
    const saturdayChip = screen.getByRole("button", { name: /open saturday \(/i });
    expect(saturdayChip).toHaveTextContent(`(${both.length})`);

    await user.click(saturdayChip);
    const items = within(screen.getByRole("list", { name: /most openings first/i })).getAllByRole("listitem");
    expect(items).toHaveLength(both.length);

    // All clears every chip at once.
    await user.click(screen.getByRole("button", { name: /^all \(/i }));
    expect(screen.getByRole("button", { name: /more openings \(/i })).toHaveAttribute("aria-pressed", "false");
    expect(saturdayChip).toHaveAttribute("aria-pressed", "false");
  });

  it("keeps only open clinics under Open now, and greys the chip out when none are", async () => {
    // Wednesday 10AM: every clinic with readable hours is open.
    const { unmount } = renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const openNow = screen.getByRole("button", { name: /open now \(/i });
    expect(openNow).toHaveTextContent(`(${physicalClinics().length})`);
    await user.click(openNow);
    expect(openNow).toHaveAttribute("aria-pressed", "true");
    unmount();

    // Sunday 10AM: no office is open.
    vi.setSystemTime(new Date("2026-11-08T18:00:00Z"));
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);
    const closedChip = screen.getByRole("button", { name: /open now \(/i });
    expect(closedChip).toHaveTextContent("(0)");
    expect(closedChip).toBeDisabled();
  });

  it("explains More openings without naming a report month", () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);
    expect(screen.getByText(/more openings means more of that clinic's appointment time is free/i)).toBeInTheDocument();
    expect(screen.queryByText(/october/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\b2026\b/)).not.toBeInTheDocument();
  });

  it("offers a Call link with each clinic's own number beside Book here", () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);

    const camarillo = physicalClinics().find((l) => l.id === "camarillo")!;
    const call = screen.getByRole("link", { name: /call camarillo/i });
    expect(call).toHaveAttribute("href", "tel:+18054842818");
    expect(call).toHaveTextContent(camarillo.phone);
  });

  it("narrows the list as the visitor types a city or ZIP", async () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    await user.type(screen.getByRole("searchbox", { name: /city, zip/i }), "91301");

    const items = within(screen.getByRole("list", { name: /most openings first/i })).getAllByRole("listitem");
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent(/agoura hills/i);
  });

  it("says when nothing matches and still offers the default booking link", async () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    await user.type(screen.getByRole("searchbox", { name: /city, zip/i }), "Bakersfield");

    // The default link moves into the empty state itself, so it is the next
    // thing a parent sees rather than a footnote.
    const empty = screen.getByRole("status", { name: /no clinic matches/i });
    expect(within(empty).getByRole("link", { name: /book online at any clinic/i })).toHaveAttribute(
      "href",
      BOOKING_URL
    );
  });

  it("always offers the default Healow link for visitors who cannot find their office", () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);

    const fallback = screen.getByRole("link", { name: /book online at any clinic/i });
    expect(fallback).toHaveAttribute("href", BOOKING_URL);
    expect(fallback).toHaveAttribute("target", "_blank");
  });

  it("tells the caller when a booking link is chosen, so the dialog can close", async () => {
    const onChoose = vi.fn();
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={onChoose} />);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    await user.click(screen.getByRole("link", { name: /book at agoura hills/i }));
    expect(onChoose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("link", { name: /book online at any clinic/i }));
    expect(onChoose).toHaveBeenCalledTimes(2);
  });

  it("offers a Back button that returns to the three options", async () => {
    const onBack = vi.fn();
    renderWithIntl(<LessWaitingFinder onBack={onBack} onChoose={() => {}} />);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    await user.click(screen.getByRole("button", { name: /back/i }));

    expect(onBack).toHaveBeenCalled();
  });

  it("sorts by distance within a busyness tier after the visitor shares their location", async () => {
    // Stand in Beverly Hills, one of the clinics with more openings: it must come first.
    const getCurrentPosition = vi.fn((success: PositionCallback) =>
      success({
        coords: BEVERLY_HILLS,
      } as GeolocationPosition)
    );
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition },
    });

    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    await act(async () => {
      await user.click(screen.getByRole("button", { name: /use my location/i }));
    });

    const items = within(screen.getByRole("list", { name: /most openings first/i })).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent(/beverly hills/i);
    expect(items[0]).toHaveTextContent(/0 mi away/i);
  });

  it("explains when the location cannot be read instead of failing silently", async () => {
    const getCurrentPosition = vi.fn((_: PositionCallback, error?: PositionErrorCallback) =>
      error?.({ code: 1, message: "denied" } as GeolocationPositionError)
    );
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition },
    });

    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    await act(async () => {
      await user.click(screen.getByRole("button", { name: /use my location/i }));
    });

    expect(screen.getByRole("status", { name: /location/i })).toHaveTextContent(
      /couldn't get your location/i
    );
  });

  it("translates the finder copy", () => {
    renderWithIntl(<LessWaitingFinder onBack={() => {}} onChoose={() => {}} />, "es");

    expect(screen.getByRole("searchbox", { name: /ciudad, código postal/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /usar mi ubicación/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /reservar en línea en cualquier clínica/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /más citas disponibles \(/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /abiertas el sábado \(/i })).toBeInTheDocument();
  });
});
