import bcrypt from "bcrypt";
import dotenv from "dotenv";
import { closeDatabasePool, query } from "../../config/database";

dotenv.config();

async function seedAdmin() {
  const name = process.env.SEED_ADMIN_NAME?.trim();
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const forceReset = process.env.FORCE_ADMIN_PASSWORD_RESET === "true";

  if (!name || !email || !password || password.length < 8) {
    throw new Error(
      "SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, and SEED_ADMIN_PASSWORD (min 8 chars) must be set in .env"
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  if (forceReset) {
    await query(
      `INSERT INTO users (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, 'admin', TRUE)
       ON CONFLICT (email) DO UPDATE
         SET password_hash = EXCLUDED.password_hash,
             is_active = TRUE,
             role = 'admin'`,
      [name, email, passwordHash]
    );
    console.log(`Admin password reset and ensured for ${email}.`);
  } else {
    await query(
      `INSERT INTO users (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, 'admin', TRUE)
       ON CONFLICT (email) DO NOTHING`,
      [name, email, passwordHash]
    );
    console.log(`Initial admin ensured for ${email}.`);
  }
}

seedAdmin()
  .catch((err) => {
    console.error("Admin seed failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabasePool();
  });
