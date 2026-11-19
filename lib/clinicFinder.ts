import type { Location } from "./types";
import {
  busynessOf,
  utilizationOf,
  type Busyness,
  type CapacityFigures,
} from "@/data/clinicCapacity";
import { isOpenAt, isOpenOnDay } from "./clinicHours";

const SATURDAY = 6;

export type LatLng = { lat: number; lng: number };

export type RankedClinic = {
  location: Location;
  busyness: Busyness;
  /** Share of capacity used last report month; undefined with no figures. */
  utilization?: number;
  /** null when the clinic's hours could not be read. */
  openNow: boolean | null;
  /** The office keeps Saturday hours. */
  openSaturday: boolean;
  /** Present only when the visitor's position is known. */
  distanceMiles?: number;
};

export const CLINIC_FILTERS = ["moreOpenings", "openNow", "openSaturday"] as const;
export type ClinicFilter = (typeof CLINIC_FILTERS)[number];

/**
 * True when the clinic passes every active filter (no filters passes all).
 * Unreadable hours never count as open, so "Open now" stays a promise.
 */
export function matchesFilters(clinic: RankedClinic, filters: ReadonlySet<ClinicFilter>): boolean {
  if (filters.has("moreOpenings") && clinic.busyness !== "less") return false;
  if (filters.has("openNow") && clinic.openNow !== true) return false;
  if (filters.has("openSaturday") && !clinic.openSaturday) return false;
  return true;
}

const BUSYNESS_ORDER: Record<Busyness, number> = { less: 0, typical: 1, more: 2, unknown: 3 };

const EARTH_RADIUS_MILES = 3958.8;

export function distanceMiles(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(h));
}

function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/** Case- and accent-insensitive match on the clinic name or address (so a ZIP works). */
export function matchesQuery(location: Location, query: string): boolean {
  const needle = fold(query.trim());
  if (needle === "") return true;
  return fold(`${location.name} ${location.address}`).includes(needle);
}

type RankInput = {
  clinics: Location[];
  capacity: Record<string, CapacityFigures>;
  query: string;
  now: Date;
  origin?: LatLng;
};

function hasCoordinates(location: Location): location is Location & LatLng {
  return typeof location.lat === "number" && typeof location.lng === "number";
}

/**
 * The clinics a visitor could walk into, filtered by their search, least busy
 * first. Within a busyness tier the
 * nearest clinic wins when we know where the visitor is; otherwise the one
 * with the most room in its schedule does, then the alphabet.
 */
export function rankClinics({ clinics, capacity, query, now, origin }: RankInput): RankedClinic[] {
  return clinics
    .filter(hasCoordinates)
    .filter((location) => matchesQuery(location, query))
    .map<RankedClinic>((location) => {
      const utilization = utilizationOf(capacity[location.id]);
      return {
        location,
        busyness: busynessOf(utilization),
        ...(utilization !== undefined ? { utilization } : {}),
        openNow: isOpenAt(location.hours.officeHours, now),
        openSaturday: isOpenOnDay(location.hours.officeHours, SATURDAY),
        ...(origin ? { distanceMiles: distanceMiles(origin, location) } : {}),
      };
    })
    .sort((a, b) => {
      const byTier = BUSYNESS_ORDER[a.busyness] - BUSYNESS_ORDER[b.busyness];
      if (byTier !== 0) return byTier;
      if (a.distanceMiles !== undefined && b.distanceMiles !== undefined) {
        const byDistance = a.distanceMiles - b.distanceMiles;
        if (byDistance !== 0) return byDistance;
      }
      if (a.utilization !== undefined && b.utilization !== undefined) {
        const byLoad = a.utilization - b.utilization;
        if (byLoad !== 0) return byLoad;
      }
      return a.location.name.localeCompare(b.location.name);
    });
}
