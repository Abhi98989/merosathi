import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app";
import { env } from "../src/config/env";
import * as db from "../src/config/database";
import { sanitizeArticleHtml, stripHtmlToText } from "../src/utils/html-sanitizer";
import { detectFileSignatureFromBuffer } from "../src/utils/file-signature";
import { createPostSchema } from "../src/modules/posts/post.validation";
import { postRepository } from "../src/modules/posts/post.repository";
import { postService } from "../src/modules/posts/post.service";
import { userRepository } from "../src/modules/users/user.repository";

const app = createApp();

function signToken(id: string, role: "admin" | "editor") {
  return jwt.sign({ sub: id, role }, env.JWT_SECRET, { expiresIn: "1h" });
}

describe("Security, Validation, Caching & N+1 Audit Verification", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("1. Rich-Text HTML Sanitization (Stored XSS Prevention)", () => {
    it("strips script tags, event handlers, iframes, and javascript: URLs", () => {
      const malicious = `
        <h2>Safe Heading</h2>
        <p onclick="alert(1)">Hello <img src="https://example.com/a.jpg" onerror="fetch('https://evil.test')" /></p>
        <script>document.cookie</script>
        <iframe src="https://evil.test/phish"></iframe>
        <a href="javascript:alert('xss')" target="_blank">Bad Link</a>
        <a href="https://merodigitalsathi.com" target="_blank">Good Link</a>
      `;
      const clean = sanitizeArticleHtml(malicious)!;
      expect(clean).toContain("<h2>Safe Heading</h2>");
      expect(clean).not.toContain("<script");
      expect(clean).not.toContain("onerror");
      expect(clean).not.toContain("onclick");
      expect(clean).not.toContain("<iframe");
      expect(clean).not.toContain("javascript:");
      expect(clean).toContain('rel="noopener noreferrer nofollow"');
    });

    it("accurately counts visible text length after stripping HTML", () => {
      expect(stripHtmlToText("<p>Hello <strong>Nepal</strong>!</p>")).toBe("Hello Nepal!");
    });
  });

  describe("2. Bilingual Post Validation Limits", () => {
    const validUuid = "11111111-1111-4111-8111-111111111111";
    const longBody = "<p>" + "Nepal travel guide with verified local insights. ".repeat(4) + "</p>";

    it("accepts valid English + Nepali Unicode titles and slugs", () => {
      const res = createPostSchema.safeParse({
        category_id: validUuid,
        status: "published",
        translations: [
          {
            language_code: "en",
            title: "Complete Guide to Mustang Trekking",
            slug: "mustang-trekking-guide",
            excerpt: "Permits, best seasons, and itinerary for Upper Mustang.",
            content: longBody,
            meta_title: "Mustang Trekking Guide",
            meta_description: "Everything you need to know about Mustang trekking in Nepal.",
          },
          {
            language_code: "ne",
            title: "मुस्ताङ यात्राको सम्पूर्ण मार्गदर्शिका",
            slug: "मुस्ताङ-यात्रा-मार्गदर्शिका",
            excerpt: "उपल्लो मुस्ताङ भ्रमणका लागि आवश्यक जानकारी।",
            content: "<p>" + "मुस्ताङ नेपालको अत्यन्त सुन्दर हिमाली जिल्ला हो। ".repeat(4) + "</p>",
            meta_title: "मुस्ताङ यात्रा गाइड",
            meta_description: "मुस्ताङ भ्रमण, मौसम र अनुमतिपत्र सम्बन्धी उपयोगी जानकारी।",
          },
        ],
      });
      expect(res.success).toBe(true);
    });

    it("rejects short title, overlong SEO fields, and publishing with <100 visible chars", () => {
      const shortTitle = createPostSchema.safeParse({
        category_id: validUuid,
        status: "draft",
        translations: [{ language_code: "en", title: "Hi" }],
      });
      expect(shortTitle.success).toBe(false);

      const shortPublish = createPostSchema.safeParse({
        category_id: validUuid,
        status: "published",
        translations: [
          {
            language_code: "en",
            title: "Valid English Title Here",
            content: "<p>Too short to publish.</p>",
          },
        ],
      });
      expect(shortPublish.success).toBe(false);

      const longSeo = createPostSchema.safeParse({
        category_id: validUuid,
        status: "draft",
        translations: [
          {
            language_code: "en",
            title: "Valid English Title Here",
            meta_title: "A".repeat(71),
          },
        ],
      });
      expect(longSeo.success).toBe(false);
    });
  });

  describe("3. File Signature (Magic Bytes) Verification", () => {
    it("detects valid JPEG, PNG, WebP, MP4, and WebM magic bytes", () => {
      expect(
        detectFileSignatureFromBuffer(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))
      ).toEqual({ mediaType: "image", mimeType: "image/jpeg", extension: ".jpg" });

      expect(
        detectFileSignatureFromBuffer(
          Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])
        )
      ).toEqual({ mediaType: "image", mimeType: "image/png", extension: ".png" });

      expect(
        detectFileSignatureFromBuffer(Buffer.from("RIFF\x00\x00\x00\x00WEBP\x00\x00", "latin1"))
      ).toEqual({ mediaType: "image", mimeType: "image/webp", extension: ".webp" });

      expect(
        detectFileSignatureFromBuffer(Buffer.from("\x00\x00\x00\x18ftypisom\x00\x00", "latin1"))
      ).toEqual({ mediaType: "video", mimeType: "video/mp4", extension: ".mp4" });

      expect(
        detectFileSignatureFromBuffer(Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0, 0, 0, 0, 0]))
      ).toEqual({ mediaType: "video", mimeType: "video/webm", extension: ".webm" });
    });

    it("rejects executable (MZ), HTML/XSS, and SVG payloads disguised as images", () => {
      expect(detectFileSignatureFromBuffer(Buffer.from("MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00"))).toBeNull();
      expect(detectFileSignatureFromBuffer(Buffer.from("<html><script>alert(1)</script></html>"))).toBeNull();
      expect(detectFileSignatureFromBuffer(Buffer.from("<svg onload=alert(1)></svg>"))).toBeNull();
    });
  });

  describe("4. CSRF Origin Protection & HTTP Caching Headers", () => {
    it("blocks cookie-authenticated mutations from untrusted Origin with 403", async () => {
      const token = signToken("11111111-1111-4111-8111-111111111111", "admin");
      const res = await request(app)
        .post("/api/v1/admin/categories")
        .set("Cookie", `mds_admin_token=${token}`)
        .set("Origin", "https://evil-attacker.example")
        .send({ name: "Injected" });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it("sets Cache-Control: public on public routes and no-store, private on admin/auth routes", async () => {
      vi.spyOn(db, "query").mockResolvedValue({ rows: [], rowCount: 0 } as never);

      const pubRes = await request(app).get("/api/v1/categories");
      expect(pubRes.headers["cache-control"]).toContain("public");
      expect(pubRes.headers["vary"]).toContain("Accept-Language");
      expect(pubRes.headers["x-request-id"]).toBeTruthy();

      const adminRes = await request(app).get("/api/v1/admin/posts");
      expect(adminRes.status).toBe(401);
      expect(adminRes.headers["cache-control"]).toContain("no-store");
      expect(adminRes.headers["cache-control"]).toContain("private");
    });
  });

  describe("5. N+1 Query Regression Guard (Constant Query Count)", () => {
    it("executes exactly 3 queries for 20 admin posts and omits heavy content bodies", async () => {
      const fakePosts = Array.from({ length: 20 }, (_, i) => ({
        id: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
        category_id: "11111111-1111-4111-8111-111111111111",
        category_name: "Travel",
        category_slug: "travel",
        author_id: "22222222-2222-4222-8222-222222222222",
        author_name: "Admin",
        featured_image_id: null,
        featured_image_url: null,
        status: "published",
        published_at: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
      }));

      const querySpy = vi
        .spyOn(db, "query")
        .mockResolvedValueOnce({ rows: fakePosts, rowCount: 20 } as never)
        .mockResolvedValueOnce({ rows: [{ count: 20 }], rowCount: 1 } as never)
        .mockResolvedValueOnce({
          rows: fakePosts.map((p) => ({
            id: p.id,
            post_id: p.id,
            language_code: "en",
            title: "Sample Post",
            slug: "sample-post",
            excerpt: "Excerpt",
            content: null,
            meta_title: null,
            meta_description: null,
            created_at: new Date(),
            updated_at: new Date(),
          })),
          rowCount: 20,
        } as never);

      const result = await postRepository.findAdminList({ page: 1, limit: 20 });
      expect(result.items).toHaveLength(20);
      expect(querySpy).toHaveBeenCalledTimes(3);
      expect(result.items[0]!.translations[0]!.content).toBeNull();
    });
  });

  describe("6. RBAC & IDOR Protection on Posts", () => {
    it("prevents editors from editing another author's post (IDOR)", async () => {
      const editor = {
        id: "33333333-3333-4333-8333-333333333333",
        name: "Editor One",
        email: "editor@merodigitalsathi.com",
        role: "editor" as const,
      };
      vi.spyOn(userRepository, "findById").mockResolvedValue({ ...editor, is_active: true } as never);
      vi.spyOn(postRepository, "findById").mockResolvedValue({
        id: "44444444-4444-4444-8444-444444444444",
        author_id: "99999999-9999-4999-8999-999999999999",
        status: "draft",
        translations: [],
        media: [],
      } as never);

      await expect(
        postService.updatePost("44444444-4444-4444-8444-444444444444", { status: "draft" }, editor)
      ).rejects.toThrow("Editors can only modify their own posts");
    });

    it("prevents editors from publishing when EDITOR_CAN_PUBLISH is false", async () => {
      const editor = {
        id: "33333333-3333-4333-8333-333333333333",
        name: "Editor One",
        email: "editor@merodigitalsathi.com",
        role: "editor" as const,
      };

      await expect(
        postService.updatePostStatus("44444444-4444-4444-8444-444444444444", "published", editor)
      ).rejects.toThrow("Editors require publish permission");
    });
  });

  describe("7. Malformed JSON, Strict Settings Allowlist & Public Settings Cache", () => {
    it("returns 400 (not 500) on malformed JSON request body", async () => {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .set("Content-Type", "application/json")
        .send("{ invalid json");

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("rejects unknown keys on PUT /api/v1/admin/settings and serves cached GET /api/v1/settings", async () => {
      const adminToken = signToken("11111111-1111-4111-8111-111111111111", "admin");
      vi.spyOn(userRepository, "findById").mockResolvedValue({
        id: "11111111-1111-4111-8111-111111111111",
        name: "Admin",
        email: "admin@merodigitalsathi.com",
        role: "admin",
        is_active: true,
      } as never);
      vi.spyOn(db, "query").mockResolvedValue({ rows: [], rowCount: 0 } as never);

      const badSettings = await request(app)
        .put("/api/v1/admin/settings")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ arbitrary_untrusted_key: "evil" });
      expect(badSettings.status).toBe(400);

      const pubSettings = await request(app).get("/api/v1/settings");
      expect(pubSettings.status).toBe(200);
      expect(pubSettings.headers["cache-control"]).toContain("public");
    });
  });
});
