import { describe, it, expect } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithIntl as render } from "@/lib/test-utils";
import Home from "./page";

async function renderHome(locale: "en" | "es" = "en") {
  const ui = await Home({ params: Promise.resolve({ locale }) });
  render(ui, locale);
}

describe("Home page", () => {
  it("renders links to find a doctor and find a clinic", async () => {
    await renderHome();

    expect(screen.getByRole("link", { name: /find a doctor/i })).toHaveAttribute(
      "href",
      "/doctors"
    );
    expect(screen.getByRole("link", { name: /find a clinic/i })).toHaveAttribute(
      "href",
      "/locations"
    );
  });

  it("routes every booking call to action through the options chooser, not straight to Healow", async () => {
    await renderHome();

    // Hero slide 1 button, its same-day and telehealth cards, the network
    // panel row, hero slide 2 button, and the bottom navy banner.
    const bookingTriggers = screen.getAllByRole("button", { name: /^book/i });
    expect(bookingTriggers).toHaveLength(6);
    expect(screen.queryByRole("link", { name: /^book/i })).not.toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(bookingTriggers[0]);

    // Scoped to the dialog: the page carries its own phone links, which would
    // otherwise match the call option's number too.
    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByRole("button", { name: /book online/i })).toBeInTheDocument();
    expect(dialog.getByRole("link", { name: /text us/i })).toHaveAttribute(
      "href",
      "sms:+16262987121"
    );
    // The call option leads with the number rather than a "Call us" label.
    expect(dialog.getByRole("link", { name: /361-5437/ })).toHaveAttribute(
      "href",
      "tel:+18183615437"
    );
  });

  it("renders a network teaser section linking to /network", async () => {
    await renderHome();
    expect(screen.getAllByText("St. Gianna Medical Group").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("LA Intensive Pediatric Therapy").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("St. Joseph Hospital Negombo").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("link", { name: /see the full network/i })).toHaveAttribute(
      "href",
      "/network"
    );
  });

  it("renders a foundation teaser section with a Donate Now link", async () => {
    await renderHome();
    expect(screen.getByText("Kids and Teens Foundation")).toBeInTheDocument();
    const donateLink = screen.getByRole("link", { name: /donate now/i });
    expect(donateLink).toHaveAttribute("href", "https://kidsandteensfoundation.org/donate/");
  });

  it("renders a floating Donate tab linking to the foundation donate page", async () => {
    await renderHome();
    const donateTab = screen.getByRole("link", {
      name: /donate to the kids and teens foundation/i,
    });
    expect(donateTab).toHaveAttribute(
      "href",
      "https://kidsandteensfoundation.org/donate/"
    );
    expect(donateTab).toHaveAttribute("target", "_blank");
  });

  it("renders a careers teaser linking to /careers", async () => {
    await renderHome();
    expect(screen.getByRole("link", { name: /join our team/i })).toHaveAttribute(
      "href",
      "/careers"
    );
  });

  // The hero's "Why families choose us" slide shares this label with the
  // teaser further down, so the check covers both.
  it("renders an insurance teaser linking to /insurance", async () => {
    await renderHome();
    const links = screen.getAllByRole("link", { name: /see accepted insurance/i });
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link).toHaveAttribute("href", "/insurance");
    }
  });

  it("renders a standalone Resources section with the real resources and a link to /resources", async () => {
    await renderHome();
    expect(screen.getByText("Our Doctors")).toBeInTheDocument();
    expect(screen.getByText("Vaccine Schedule")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /browse all resources/i })).toHaveAttribute(
      "href",
      "/resources"
    );
  });

  it("renders a services pill cloud section with links to individual service pages", async () => {
    await renderHome();
    expect(screen.getByText("Comprehensive Pediatric Services")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Telehealth" })).toHaveAttribute(
      "href",
      "/services/telehealth"
    );
    expect(screen.getByRole("link", { name: "Well Child Exam" })).toHaveAttribute(
      "href",
      "/services/well-child-exam"
    );
    expect(screen.getByRole("link", { name: /view all services/i })).toHaveAttribute(
      "href",
      "/services"
    );
  });

  it("renders a Featured Stories section linking to the on-site blog post pages", async () => {
    await renderHome();
    expect(screen.getByText("Featured Stories")).toBeInTheDocument();
    const storyLink = screen.getByRole("link", { name: /flu, rsv and covid season/i });
    expect(storyLink).toHaveAttribute("href", "/blog/cold-flu-rsv-season-2026");
  });

  it("shows only the four newest stories in Featured Stories, new posts first", async () => {
    await renderHome();
    const hrefs = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"))
      .filter((href) => href?.startsWith("/blog/"));
    expect(hrefs).toEqual([
      "/blog/cold-flu-rsv-season-2026",
      "/blog/holiday-travel-health-checklist",
      "/blog/autism-awareness-month",
      "/blog/breathe-easy-this-winter",
    ]);
  });

  it("renders a Trusted Partners & Affiliations section with all 7 real partner logos", async () => {
    await renderHome();
    // The hero's logo strip carries the same logos, so each appears in both.
    expect(screen.getByText("Trusted Partners & Affiliations")).toBeInTheDocument();
    for (const name of [
      "Children's Hospital Los Angeles",
      "Cedars-Sinai",
      "LA Care Health Plan",
      "Optum",
      "Molina Healthcare",
      "Regal Medical Group",
      "Providence",
    ]) {
      expect(screen.getAllByAltText(name).length).toBeGreaterThanOrEqual(1);
    }
  });

  it("renders a FAQ section with the section heading and first question", async () => {
    await renderHome();
    expect(screen.getByText("Frequently Asked Questions")).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /what should i bring to my child's first visit/i,
      })
    ).toBeInTheDocument();
  });

  it("emits FAQPage JSON-LD structured data", async () => {
    const { container } = (() => {
      return { container: document.body };
    })();
    await renderHome();
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).not.toBeNull();
    expect(script!.innerHTML).toContain("FAQPage");
  });

  it("renders the hero heading and CTA copy in Spanish when locale is es", async () => {
    await renderHome("es");
    expect(screen.getByText("Lo conocemos de por vida.")).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: /reservar una cita/i }).length
    ).toBeGreaterThanOrEqual(1);
  });

  it("renders the services pill-cloud eyebrow and heading in Spanish when locale is es", async () => {
    await renderHome("es");
    expect(screen.getByText("Servicios Pediátricos Integrales")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver todos los servicios/i })).toHaveAttribute(
      "href",
      "/es/services"
    );
  });

  it("renders the services pill-cloud labels in Spanish when locale is es", async () => {
    await renderHome("es");
    expect(screen.getByRole("link", { name: "Telesalud" })).toHaveAttribute(
      "href",
      "/es/services/telehealth"
    );
    expect(screen.getByRole("link", { name: "Examen de Niño Sano" })).toHaveAttribute(
      "href",
      "/es/services/well-child-exam"
    );
  });

  it("renders the Featured Stories heading in Spanish when locale is es", async () => {
    await renderHome("es");
    expect(screen.getByText("Historias Destacadas")).toBeInTheDocument();
  });

  it("renders the Featured Stories card titles in Spanish when locale is es", async () => {
    await renderHome("es");
    expect(
      screen.getByText("Temporada de Gripe, VRS y COVID: Cuándo Traer a su Hijo a Consulta")
    ).toBeInTheDocument();
  });

  it("renders the Resources section heading in Spanish when locale is es", async () => {
    await renderHome("es");
    expect(
      screen.getByText("Todo lo que su familia necesita, en un solo lugar.")
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver todos los recursos/i })).toHaveAttribute(
      "href",
      "/es/resources"
    );
  });

  it("renders a telehealth teaser linking to /services/telehealth", async () => {
    await renderHome();
    expect(screen.getByRole("link", { name: /learn about telehealth/i })).toHaveAttribute(
      "href",
      "/services/telehealth"
    );
  });

  it("renders the telehealth teaser CTA in Spanish when locale is es", async () => {
    await renderHome("es");
    expect(screen.getByRole("link", { name: /conozca la telesalud/i })).toHaveAttribute(
      "href",
      "/es/services/telehealth"
    );
  });

  // The hero's after-hours card shares this CTA label with the teaser further
  // down, so the check covers both.
  it("renders an after-hours urgent care teaser linking to the external partner site", async () => {
    await renderHome();
    expect(
      screen.getByText("Sick after six? Our doors are still open.")
    ).toBeInTheDocument();
    const ctas = screen.getAllByRole("link", { name: /get urgent care now/i });
    expect(ctas).toHaveLength(2);
    for (const cta of ctas) {
      expect(cta).toHaveAttribute("href", "https://pediatricafterhour.com/");
      expect(cta).toHaveAttribute("target", "_blank");
    }
  });

  it("renders the after-hours teaser heading in Spanish when locale is es", async () => {
    await renderHome("es");
    expect(
      screen.getByText("¿Enfermo después de las seis? Nuestras puertas siguen abiertas.")
    ).toBeInTheDocument();
  });

  it("states the confirmed 95 doctors in the team heading", async () => {
    await renderHome();
    expect(screen.getByRole("heading", { name: "95 doctors" })).toBeInTheDocument();
  });

  it("states the confirmed 95 doctors in the team heading in Spanish", async () => {
    await renderHome("es");
    expect(screen.getByRole("heading", { name: "95 médicos" })).toBeInTheDocument();
  });
});
