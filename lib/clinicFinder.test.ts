import { describe, it, expect } from "vitest";
import type { Location } from "./types";
import {
  distanceMiles,
  matchesFilters,
  matchesQuery,
  rankClinics,
  type ClinicFilter,
  type RankedClinic,
} from "./clinicFinder";

const WED_10AM_LA = new Date("2026-11-04T18:00:00Z");

function clinic(overrides: Partial<Location> & { id: string }): Location {
  return {
    name: overrides.id,
    address: "1 Main St, Somewhere, CA 90000",
    phone: "(818) 361-5437",
    email: "x@ktdoctor.com",
    extension: "",
    description: "",
    hours: { officeHours: "Monday-Friday, 9AM-6PM", telehealthHours: "" },
    photos: [],
    lat: 34.1,
    lng: -118.3,
    ...overrides,
  };
}

describe("distanceMiles", () => {
  it("measures roughly 22 miles as the crow flies from Pasadena to Santa Monica", () => {
    const miles = distanceMiles({ lat: 34.1478, lng: -118.1445 }, { lat: 34.0195, lng: -118.4912 });
    expect(miles).toBeGreaterThan(20);
    expect(miles).toBeLessThan(24);
  });
});

describe("matchesQuery", () => {
  const glendale = clinic({ id: "glendale", name: "Glendale", address: "123 Brand Blvd, Glendale, CA 91203" });

  it("matches the clinic name regardless of case", () => {
    expect(matchesQuery(glendale, "glen")).toBe(true);
  });

  it("matches a ZIP code inside the address", () => {
    expect(matchesQuery(glendale, "91203")).toBe(true);
  });

  it("ignores accents so a Spanish speaker typing Pasadéna still matches", () => {
    const pasadena = clinic({ id: "pasadena", name: "Pasadena" });
    expect(matchesQuery(pasadena, "Pasadéna")).toBe(true);
  });

  it("matches everything on an empty query", () => {
    expect(matchesQuery(glendale, "   ")).toBe(true);
  });

  it("does not match unrelated text", () => {
    expect(matchesQuery(glendale, "Downey")).toBe(false);
  });
});

describe("rankClinics", () => {
  // Capacity 100 each, so `seen` reads as the percentage of capacity used.
  const used = (seen: number) => ({ capacity: 100, appointments: seen, seen });
  const quiet = clinic({ id: "quiet", name: "Quiet" });
  const quieter = clinic({ id: "quieter", name: "Quieter" });
  const steady = clinic({ id: "steady", name: "Steady" });
  const busy = clinic({ id: "busy", name: "Busy" });
  const noFigures = clinic({ id: "no-figures", name: "No figures" });
  const telehealth = clinic({ id: "telehealth", name: "Telehealth", lat: undefined, lng: undefined });
  const capacity = { quiet: used(45), quieter: used(30), steady: used(58), busy: used(80) };

  it("lists less busy clinics first, the emptiest schedule first, unknown last", () => {
    const ranked = rankClinics({
      clinics: [busy, noFigures, steady, quiet, quieter],
      capacity,
      query: "",
      now: WED_10AM_LA,
    });
    expect(ranked.map((r) => r.location.id)).toEqual(["quieter", "quiet", "steady", "busy", "no-figures"]);
    expect(ranked.map((r) => r.busyness)).toEqual(["less", "less", "typical", "more", "unknown"]);
  });

  it("leaves out clinics with no coordinates, which are not places to visit", () => {
    const ranked = rankClinics({ clinics: [telehealth, quiet], capacity, query: "", now: WED_10AM_LA });
    expect(ranked.map((r) => r.location.id)).toEqual(["quiet"]);
  });

  it("filters by the query", () => {
    const ranked = rankClinics({ clinics: [busy, quiet], capacity, query: "bus", now: WED_10AM_LA });
    expect(ranked.map((r) => r.location.id)).toEqual(["busy"]);
  });

  it("orders by distance within a tier when the visitor's position is known", () => {
    const near = clinic({ id: "near", lat: 34.1, lng: -118.3 });
    const far = clinic({ id: "far", lat: 34.5, lng: -118.9 });
    const ranked = rankClinics({
      // The far clinic is emptier, but both are less busy, so nearer wins.
      capacity: { near: used(45), far: used(20) },
      clinics: [far, near],
      query: "",
      now: WED_10AM_LA,
      origin: { lat: 34.1, lng: -118.3 },
    });
    expect(ranked.map((r) => r.location.id)).toEqual(["near", "far"]);
    expect(ranked[0].distanceMiles).toBeCloseTo(0, 1);
    expect(ranked[1].distanceMiles).toBeGreaterThan(30);
  });

  it("never lets distance lift a busier clinic above a less busy one", () => {
    const near = clinic({ id: "near", lat: 34.1, lng: -118.3 });
    const far = clinic({ id: "far", lat: 34.5, lng: -118.9 });
    const ranked = rankClinics({
      capacity: { near: used(80), far: used(30) },
      clinics: [near, far],
      query: "",
      now: WED_10AM_LA,
      origin: { lat: 34.1, lng: -118.3 },
    });
    expect(ranked.map((r) => r.location.id)).toEqual(["far", "near"]);
  });

  it("breaks exact ties by name", () => {
    const b = clinic({ id: "b", name: "Burbank" });
    const a = clinic({ id: "a", name: "Arcadia" });
    const ranked = rankClinics({ clinics: [b, a], capacity: { a: used(40), b: used(40) }, query: "", now: WED_10AM_LA });
    expect(ranked.map((r) => r.location.id)).toEqual(["a", "b"]);
  });

  it("reports whether each clinic is open right now", () => {
    const saturdayOnly = clinic({
      id: "sat",
      hours: { officeHours: "Saturday, 8AM-4PM", telehealthHours: "" },
    });
    const ranked = rankClinics({
      clinics: [quiet, saturdayOnly],
      capacity: { ...capacity, sat: used(40) },
      query: "",
      now: WED_10AM_LA,
    });
    const byId = Object.fromEntries(ranked.map((r) => [r.location.id, r.openNow]));
    expect(byId.quiet).toBe(true);
    expect(byId.sat).toBe(false);
  });

  it("notes which clinics keep Saturday hours", () => {
    const saturday = clinic({
      id: "sat",
      hours: { officeHours: "Monday-Friday, 9AM-6PM; Saturday, 8AM-4PM", telehealthHours: "" },
    });
    const ranked = rankClinics({ clinics: [quiet, saturday], capacity, query: "", now: WED_10AM_LA });
    const byId = Object.fromEntries(ranked.map((r) => [r.location.id, r.openSaturday]));
    expect(byId).toEqual({ quiet: false, sat: true });
  });

  it("carries the share of capacity used through, absent with no figures", () => {
    const ranked = rankClinics({ clinics: [noFigures, quiet], capacity, query: "", now: WED_10AM_LA });
    expect(ranked.find((r) => r.location.id === "quiet")?.utilization).toBeCloseTo(0.45);
    expect(ranked.find((r) => r.location.id === "no-figures")?.utilization).toBeUndefined();
  });
});

describe("matchesFilters", () => {
  const ranked = (overrides: Partial<RankedClinic>): RankedClinic => ({
    location: clinic({ id: "x" }),
    busyness: "typical",
    openNow: true,
    openSaturday: false,
    ...overrides,
  });
  const only = (...filters: ClinicFilter[]) => new Set(filters);

  it("passes everything with no filters on", () => {
    expect(matchesFilters(ranked({ busyness: "more", openNow: false }), only())).toBe(true);
  });

  it("keeps only less busy clinics under More openings", () => {
    expect(matchesFilters(ranked({ busyness: "less" }), only("moreOpenings"))).toBe(true);
    expect(matchesFilters(ranked({ busyness: "typical" }), only("moreOpenings"))).toBe(false);
  });

  it("treats unreadable hours as not open under Open now", () => {
    expect(matchesFilters(ranked({ openNow: true }), only("openNow"))).toBe(true);
    expect(matchesFilters(ranked({ openNow: false }), only("openNow"))).toBe(false);
    expect(matchesFilters(ranked({ openNow: null }), only("openNow"))).toBe(false);
  });

  it("keeps only Saturday clinics under Open Saturday", () => {
    expect(matchesFilters(ranked({ openSaturday: true }), only("openSaturday"))).toBe(true);
    expect(matchesFilters(ranked({ openSaturday: false }), only("openSaturday"))).toBe(false);
  });

  it("requires every active filter at once", () => {
    const both = only("moreOpenings", "openSaturday");
    expect(matchesFilters(ranked({ busyness: "less", openSaturday: true }), both)).toBe(true);
    expect(matchesFilters(ranked({ busyness: "less", openSaturday: false }), both)).toBe(false);
    expect(matchesFilters(ranked({ busyness: "typical", openSaturday: true }), both)).toBe(false);
  });
});
