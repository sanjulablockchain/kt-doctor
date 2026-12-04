import type { NetworkBrand } from "@/data/network";

/* Where on this site a link to a network brand sits. Each place gets its own
   utm_campaign, so the brand's analytics can tell which one sent a visitor. */
export type ReferralPlacement = "heroCard" | "networkCard" | "networkPage";

/* Tracked outbound links, keyed by network brand id. The one place these URLs
   live: components ask `brandHref` instead of building query strings.
   - heroCard: the "No kid left out" card on the homepage hero
   - networkCard: the One Network cards on the homepage
   - networkPage: the cards on /network
   A brand or placement missing here falls back to the brand's plain
   externalUrl, untracked. */
export const REFERRAL_URLS: Partial<Record<string, Record<ReferralPlacement, string>>> = {
  laipt: {
    heroCard: "https://www.laipt.org/?utm_source=ktdoctor&utm_medium=referral&utm_campaign=hero_card",
    networkCard: "https://www.laipt.org/?utm_source=ktdoctor&utm_medium=referral&utm_campaign=network_card",
    networkPage: "https://www.laipt.org/?utm_source=ktdoctor&utm_medium=referral&utm_campaign=network_page",
  },
};

// Generic so a brand already known to have an externalUrl gets a plain string.
export function brandHref<B extends Pick<NetworkBrand, "id" | "externalUrl">>(
  brand: B,
  placement: ReferralPlacement
): string | B["externalUrl"] {
  return REFERRAL_URLS[brand.id]?.[placement] ?? brand.externalUrl;
}
