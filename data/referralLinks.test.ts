import { describe, it, expect } from "vitest";
import { networkBrands } from "@/data/network";
import { REFERRAL_URLS, brandHref } from "./referralLinks";

const laipt = networkBrands.find((b) => b.id === "laipt")!;

describe("referral links", () => {
  it.each([
    ["heroCard", "hero_card"],
    ["networkCard", "network_card"],
    ["networkPage", "network_page"],
  ] as const)("tags the LAIPT %s link with utm_campaign=%s", (placement, campaign) => {
    const url = new URL(brandHref(laipt, placement)!);
    expect(url.origin).toBe("https://www.laipt.org");
    expect(url.pathname).toBe("/");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      utm_source: "ktdoctor",
      utm_medium: "referral",
      utm_campaign: campaign,
    });
  });

  it("only lists brands that exist in the network data", () => {
    const ids = networkBrands.map((b) => b.id);
    for (const id of Object.keys(REFERRAL_URLS)) expect(ids).toContain(id);
  });

  it("falls back to the plain site URL for brands without tracked links", () => {
    const stGianna = networkBrands.find((b) => b.id === "st-gianna")!;
    expect(brandHref(stGianna, "networkPage")).toBe("https://www.sgmdoctor.com");
  });
});
