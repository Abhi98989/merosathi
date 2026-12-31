import { query } from "../../config/database";
import { UserRole } from "../../middleware/auth.middleware";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export type PublicUserRecord = Omit<UserRecord, "password_hash">;

export const userRepository = {
  async findByEmail(email: string): Promise<UserRecord | null> {
    const res = await query<UserRecord>(
      `SELECT id, name, email, password_hash, role, is_active, created_at, updated_at
       FROM users
       WHERE email = $1`,
      [email.toLowerCase()]
    );
    return res.rows[0] ?? null;
  },

  async findById(id: string): Promise<PublicUserRecord | null> {
    const res = await query<PublicUserRecord>(
      `SELECT id, name, email, role, is_active, created_at, updated_at
       FROM users
       WHERE id = $1`,
      [id]
    );
    return res.rows[0] ?? null;
  },

  async findAll(): Promise<PublicUserRecord[]> {
    const res = await query<PublicUserRecord>(
      `SELECT id, name, email, role, is_active, created_at, updated_at
       FROM users
       ORDER BY created_at DESC`
    );
    return res.rows;
  },

  async countActiveAdmins(): Promise<number> {
    const res = await query<{ count: number }>(
      `SELECT COUNT(*)::int AS count FROM users WHERE role = 'admin' AND is_active = TRUE`
    );
    return res.rows[0]?.count ?? 0;
  },

  async create(input: {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
  }): Promise<PublicUserRecord> {
    const res = await query<PublicUserRecord>(
      `INSERT INTO users (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, TRUE)
       RETURNING id, name, email, role, is_active, created_at, updated_at`,
      [input.name, input.email.toLowerCase(), input.passwordHash, input.role]
    );
    return res.rows[0]!;
  },

  async updateUser(
    id: string,
    input: { name?: string; role?: UserRole; passwordHash?: string }
  ): Promise<PublicUserRecord | null> {
    const sets: string[] = [];
    const values: unknown[] = [id];
    if (input.name !== undefined) {
      values.push(input.name);
      sets.push(`name = $${values.length}`);
    }
    if (input.role !== undefined) {
      values.push(input.role);
      sets.push(`role = $${values.length}`);
    }
    if (input.passwordHash !== undefined) {
      values.push(input.passwordHash);
      sets.push(`password_hash = $${values.length}`);
    }
    if (sets.length === 0) return this.findById(id);

    const res = await query<PublicUserRecord>(
      `UPDATE users SET ${sets.join(", ")}
       WHERE id = $1
       RETURNING id, name, email, role, is_active, created_at, updated_at`,
      values
    );
    return res.rows[0] ?? null;
  },

  async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    await query(`UPDATE users SET password_hash = $2 WHERE id = $1`, [id, passwordHash]);
  },

  async updateActiveStatus(id: string, isActive: boolean): Promise<PublicUserRecord | null> {
    const res = await query<PublicUserRecord>(
      `UPDATE users
       SET is_active = $2
       WHERE id = $1
       RETURNING id, name, email, role, is_active, created_at, updated_at`,
      [id, isActive]
    );
    return res.rows[0] ?? null;
  },
};
