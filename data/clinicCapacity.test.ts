import { describe, it, expect } from "vitest";
import {
  busynessFor,
  busynessOf,
  CAPACITY_REPORT_MONTH,
  clinicCapacity,
  utilizationOf,
} from "./clinicCapacity";
import { locations } from "./locations";

describe("clinicCapacity", () => {
  it("names only real clinic ids, so a renamed clinic cannot leave a stale entry", () => {
    const ids = new Set(locations.map((l) => l.id));
    for (const id of Object.keys(clinicCapacity)) {
      expect(ids.has(id), `${id} is not a clinic id`).toBe(true);
    }
  });

  it("covers every physical clinic, so none drops to the bottom of the finder by accident", () => {
    // Newhall joined 2026-12-03, after the October 2026 report: it has no
    // figures yet. Remove it from this list once a monthly report includes it.
    const notYetReported = new Set(["newhall"]);
    const physical = locations.filter(
      (l) => typeof l.lat === "number" && !notYetReported.has(l.id)
    );
    for (const clinic of physical) {
      expect(clinicCapacity[clinic.id], `${clinic.id} has no capacity figures`).toBeDefined();
    }
  });

  it("holds plausible figures: positive capacity, seen never above booked", () => {
    for (const [id, f] of Object.entries(clinicCapacity)) {
      expect(f.capacity, id).toBeGreaterThan(0);
      expect(f.seen, id).toBeLessThanOrEqual(f.appointments);
    }
  });

  it("records the report month as YYYY-MM", () => {
    expect(CAPACITY_REPORT_MONTH).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
  });
});

describe("utilizationOf", () => {
  it("is patients seen over capacity, matching the report's Achieved %", () => {
    // October 2026: Downey 1438 / 2040 = 70%, Camarillo 715 / 1920 = 37%.
    expect(Math.round(utilizationOf(clinicCapacity.downey)! * 100)).toBe(70);
    expect(Math.round(utilizationOf(clinicCapacity.camarillo)! * 100)).toBe(37);
  });

  it("is undefined with no figures or no capacity", () => {
    expect(utilizationOf(undefined)).toBeUndefined();
    expect(utilizationOf({ capacity: 0, appointments: 0, seen: 0 })).toBeUndefined();
  });
});

describe("busynessOf", () => {
  it("splits at 50% and 65%", () => {
    expect(busynessOf(0.49)).toBe("less");
    expect(busynessOf(0.5)).toBe("typical");
    expect(busynessOf(0.64)).toBe("typical");
    expect(busynessOf(0.65)).toBe("more");
    expect(busynessOf(undefined)).toBe("unknown");
  });
});

describe("busynessFor", () => {
  it("marks the October 2026 quiet clinics as less busy", () => {
    expect(busynessFor("camarillo")).toBe("less");
    expect(busynessFor("van-nuys")).toBe("less");
    expect(busynessFor("mission-hills")).toBe("more");
  });

  it("reports unknown for a clinic with no figures rather than guessing", () => {
    expect(busynessFor("telehealth")).toBe("unknown");
    expect(busynessFor("newhall")).toBe("unknown");
  });
});
