import { isPreviewHost } from "@/lib/preview-host";

/**
 * Invitation links must point at the public published site. The admin console is
 * often opened from a gated preview host, where an investor link would 401.
 */
export const PUBLIC_SITE_URL = "https://nizek-invest-engine.lovable.app";

export function publicLink(path: string) {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const hostname = typeof window === "undefined" ? "" : window.location.hostname;
  const isPrivateHost =
    !origin ||
    isPreviewHost(hostname) ||
    hostname.includes("lovable.dev") ||
    hostname === "localhost" ||
    hostname === "127.0.0.1";
  return `${isPrivateHost ? PUBLIC_SITE_URL : origin}${path}`;
}
