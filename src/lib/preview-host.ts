const PREVIEW_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"] as const;
const LIVE_PREVIEW_SUFFIXES = [".lovableproject.com", ".lovableproject-dev.com"] as const;

const STATIC_PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const DEV_PROJECT_LABEL = /^project--[0-9a-f-]{36}-dev$/;
const BRANDED_LIVE_LABEL = /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/;
const WORKSPACE_LABEL = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

/**
 * Classifies Lovable preview hosts (main, numbered drafts, commit previews,
 * dev project hosts, and live previews) while treating the published site,
 * custom domains, and non-dev project hosts as public/published.
 */
export function isPreviewHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  if (!host) return false;

  if (LIVE_PREVIEW_SUFFIXES.some((suffix) => host.endsWith(suffix) && host.length > suffix.length)) {
    return true;
  }

  for (const suffix of PREVIEW_SUFFIXES) {
    if (!host.endsWith(suffix)) continue;
    const prefix = host.slice(0, -suffix.length);
    if (!prefix) return false;
    const labels = prefix.split(".");
    const first = labels[0];
    if (!first) return false;

    if (STATIC_PREVIEW_LABEL.test(first) || DEV_PROJECT_LABEL.test(first)) {
      if (labels.length === 1) return true;
      return labels.length === 2 && WORKSPACE_LABEL.test(labels[1] ?? "");
    }

    if (BRANDED_LIVE_LABEL.test(first)) {
      return labels.length === 2 && WORKSPACE_LABEL.test(labels[1] ?? "");
    }

    return false;
  }

  return false;
}

export function isCurrentPreviewHost(): boolean {
  if (typeof window === "undefined") return false;
  return isPreviewHost(window.location.hostname);
}