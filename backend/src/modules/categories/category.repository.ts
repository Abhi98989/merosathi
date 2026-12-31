import { query } from "../../config/database";

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: Date;
  updated_at: Date;
  post_count?: number;
}

export const categoryRepository = {
  async findAll(): Promise<CategoryRecord[]> {
    const res = await query<CategoryRecord>(
      `SELECT c.id, c.name, c.slug, c.description, c.created_at, c.updated_at,
              COUNT(p.id)::int AS post_count
       FROM categories c
       LEFT JOIN posts p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.name ASC`
    );
    return res.rows;
  },

  async findBySlug(slug: string): Promise<CategoryRecord | null> {
    const res = await query<CategoryRecord>(
      `SELECT id, name, slug, description, created_at, updated_at
       FROM categories
       WHERE slug = $1`,
      [slug]
    );
    return res.rows[0] ?? null;
  },

  async findById(id: string): Promise<CategoryRecord | null> {
    const res = await query<CategoryRecord>(
      `SELECT id, name, slug, description, created_at, updated_at
       FROM categories
       WHERE id = $1`,
      [id]
    );
    return res.rows[0] ?? null;
  },

  async countPostsInCategory(id: string): Promise<number> {
    const res = await query<{ count: number }>(
      `SELECT COUNT(*)::int AS count FROM posts WHERE category_id = $1`,
      [id]
    );
    return res.rows[0]?.count ?? 0;
  },

  async create(input: {
    name: string;
    slug: string;
    description: string | null;
  }): Promise<CategoryRecord> {
    const res = await query<CategoryRecord>(
      `INSERT INTO categories (name, slug, description)
       VALUES ($1, $2, $3)
       RETURNING id, name, slug, description, created_at, updated_at`,
      [input.name, input.slug, input.description]
    );
    return res.rows[0]!;
  },

  async update(
    id: string,
    input: { name: string; slug: string; description: string | null }
  ): Promise<CategoryRecord | null> {
    const res = await query<CategoryRecord>(
      `UPDATE categories
       SET name = $2, slug = $3, description = $4
       WHERE id = $1
       RETURNING id, name, slug, description, created_at, updated_at`,
      [id, input.name, input.slug, input.description]
    );
    return res.rows[0] ?? null;
  },

  async deleteById(id: string): Promise<boolean> {
    const res = await query(`DELETE FROM categories WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  },
};
