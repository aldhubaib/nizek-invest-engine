import { describe, expect, test } from "bun:test";
import { isPreviewHost } from "../lib/preview-host";

const PROJECT_ID = "57f14a7a-5532-4754-9f34-2aa508a72629";

describe("Preview host classification", () => {
  test("allows main, numbered-draft, commit, dev, and live preview hosts", () => {
    const previewHosts = [
      `id-preview--${PROJECT_ID}.lovable.app`,
      `id-preview-6--${PROJECT_ID}.lovable.app`,
      `id-preview-a1b2c3d--${PROJECT_ID}.lovable.app`,
      "preview--nizek-invest-engine.lovable.app",
      "preview-4--nizek-invest-engine.lovable.app",
      `id-preview--${PROJECT_ID}.acme.lovable.app`,
      `id-preview--${PROJECT_ID}.gpt-eng.com`,
      `preview--nizek-invest-engine.gptengineer.run`,
      `project--${PROJECT_ID}-dev.lovable.app`,
      `${PROJECT_ID}.lovableproject.com`,
      `${PROJECT_ID}.lovableproject-dev.com`,
      `live--${PROJECT_ID}.acme.lovable.app`,
      `live--${PROJECT_ID}-thr_abc123.acme.lovable.app`,
      `live--${PROJECT_ID}-thr-abc123.acme.gpt-eng.com`,
    ];

    for (const host of previewHosts) {
      expect(isPreviewHost(host)).toBe(true);
    }
  });

  test("keeps the published site, non-dev project hosts, custom domains, and spoofed hosts gated", () => {
    const nonPreviewHosts = [
      "nizek-invest-engine.lovable.app",
      `project--${PROJECT_ID}.lovable.app`,
      `live--${PROJECT_ID}.lovable.app`,
      `id-preview--${PROJECT_ID}.evil.com`,
      `id-preview--${PROJECT_ID}.lovable.app.evil.com`,
      "nizek.com",
      "localhost",
      "",
    ];

    for (const host of nonPreviewHosts) {
      expect(isPreviewHost(host)).toBe(false);
    }
  });
});