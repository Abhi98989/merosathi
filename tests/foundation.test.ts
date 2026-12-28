import { describe, it, expect, beforeEach } from "vitest";
import { RoleName } from "@prisma/client";
import { NEPAL_77_DISTRICTS } from "@/modules/weather/districts-data";
import { PERMISSIONS, resolveEffectivePermissions } from "@/modules/auth/permissions";
import { hashPassword, verifyPassword } from "@/modules/auth/password";
import {
  sanitizeArticleHtml,
  extractYoutubeVideoId,
  buildYoutubeEmbedUrl,
  slugify,
  estimateReadingTimeMinutes,
} from "@/lib/sanitize";
import { assertRateLimit, checkRateLimit, resetRateLimitStore } from "@/lib/rate-limit";
import { RateLimitError } from "@/lib/errors";

describe("Phase 2 Foundation", () => {
  describe("Nepal 77 Districts Dataset", () => {
    it("contains exactly 77 unique districts across all 7 provinces", () => {
      expect(NEPAL_77_DISTRICTS).toHaveLength(77);

      const codes = new Set(NEPAL_77_DISTRICTS.map((d) => d.code));
      expect(codes.size).toBe(77);

      const provinces = new Set(NEPAL_77_DISTRICTS.map((d) => d.provinceNumber));
      expect(provinces).toEqual(new Set([1, 2, 3, 4, 5, 6, 7]));

      for (const d of NEPAL_77_DISTRICTS) {
        expect(d.latitude).toBeGreaterThan(26);
        expect(d.latitude).toBeLessThan(31);
        expect(d.longitude).toBeGreaterThan(80);
        expect(d.longitude).toBeLessThan(89);
        expect(d.nameEn.length).toBeGreaterThan(0);
        expect(d.nameNe.length).toBeGreaterThan(0);
      }
    });
  });

  describe("Authentication & RBAC", () => {
    it("hashes and verifies passwords securely", async () => {
      const hash = await hashPassword("StrongPass!2026");
      expect(hash).not.toBe("StrongPass!2026");
      expect(await verifyPassword("StrongPass!2026", hash)).toBe(true);
      expect(await verifyPassword("WrongPassword", hash)).toBe(false);
    });

    it("grants ADMIN all permissions regardless of overrides", () => {
      const perms = resolveEffectivePermissions(RoleName.ADMIN, [], [
        { key: PERMISSIONS.ARTICLE_PUBLISH, granted: false },
      ]);
      expect(perms.has(PERMISSIONS.ARTICLE_PUBLISH)).toBe(true);
      expect(perms.has(PERMISSIONS.USERS_MANAGE)).toBe(true);
    });

    it("restricts EDITOR publish by default and allows explicit override grant", () => {
      const defaults = resolveEffectivePermissions(
        RoleName.EDITOR,
        [PERMISSIONS.ARTICLE_CREATE, PERMISSIONS.ARTICLE_EDIT],
        []
      );
      expect(defaults.has(PERMISSIONS.ARTICLE_CREATE)).toBe(true);
      expect(defaults.has(PERMISSIONS.ARTICLE_PUBLISH)).toBe(false);

      const withPublish = resolveEffectivePermissions(
        RoleName.EDITOR,
        [PERMISSIONS.ARTICLE_CREATE, PERMISSIONS.ARTICLE_EDIT],
        [{ key: PERMISSIONS.ARTICLE_PUBLISH, granted: true }]
      );
      expect(withPublish.has(PERMISSIONS.ARTICLE_PUBLISH)).toBe(true);
    });
  });

  describe("Sanitization & YouTube Validation", () => {
    it("strips script tags and unsafe event handlers while preserving editorial HTML", () => {
      const dirty = `<p>Hello</p><script>alert(1)</script><img src="https://example.com/a.jpg" onerror="alert(2)" alt="ok" /><a href="javascript:alert(3)">bad</a>`;
      const clean = sanitizeArticleHtml(dirty);
      expect(clean).toContain("<p>Hello</p>");
      expect(clean).not.toContain("<script>");
      expect(clean).not.toContain("onerror");
      expect(clean).not.toContain("javascript:");
    });

    it("extracts valid YouTube video IDs and rejects untrusted domains", () => {
      expect(extractYoutubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
      expect(extractYoutubeVideoId("https://youtu.be/dQw4w9WgXcQ?t=12")).toBe("dQw4w9WgXcQ");
      expect(extractYoutubeVideoId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
      expect(extractYoutubeVideoId("https://evil.example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
      expect(buildYoutubeEmbedUrl("dQw4w9WgXcQ")).toBe(
        "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0"
      );
    });

    it("creates clean slugs and reading times", () => {
      expect(slugify("Nepal Travel Guide 2026!")).toBe("nepal-travel-guide-2026");
      expect(estimateReadingTimeMinutes("<p>" + "word ".repeat(450) + "</p>")).toBe(3);
    });
  });

  describe("Rate Limiting", () => {
    beforeEach(() => resetRateLimitStore());

    it("enforces request caps within a sliding window", () => {
      expect(checkRateLimit({ key: "login:1.2.3.4", limit: 2, windowMs: 60_000 }).allowed).toBe(true);
      expect(checkRateLimit({ key: "login:1.2.3.4", limit: 2, windowMs: 60_000 }).allowed).toBe(true);
      expect(() =>
        assertRateLimit({ key: "login:1.2.3.4", limit: 2, windowMs: 60_000 })
      ).toThrow(RateLimitError);
    });
  });
});
