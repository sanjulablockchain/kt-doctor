// How busy each clinic is, from the monthly "Location Capacity" report
// (KTMG Weekly Dashboard). Keyed by the location id in data/locations.ts. The
// "offices with less waiting" step of the booking dialog sorts, highlights and
// filters clinics by this.
//
// For each clinic we copy three columns for the report month:
//   capacity      "Location Capacity": provider slots available
//   appointments  "Appointments": slots booked
//   seen          "Patients Seen": patients actually seen
//
// Busyness is the report's own "Achieved %" (patients seen / capacity), the
// share of a clinic's provider time that was actually used. A low share means
// fewer patients in the waiting room per provider and more room for a
// same-day visit.
//
// To refresh: copy the three columns from the new month's report, update
// CAPACITY_REPORT_MONTH, and redeploy. The test keeps every physical clinic
// listed, so none silently falls to "unknown".
//
// Not copied: "Camarillo UC" (no page on this site) and "La Canada
// TeleHealth" (telehealth is not a place to walk into).
//
// Not yet in a report: Newhall (newly acquired, added 2026-12-03). Until it
// has figures it shows as "unknown" (no badge, listed after clinics with
// figures). Add it at the next refresh and drop it from the test's
// notYetReported list.

export const BUSYNESS_LEVELS = ["less", "typical", "more", "unknown"] as const;
export type Busyness = (typeof BUSYNESS_LEVELS)[number];

export type CapacityFigures = {
  capacity: number;
  appointments: number;
  seen: number;
};

/** The report month the figures come from (YYYY-MM). For maintainers; not shown on the site. */
export const CAPACITY_REPORT_MONTH = "2026-10";

/**
 * Below this share of capacity used, a clinic is highlighted as having "More openings".
 * The October 2026 network average was 55%, so this marks clinics clearly
 * quieter than average.
 */
export const LESS_BUSY_BELOW = 0.5;
/** At or above this share, a clinic counts as busier than usual. */
export const MORE_BUSY_FROM = 0.65;

export const clinicCapacity: Record<string, CapacityFigures> = {
  "agoura-hills": { capacity: 375, appointments: 236, seen: 193 },
  arcadia: { capacity: 525, appointments: 443, seen: 320 },
  "beverly-hills": { capacity: 540, appointments: 353, seen: 256 },
  camarillo: { capacity: 1920, appointments: 793, seen: 715 },
  "canyon-country": { capacity: 585, appointments: 477, seen: 331 },
  "culver-city": { capacity: 720, appointments: 615, seen: 424 },
  downey: { capacity: 2040, appointments: 1919, seen: 1438 },
  glendale: { capacity: 780, appointments: 601, seen: 451 },
  hollywood: { capacity: 750, appointments: 709, seen: 449 },
  "la-canada": { capacity: 653, appointments: 402, seen: 313 },
  "la-mirada": { capacity: 1275, appointments: 1022, seen: 553 },
  "mission-hills": { capacity: 660, appointments: 736, seen: 554 },
  northridge: { capacity: 1954, appointments: 1611, seen: 1073 },
  pasadena: { capacity: 1140, appointments: 904, seen: 635 },
  "pico-rivera": { capacity: 420, appointments: 343, seen: 230 },
  "san-fernando": { capacity: 660, appointments: 681, seen: 438 },
  "san-pedro": { capacity: 473, appointments: 444, seen: 320 },
  "santa-monica": { capacity: 735, appointments: 633, seen: 410 },
  tarzana: { capacity: 660, appointments: 540, seen: 392 },
  torrance: { capacity: 885, appointments: 595, seen: 433 },
  valencia: { capacity: 750, appointments: 697, seen: 479 },
  "van-nuys": { capacity: 2220, appointments: 1594, seen: 981 },
  "west-hills": { capacity: 1335, appointments: 1105, seen: 796 },
  whittier: { capacity: 473, appointments: 541, seen: 328 },
};

/** Share of capacity used (0..1+), or undefined when there are no figures. */
export function utilizationOf(figures: CapacityFigures | undefined): number | undefined {
  if (!figures || figures.capacity <= 0) return undefined;
  return figures.seen / figures.capacity;
}

export function busynessOf(utilization: number | undefined): Busyness {
  if (utilization === undefined) return "unknown";
  if (utilization < LESS_BUSY_BELOW) return "less";
  if (utilization < MORE_BUSY_FROM) return "typical";
  return "more";
}

export function busynessFor(locationId: string): Busyness {
  return busynessOf(utilizationOf(clinicCapacity[locationId]));
}
