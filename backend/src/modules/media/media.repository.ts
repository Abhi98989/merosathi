import { query } from "../../config/database";

export type MediaType = "image" | "video";

export interface MediaRecord {
  id: string;
  file_name: string;
  file_url: string;
  media_type: MediaType;
  mime_type: string;
  file_size: string;
  uploaded_by: string | null;
  created_at: Date;
}

export const mediaRepository = {
  async create(input: {
    fileName: string;
    fileUrl: string;
    mediaType: MediaType;
    mimeType: string;
    fileSize: number;
    uploadedBy: string;
  }): Promise<MediaRecord> {
    const res = await query<MediaRecord>(
      `INSERT INTO media (file_name, file_url, media_type, mime_type, file_size, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, file_name, file_url, media_type, mime_type, file_size, uploaded_by, created_at`,
      [
        input.fileName,
        input.fileUrl,
        input.mediaType,
        input.mimeType,
        input.fileSize,
        input.uploadedBy,
      ]
    );
    return res.rows[0]!;
  },

  async findAll(params: { page: number; limit: number; mediaType?: MediaType; search?: string }) {
    const offset = (params.page - 1) * params.limit;
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (params.mediaType) {
      values.push(params.mediaType);
      conditions.push(`media_type = $${values.length}`);
    }
    if (params.search) {
      values.push(`%${params.search}%`);
      conditions.push(`file_name ILIKE $${values.length}`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [rowsRes, countRes] = await Promise.all([
      query<MediaRecord>(
        `SELECT id, file_name, file_url, media_type, mime_type, file_size, uploaded_by, created_at
         FROM media
         ${where}
         ORDER BY created_at DESC
         LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
        [...values, params.limit, offset]
      ),
      query<{ count: number }>(`SELECT COUNT(*)::int AS count FROM media ${where}`, values),
    ]);

    return {
      items: rowsRes.rows,
      total: countRes.rows[0]?.count ?? 0,
    };
  },

  async findById(id: string): Promise<MediaRecord | null> {
    const res = await query<MediaRecord>(
      `SELECT id, file_name, file_url, media_type, mime_type, file_size, uploaded_by, created_at
       FROM media
       WHERE id = $1`,
      [id]
    );
    return res.rows[0] ?? null;
  },

  async countReferences(id: string): Promise<number> {
    const res = await query<{ count: number }>(
      `SELECT (
         (SELECT COUNT(*) FROM posts WHERE featured_image_id = $1) +
         (SELECT COUNT(*) FROM post_media WHERE media_id = $1)
       )::int AS count`,
      [id]
    );
    return res.rows[0]?.count ?? 0;
  },

  async deleteById(id: string): Promise<boolean> {
    const res = await query(`DELETE FROM media WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  },
};
