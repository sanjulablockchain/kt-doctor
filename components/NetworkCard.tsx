import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { NetworkBrand, NetworkSocialPlatform } from "@/data/network";
import { brandHref, type ReferralPlacement } from "@/data/referralLinks";
import { withBasePath } from "@/lib/basePath";

type NetworkCardProps = {
  brand: NetworkBrand;
  compact?: boolean;
  /* Where the card sits, which picks the brand's tracked link (see
     data/referralLinks.ts). Required so a new usage can't drop tracking. */
  placement: Exclude<ReferralPlacement, "heroCard">;
};

// Single-path brand glyphs on a 24x24 grid, filled with currentColor.
const SOCIAL_ICON_PATHS: Record<NetworkSocialPlatform, string> = {
  facebook:
    "M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  instagram:
    "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z",
  x: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  youtube:
    "M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  linkedin:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  tiktok:
    "M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6c0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64c0 3.33 2.76 5.7 5.69 5.7c3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z",
};

const SOCIAL_PLATFORM_LABELS: Record<NetworkSocialPlatform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  x: "X",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
};

export function NetworkCard({ brand, compact = false, placement }: NetworkCardProps) {
  const t = useTranslations("Network");
  const locale = useLocale();
  const tagline = locale === "es" ? brand.taglineEs : brand.tagline;
  const description = locale === "es" ? brand.descriptionEs : brand.description;
  const services = locale === "es" ? brand.servicesEs : brand.services;

  return (
    <div
      className={`flex h-full flex-col items-center rounded-3xl border p-6 text-center shadow-card transition-all hover:-translate-y-1 hover:shadow-soft ${
        brand.flagship ? "border-teal bg-teal-tint/40" : "border-border bg-surface"
      }`}
    >
      {brand.flagship && (
        <span className="mb-3 rounded-full bg-teal px-3 py-1 font-display text-xs font-semibold uppercase tracking-wide text-white">
          {t("flagshipBadge")}
        </span>
      )}

      <div className="flex h-14 items-center justify-center">
        {brand.logoDarkSrc ? (
          // Theme-aware swap (see .logo-light/.logo-dark in globals.css): the
          // near-black crest ink vanishes on the dark card surface, so a dark
          // variant lights it up. Both carry the same alt; only one shows.
          <>
            <Image
              src={withBasePath(brand.logoSrc)}
              alt={`${brand.name} logo`}
              width={140}
              height={44}
              unoptimized
              className="logo-light h-full w-auto object-contain"
            />
            <Image
              src={withBasePath(brand.logoDarkSrc)}
              alt={`${brand.name} logo`}
              width={140}
              height={44}
              unoptimized
              className="logo-dark h-full w-auto object-contain"
            />
          </>
        ) : (
          <Image
            src={withBasePath(brand.logoSrc)}
            alt={`${brand.name} logo`}
            width={140}
            height={44}
            unoptimized
            className="h-full w-auto object-contain"
          />
        )}
      </div>

      <p className="mt-4 font-display text-lg font-bold text-ink">{brand.name}</p>

      {!compact && <p className="mt-1 text-sm font-semibold text-teal-dark">{tagline}</p>}

      <p className="mt-2 text-sm text-ink-soft">{description}</p>

      {!compact && (
        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
          {services.map((service) => (
            <span
              key={service}
              className="rounded-full bg-teal-tint px-3 py-1 text-xs font-semibold text-teal-dark"
            >
              {service}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto pt-5">
        {brand.internalHref ? (
          <Link
            href={brand.internalHref}
            className="font-display font-semibold text-teal-dark hover:text-teal"
          >
            {t("browseDoctors")} →
          </Link>
        ) : (
          <a
            href={brandHref(brand, placement)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-display font-semibold text-teal-dark hover:text-teal"
          >
            {t("visitSite")} →
          </a>
        )}

        {brand.social && brand.social.length > 0 && (
          <ul className="mt-4 flex flex-wrap justify-center gap-2 border-t border-border pt-4">
            {brand.social.map((social) => (
              <li key={social.platform}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${brand.name} on ${SOCIAL_PLATFORM_LABELS[social.platform]}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-ink-soft transition-colors hover:border-teal hover:bg-teal hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="h-4 w-4">
                    <path d={SOCIAL_ICON_PATHS[social.platform]} />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
