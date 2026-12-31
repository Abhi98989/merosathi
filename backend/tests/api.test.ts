import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { env } from "../src/config/env";
import * as db from "../src/config/database";
import { userRepository } from "../src/modules/users/user.repository";
import { categoryRepository } from "../src/modules/categories/category.repository";
import { postRepository } from "../src/modules/posts/post.repository";
import { mediaRepository } from "../src/modules/media/media.repository";
import { classifyMediaType, mediaService } from "../src/modules/media/media.service";
import { createApp } from "../src/app";

const app = createApp();

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const EDITOR_ID = "22222222-2222-4222-8222-222222222222";
const CAT_ID = "33333333-3333-4333-8333-333333333333";
const POST_ID = "44444444-4444-4444-8444-444444444444";
const MEDIA_ID = "55555555-5555-4555-8555-555555555555";

const adminToken = jwt.sign({ sub: ADMIN_ID, role: "admin" }, env.JWT_SECRET, {
  expiresIn: "1h",
});
const editorToken = jwt.sign({ sub: EDITOR_ID, role: "editor" }, env.JWT_SECRET, {
  expiresIn: "1h",
});

const now = new Date();

describe("Mero Digital Sathi Express Backend API", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(userRepository, "findById").mockImplementation(async (id: string) => {
      if (id === ADMIN_ID) {
        return {
          id: ADMIN_ID,
          name: "Admin User",
          email: "admin@merodigitalsathi.com",
          role: "admin",
          is_active: true,
          created_at: now,
          updated_at: now,
        };
      }
      if (id === EDITOR_ID) {
        return {
          id: EDITOR_ID,
          name: "Editor User",
          email: "editor@merodigitalsathi.com",
          role: "editor",
          is_active: true,
          created_at: now,
          updated_at: now,
        };
      }
      return null;
    });
  });

  describe("1. Authentication & Unauthorized Protection", () => {
    it("blocks unauthenticated requests to /api/v1/auth/me and admin routes", async () => {
      const me = await request(app).get("/api/v1/auth/me");
      expect(me.status).toBe(401);
      expect(me.body.success).toBe(false);

      const posts = await request(app).get("/api/v1/admin/posts");
      expect(posts.status).toBe(401);
    });

    it("returns authenticated user on /api/v1/auth/me without password_hash", async () => {
      const res = await request(app)
        .get("/api/v1/auth/me")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe("admin@merodigitalsathi.com");
      expect(res.body.data.password_hash).toBeUndefined();
    });

    it("rejects invalid login payload with 400 validation errors", async () => {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({ email: "not-an-email", password: "123" });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.errors)).toBe(true);
    });
  });

  describe("2. Role-Based Authorization", () => {
    it("forbids editor from admin-only deletion and user management endpoints", async () => {
      const delCat = await request(app)
        .delete(`/api/v1/admin/categories/${CAT_ID}`)
        .set("Authorization", `Bearer ${editorToken}`);
      expect(delCat.status).toBe(403);

      const users = await request(app)
        .get("/api/v1/admin/users")
        .set("Authorization", `Bearer ${editorToken}`);
      expect(users.status).toBe(403);

      const settings = await request(app)
        .get("/api/v1/admin/settings")
        .set("Authorization", `Bearer ${editorToken}`);
      expect(settings.status).toBe(403);
    });

    it("prevents deactivating the last active administrator (409 Conflict)", async () => {
      vi.spyOn(userRepository, "countActiveAdmins").mockResolvedValue(1);
      const res = await request(app)
        .patch(`/api/v1/admin/users/${ADMIN_ID}/status`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ is_active: false });
      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });
  });

  describe("3. Category CRUD & Safe Deletion", () => {
    it("lists public categories with uniform success envelope", async () => {
      vi.spyOn(categoryRepository, "findAll").mockResolvedValue([
        {
          id: CAT_ID,
          name: "Travel",
          slug: "travel",
          description: "Nepal travel guides",
          created_at: now,
          updated_at: now,
          post_count: 2,
        },
      ]);

      const res = await request(app).get("/api/v1/categories");
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].slug).toBe("travel");
    });

    it("prevents deleting a category that still has posts (409 Conflict)", async () => {
      vi.spyOn(categoryRepository, "findById").mockResolvedValue({
        id: CAT_ID,
        name: "Travel",
        slug: "travel",
        description: null,
        created_at: now,
        updated_at: now,
      });
      vi.spyOn(categoryRepository, "countPostsInCategory").mockResolvedValue(3);

      const res = await request(app)
        .delete(`/api/v1/admin/categories/${CAT_ID}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });
  });

  describe("4. Bilingual Posts, Validation, Search & Pagination", () => {
    it("rejects duplicate language_code entries in post creation", async () => {
      const res = await request(app)
        .post("/api/v1/admin/posts")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          category_id: CAT_ID,
          status: "draft",
          translations: [
            { language_code: "en", title: "Post A", content: "Body A" },
            { language_code: "en", title: "Post B", content: "Body B" },
          ],
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("creates bilingual post and returns 201", async () => {
      vi.spyOn(categoryRepository, "findById").mockResolvedValue({
        id: CAT_ID,
        name: "Tourism",
        slug: "tourism",
        description: null,
        created_at: now,
        updated_at: now,
      });
      vi.spyOn(postRepository, "createWithTransaction").mockResolvedValue({
        id: POST_ID,
        category_id: CAT_ID,
        category_name: "Tourism",
        category_slug: "tourism",
        author_id: ADMIN_ID,
        author_name: "Admin User",
        featured_image_id: null,
        featured_image_url: null,
        status: "published",
        published_at: now,
        created_at: now,
        updated_at: now,
        translations: [
          {
            id: "tr-en",
            post_id: POST_ID,
            language_code: "en",
            title: "Visit Mustang",
            slug: "visit-mustang",
            excerpt: "Guide",
            content: "Full guide",
            meta_title: null,
            meta_description: null,
            created_at: now,
            updated_at: now,
          },
          {
            id: "tr-ne",
            post_id: POST_ID,
            language_code: "ne",
            title: "मुस्ताङ यात्रा",
            slug: "mustang-yatra",
            excerpt: "गाइड",
            content: "पूर्ण विवरण",
            meta_title: null,
            meta_description: null,
            created_at: now,
            updated_at: now,
          },
        ],
        media: [],
      });

      const res = await request(app)
        .post("/api/v1/admin/posts")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          category_id: CAT_ID,
          status: "published",
          translations: [
            {
              language_code: "en",
              title: "Visit Mustang",
              slug: "visit-mustang",
              content:
                "<p>Upper Mustang is one of the most remarkable Himalayan destinations in Nepal, offering ancient monasteries, dramatic cliffs, and rich culture.</p>",
            },
            {
              language_code: "ne",
              title: "मुस्ताङ यात्रा",
              slug: "mustang-yatra",
              content:
                "<p>उपल्लो मुस्ताङ नेपालको अत्यन्त सुन्दर हिमाली गन्तव्य हो जहाँ प्राचीन गुम्बा, अनुपम भूगोल र समृद्ध स्थानीय संस्कृति अनुभव गर्न सकिन्छ।</p>",
            },
          ],
        });

      expect(res.status).toBe(201);
      expect(res.body.data.translations).toHaveLength(2);
    });

    it("returns paginated public posts filtered by language and search", async () => {
      vi.spyOn(postRepository, "findPublicList").mockResolvedValue({
        items: [],
        total: 25,
      });

      const res = await request(app).get(
        "/api/v1/posts?lang=ne&page=2&limit=10&search=mustang"
      );

      expect(res.status).toBe(200);
      expect(res.body.pagination).toEqual({
        page: 2,
        limit: 10,
        total: 25,
        totalPages: 3,
      });
    });

    it("rejects unsupported language code in public posts query", async () => {
      const res = await request(app).get("/api/v1/posts?lang=fr");
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("5. Media Validation & Deletion Restriction", () => {
    it("classifies allowed image/video MIME types and rejects executables", () => {
      expect(classifyMediaType("image/jpeg")).toBe("image");
      expect(classifyMediaType("image/webp")).toBe("image");
      expect(classifyMediaType("video/mp4")).toBe("video");
      expect(classifyMediaType("application/x-msdownload")).toBeNull();
      expect(classifyMediaType("text/html")).toBeNull();
    });

    it("blocks deleting media referenced by posts (409 Conflict)", async () => {
      vi.spyOn(mediaRepository, "findById").mockResolvedValue({
        id: MEDIA_ID,
        file_name: "hero.jpg",
        file_url: "http://localhost:4000/uploads/hero.jpg",
        media_type: "image",
        mime_type: "image/jpeg",
        file_size: "102400",
        uploaded_by: ADMIN_ID,
        created_at: now,
      });
      vi.spyOn(mediaRepository, "countReferences").mockResolvedValue(2);

      await expect(mediaService.deleteMedia(MEDIA_ID)).rejects.toThrow(/referenced/i);
    });
  });

  describe("6. PostgreSQL Transaction Rollback", () => {
    it("rolls back transaction and releases client when an operation throws", async () => {
      const queries: string[] = [];
      const release = vi.fn();
      const fakeClient = {
        query: vi.fn(async (sql: string) => {
          queries.push(sql);
          return { rows: [], rowCount: 0 };
        }),
        release,
      };

      vi.spyOn(db.pool, "connect").mockResolvedValue(fakeClient as never);

      await expect(
        db.withTransaction(async () => {
          throw new Error("Simulated constraint failure");
        })
      ).rejects.toThrow("Simulated constraint failure");

      expect(queries).toEqual(["BEGIN", "ROLLBACK"]);
      expect(release).toHaveBeenCalledTimes(1);
    });
  });
});
