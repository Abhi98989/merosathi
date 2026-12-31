import { query, withTransaction } from "../../config/database";
import { LanguageCode, PostStatus } from "./post.validation";

export interface PostTranslationRecord {
  id: string;
  post_id: string;
  language_code: LanguageCode;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  meta_title: string | null;
  meta_description: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface PostMediaRecord {
  id: string;
  media_id: string;
  display_order: number;
  file_name: string;
  file_url: string;
  media_type: "image" | "video";
  mime_type: string;
}

export interface PostDetailRecord {
  id: string;
  category_id: string;
  category_name: string;
  category_slug: string;
  author_id: string;
  author_name: string;
  featured_image_id: string | null;
  featured_image_url: string | null;
  status: PostStatus;
  published_at: Date | null;
  created_at: Date;
  updated_at: Date;
  translations: PostTranslationRecord[];
  media: PostMediaRecord[];
}

export interface PublicPostListItem {
  id: string;
  status: PostStatus;
  published_at: Date | null;
  created_at: Date;
  updated_at: Date;
  category: { id: string; name: string; slug: string };
  author: { id: string; name: string };
  featured_image: { id: string; url: string } | null;
  translation: {
    language_code: LanguageCode;
    title: string;
    slug: string;
    excerpt: string | null;
    meta_title: string | null;
    meta_description: string | null;
  };
}

type QueryRunner = (text: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;

async function fetchPostDetailWithClient(
  runQuery: QueryRunner,
  postId: string
): Promise<PostDetailRecord | null> {
  const postRes = await runQuery(
    `SELECT p.id, p.category_id, c.name AS category_name, c.slug AS category_slug,
            p.author_id, u.name AS author_name,
            p.featured_image_id, m.file_url AS featured_image_url,
            p.status, p.published_at, p.created_at, p.updated_at
     FROM posts p
     JOIN categories c ON c.id = p.category_id
     JOIN users u ON u.id = p.author_id
     LEFT JOIN media m ON m.id = p.featured_image_id
     WHERE p.id = $1`,
    [postId]
  );

  const row = postRes.rows[0];
  if (!row) return null;

  const [trRes, mediaRes] = await Promise.all([
    runQuery(
      `SELECT id, post_id, language_code, title, slug, excerpt, content,
              meta_title, meta_description, created_at, updated_at
       FROM post_translations
       WHERE post_id = $1
       ORDER BY language_code ASC`,
      [postId]
    ),
    runQuery(
      `SELECT pm.id, pm.media_id, pm.display_order,
              m.file_name, m.file_url, m.media_type, m.mime_type
       FROM post_media pm
       JOIN media m ON m.id = pm.media_id
       WHERE pm.post_id = $1
       ORDER BY pm.display_order ASC, pm.created_at ASC`,
      [postId]
    ),
  ]);

  return {
    ...row,
    translations: trRes.rows,
    media: mediaRes.rows,
  } as unknown as PostDetailRecord;
}

export const postRepository = {
  async findById(id: string): Promise<PostDetailRecord | null> {
    return fetchPostDetailWithClient(query, id);
  },

  async findPublicList(params: {
    lang: LanguageCode;
    page: number;
    limit: number;
    categorySlug?: string;
    search?: string;
  }) {
    const offset = (params.page - 1) * params.limit;
    const values: unknown[] = [params.lang];
    const conditions: string[] = [
      `p.status = 'published'`,
      `pt.language_code = $1`,
    ];

    if (params.categorySlug) {
      values.push(params.categorySlug);
      conditions.push(`c.slug = $${values.length}`);
    }

    if (params.search) {
      values.push(`%${params.search}%`);
      const idx = values.length;
      conditions.push(
        `(pt.title ILIKE $${idx} OR pt.excerpt ILIKE $${idx} OR pt.content ILIKE $${idx})`
      );
    }

    const where = `WHERE ${conditions.join(" AND ")}`;

    const [rowsRes, countRes] = await Promise.all([
      query(
        `SELECT p.id, p.status, p.published_at, p.created_at, p.updated_at,
                c.id AS category_id, c.name AS category_name, c.slug AS category_slug,
                u.id AS author_id, u.name AS author_name,
                m.id AS featured_image_id, m.file_url AS featured_image_url,
                pt.language_code, pt.title, pt.slug, pt.excerpt,
                pt.meta_title, pt.meta_description
         FROM posts p
         JOIN post_translations pt ON pt.post_id = p.id
         JOIN categories c ON c.id = p.category_id
         JOIN users u ON u.id = p.author_id
         LEFT JOIN media m ON m.id = p.featured_image_id
         ${where}
         ORDER BY p.published_at DESC NULLS LAST, p.created_at DESC
         LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
        [...values, params.limit, offset]
      ),
      query<{ count: number }>(
        `SELECT COUNT(*)::int AS count
         FROM posts p
         JOIN post_translations pt ON pt.post_id = p.id
         JOIN categories c ON c.id = p.category_id
         ${where}`,
        values
      ),
    ]);

    const items: PublicPostListItem[] = rowsRes.rows.map((r) => ({
      id: r.id,
      status: r.status,
      published_at: r.published_at,
      created_at: r.created_at,
      updated_at: r.updated_at,
      category: { id: r.category_id, name: r.category_name, slug: r.category_slug },
      author: { id: r.author_id, name: r.author_name },
      featured_image: r.featured_image_id
        ? { id: r.featured_image_id, url: r.featured_image_url }
        : null,
      translation: {
        language_code: r.language_code,
        title: r.title,
        slug: r.slug,
        excerpt: r.excerpt,
        meta_title: r.meta_title,
        meta_description: r.meta_description,
      },
    }));

    return { items, total: countRes.rows[0]?.count ?? 0 };
  },

  async findPublicBySlug(lang: LanguageCode, slug: string) {
    const match = await query<{ post_id: string }>(
      `SELECT pt.post_id
       FROM post_translations pt
       JOIN posts p ON p.id = pt.post_id
       WHERE p.status = 'published'
         AND pt.language_code = $1
         AND pt.slug = $2`,
      [lang, slug]
    );

    const postId = match.rows[0]?.post_id;
    if (!postId) return null;

    const full = await fetchPostDetailWithClient(query, postId);
    if (!full) return null;

    const activeTranslation = full.translations.find((t) => t.language_code === lang) ?? null;
    const alternateTranslations = full.translations
      .filter((t) => t.language_code !== lang)
      .map((t) => ({ language_code: t.language_code, slug: t.slug, title: t.title }));

    return {
      id: full.id,
      status: full.status,
      published_at: full.published_at,
      created_at: full.created_at,
      updated_at: full.updated_at,
      category: { id: full.category_id, name: full.category_name, slug: full.category_slug },
      author: { id: full.author_id, name: full.author_name },
      featured_image: full.featured_image_id
        ? { id: full.featured_image_id, url: full.featured_image_url }
        : null,
      translation: activeTranslation,
      alternates: alternateTranslations,
      media: full.media,
    };
  },

  async findAdminList(params: {
    page: number;
    limit: number;
    status?: PostStatus;
    categoryId?: string;
    lang?: "en" | "ne" | "both";
    sort?: "newest" | "oldest";
    search?: string;
  }) {
    const offset = (params.page - 1) * params.limit;
    const values: unknown[] = [];
    const conditions: string[] = [];

    if (params.status) {
      values.push(params.status);
      conditions.push(`p.status = $${values.length}`);
    }
    if (params.categoryId) {
      values.push(params.categoryId);
      conditions.push(`p.category_id = $${values.length}`);
    }
    if (params.lang === "en" || params.lang === "ne") {
      values.push(params.lang);
      conditions.push(
        `EXISTS (SELECT 1 FROM post_translations pt WHERE pt.post_id = p.id AND pt.language_code = $${values.length})`
      );
    } else if (params.lang === "both") {
      conditions.push(
        `(SELECT COUNT(*) FROM post_translations pt WHERE pt.post_id = p.id) = 2`
      );
    }
    if (params.search) {
      values.push(`%${params.search}%`);
      const idx = values.length;
      conditions.push(
        `EXISTS (SELECT 1 FROM post_translations pt WHERE pt.post_id = p.id AND (pt.title ILIKE $${idx} OR pt.slug ILIKE $${idx}))`
      );
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const orderDir = params.sort === "oldest" ? "ASC" : "DESC";

    // Constant-query batch load (eliminates N+1 and omits heavy `content` bodies from list view)
    const [postsRes, countRes] = await Promise.all([
      query(
        `SELECT p.id, p.category_id, c.name AS category_name, c.slug AS category_slug,
                p.author_id, u.name AS author_name,
                p.featured_image_id, m.file_url AS featured_image_url,
                p.status, p.published_at, p.created_at, p.updated_at
         FROM posts p
         JOIN categories c ON c.id = p.category_id
         JOIN users u ON u.id = p.author_id
         LEFT JOIN media m ON m.id = p.featured_image_id
         ${where}
         ORDER BY p.updated_at ${orderDir}
         LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
        [...values, params.limit, offset]
      ),
      query<{ count: number }>(`SELECT COUNT(*)::int AS count FROM posts p ${where}`, values),
    ]);

    const postIds = postsRes.rows.map((r) => String(r.id));
    const translationsByPost = new Map<string, PostTranslationRecord[]>();

    if (postIds.length > 0) {
      const trRes = await query<PostTranslationRecord>(
        `SELECT id, post_id, language_code, title, slug, excerpt,
                NULL::text AS content, meta_title, meta_description, created_at, updated_at
         FROM post_translations
         WHERE post_id = ANY($1::uuid[])
         ORDER BY language_code ASC`,
        [postIds]
      );
      for (const tr of trRes.rows) {
        const list = translationsByPost.get(tr.post_id) ?? [];
        list.push(tr);
        translationsByPost.set(tr.post_id, list);
      }
    }

    const items: PostDetailRecord[] = postsRes.rows.map((row) => ({
      ...(row as unknown as Omit<PostDetailRecord, "translations" | "media">),
      translations: translationsByPost.get(String(row.id)) ?? [],
      media: [],
    }));

    return {
      items,
      total: countRes.rows[0]?.count ?? 0,
    };
  },

  async createWithTransaction(input: {
    categoryId: string;
    authorId: string;
    featuredImageId: string | null;
    status: PostStatus;
    publishedAt: Date | null;
    translations: Array<{
      language_code: LanguageCode;
      title: string;
      slug: string;
      excerpt: string | null;
      content: string | null;
      meta_title: string | null;
      meta_description: string | null;
    }>;
    media: Array<{ media_id: string; display_order: number }>;
  }): Promise<PostDetailRecord> {
    return withTransaction(async (client) => {
      const postRes = await client.query<{ id: string }>(
        `INSERT INTO posts (category_id, author_id, featured_image_id, status, published_at)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [
          input.categoryId,
          input.authorId,
          input.featuredImageId,
          input.status,
          input.publishedAt,
        ]
      );
      const postId = postRes.rows[0]!.id;

      for (const tr of input.translations) {
        await client.query(
          `INSERT INTO post_translations
             (post_id, language_code, title, slug, excerpt, content, meta_title, meta_description)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            postId,
            tr.language_code,
            tr.title,
            tr.slug,
            tr.excerpt,
            tr.content,
            tr.meta_title,
            tr.meta_description,
          ]
        );
      }

      for (const m of input.media) {
        await client.query(
          `INSERT INTO post_media (post_id, media_id, display_order)
           VALUES ($1, $2, $3)`,
          [postId, m.media_id, m.display_order]
        );
      }

      return (await fetchPostDetailWithClient((t, p) => client.query(t, p), postId))!;
    });
  },

  /**
   * Updates post metadata and independently upserts ONLY the provided translations.
   * Never overwrites or deletes the other language when updating one language.
   */
  async updateWithTransaction(
    postId: string,
    input: {
      categoryId?: string;
      featuredImageId?: string | null;
      hasFeaturedImageField?: boolean;
      status?: PostStatus;
      publishedAt?: Date | null;
      hasPublishedAtField?: boolean;
      translations?: Array<{
        language_code: LanguageCode;
        title: string;
        slug: string;
        excerpt: string | null;
        content: string | null;
        meta_title: string | null;
        meta_description: string | null;
      }>;
      media?: Array<{ media_id: string; display_order: number }>;
    }
  ): Promise<PostDetailRecord | null> {
    return withTransaction(async (client) => {
      const existing = await client.query<{ id: string }>(
        `SELECT id FROM posts WHERE id = $1`,
        [postId]
      );
      if (existing.rowCount === 0) return null;

      const setClauses: string[] = [];
      const values: unknown[] = [postId];

      if (input.categoryId !== undefined) {
        values.push(input.categoryId);
        setClauses.push(`category_id = $${values.length}`);
      }
      if (input.hasFeaturedImageField) {
        values.push(input.featuredImageId ?? null);
        setClauses.push(`featured_image_id = $${values.length}`);
      }
      if (input.status !== undefined) {
        values.push(input.status);
        setClauses.push(`status = $${values.length}`);
      }
      if (input.hasPublishedAtField) {
        values.push(input.publishedAt ?? null);
        setClauses.push(`published_at = $${values.length}`);
      }

      if (setClauses.length > 0) {
        await client.query(`UPDATE posts SET ${setClauses.join(", ")} WHERE id = $1`, values);
      }

      if (input.translations) {
        for (const tr of input.translations) {
          await client.query(
            `INSERT INTO post_translations
               (post_id, language_code, title, slug, excerpt, content, meta_title, meta_description)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             ON CONFLICT (post_id, language_code) DO UPDATE
               SET title = EXCLUDED.title,
                   slug = EXCLUDED.slug,
                   excerpt = EXCLUDED.excerpt,
                   content = EXCLUDED.content,
                   meta_title = EXCLUDED.meta_title,
                   meta_description = EXCLUDED.meta_description`,
            [
              postId,
              tr.language_code,
              tr.title,
              tr.slug,
              tr.excerpt,
              tr.content,
              tr.meta_title,
              tr.meta_description,
            ]
          );
        }
      }

      if (input.media !== undefined) {
        await client.query(`DELETE FROM post_media WHERE post_id = $1`, [postId]);
        for (const m of input.media) {
          await client.query(
            `INSERT INTO post_media (post_id, media_id, display_order)
             VALUES ($1, $2, $3)`,
            [postId, m.media_id, m.display_order]
          );
        }
      }

      return fetchPostDetailWithClient((t, p) => client.query(t, p), postId);
    });
  },

  async updateStatus(postId: string, status: PostStatus): Promise<PostDetailRecord | null> {
    const res = await query<{ id: string }>(
      `UPDATE posts
       SET status = $2,
           published_at = CASE
             WHEN $2 = 'published' AND published_at IS NULL THEN NOW()
             ELSE published_at
           END
       WHERE id = $1
       RETURNING id`,
      [postId, status]
    );
    if (res.rowCount === 0) return null;
    return fetchPostDetailWithClient(query, postId);
  },

  async deleteById(postId: string): Promise<boolean> {
    const res = await query(`DELETE FROM posts WHERE id = $1`, [postId]);
    return (res.rowCount ?? 0) > 0;
  },
};
