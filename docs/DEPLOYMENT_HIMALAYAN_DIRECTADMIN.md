# Deploying Mero Digital Sathi on Himalayan Hosting (DirectAdmin)

This guide is tailored specifically for **Himalayan Hosting with DirectAdmin** (Node.js Selector / Phusion Passenger) and an external or DirectAdmin-hosted **PostgreSQL** database.

## 1. Prerequisites
- DirectAdmin access with **Setup Node.js App** enabled (Node.js `20.x` or `22.x` recommended).
- A PostgreSQL database and connection string (`DATABASE_URL`).
- Domain pointed to Himalayan Hosting with **Let's Encrypt SSL** enabled in DirectAdmin (`Account Manager → SSL Certificates`).

## 2. Upload & Build
1. Upload the repository to your DirectAdmin home directory (e.g., `/home/<username>/merosathi`) via Git or SFTP (excluding `node_modules` and `.next`).
2. Copy `.env.example` to `.env` and set production values:
   - `NODE_ENV=production`
   - `APP_URL=https://yourdomain.com`
   - `DATABASE_URL=postgresql://...`
   - `SESSION_SECRET=<64-char random hex>`
   - `COOKIE_SECURE=true`
   - `MEDIA_STORAGE_PROVIDER=local` (or `s3` for Cloudflare R2 / AWS S3)
   - `NEXT_IMAGE_UNOPTIMIZED=true` (recommended if shared hosting restricts native `sharp` memory)
3. Open DirectAdmin Terminal or SSH and run:
   ```bash
   npm ci
   npx prisma generate
   npx prisma migrate deploy
   npm run db:seed
   npm run build
   ```

## 3. Configure DirectAdmin Node.js App
In DirectAdmin → **Extra Features → Setup Node.js App**:
- **Node.js version**: `20.x` or `22.x`
- **Application mode**: `Production`
- **Application root**: `merosathi`
- **Application URL**: `yourdomain.com`
- **Application startup file**: `server.js`
- Click **Create / Save** and then **Restart**.

## 4. Verify Production Health
Visit:
- `https://yourdomain.com/api/health` → must return `{ "status": "ok", "database": "connected" }`
- `https://yourdomain.com/ne` and `https://yourdomain.com/en`
- `https://yourdomain.com/admin/login` (sign in with your seeded admin credentials and immediately rotate the password or remove `SEED_ADMIN_PASSWORD` from `.env`).

## 5. Automated PostgreSQL Backups (DirectAdmin Cron Jobs)
In DirectAdmin → **Advanced Features → Cron Jobs**, schedule a daily backup (e.g., `0 2 * * *`):
```bash
mkdir -p /home/<username>/backups && pg_dump "$DATABASE_URL" | gzip > /home/<username>/backups/merosathi_$(date +\%F).sql.gz && find /home/<username>/backups -type f -name "*.sql.gz" -mtime +14 -delete
```

## 6. Swapping in the Official Brand Logo & Colors
1. Place the official logo in `public/brand/logo.svg` (or `logo.png` and update `src/config/brand.ts`).
2. Update the hex values in `src/styles/tokens.css` (`--color-primary`, `--color-primary-hover`, `--color-accent`). Every public page, widget, and admin screen updates automatically.
