import { query } from "../../config/database";

export const dashboardRepository = {
  async getStats() {
    const res = await query<{
      published_posts: number;
      draft_posts: number;
      archived_posts: number;
      total_categories: number;
      total_media: number;
      total_users: number;
    }>(
      `SELECT
        (SELECT COUNT(*) FROM posts WHERE status = 'published')::int AS published_posts,
        (SELECT COUNT(*) FROM posts WHERE status = 'draft')::int AS draft_posts,
        (SELECT COUNT(*) FROM posts WHERE status = 'archived')::int AS archived_posts,
        (SELECT COUNT(*) FROM categories)::int AS total_categories,
        (SELECT COUNT(*) FROM media)::int AS total_media,
        (SELECT COUNT(*) FROM users WHERE is_active = TRUE)::int AS total_users`
    );
    return (
      res.rows[0] ?? {
        published_posts: 0,
        draft_posts: 0,
        archived_posts: 0,
        total_categories: 0,
        total_media: 0,
        total_users: 0,
      }
    );
  },

  async getRecentPosts(limit = 5) {
    const [publishedRes, draftsRes] = await Promise.all([
      query(
        `SELECT p.id, p.status, p.published_at, p.updated_at, c.name AS category_name,
                u.name AS author_name,
                COALESCE(
                  (SELECT pt.title FROM post_translations pt WHERE pt.post_id = p.id AND pt.language_code = 'en' LIMIT 1),
                  (SELECT pt.title FROM post_translations pt WHERE pt.post_id = p.id LIMIT 1)
                ) AS title
         FROM posts p
         JOIN categories c ON c.id = p.category_id
         JOIN users u ON u.id = p.author_id
         WHERE p.status = 'published'
         ORDER BY p.published_at DESC NULLS LAST
         LIMIT $1`,
        [limit]
      ),
      query(
        `SELECT p.id, p.status, p.published_at, p.updated_at, c.name AS category_name,
                u.name AS author_name,
                COALESCE(
                  (SELECT pt.title FROM post_translations pt WHERE pt.post_id = p.id AND pt.language_code = 'en' LIMIT 1),
                  (SELECT pt.title FROM post_translations pt WHERE pt.post_id = p.id LIMIT 1)
                ) AS title
         FROM posts p
         JOIN categories c ON c.id = p.category_id
         JOIN users u ON u.id = p.author_id
         WHERE p.status = 'draft'
         ORDER BY p.updated_at DESC
         LIMIT $1`,
        [limit]
      ),
    ]);

    return {
      recentlyPublished: publishedRes.rows,
      recentlyUpdatedDrafts: draftsRes.rows,
    };
  },
};
