# Mero Digital Sathi — Backend (Express + TypeScript + PostgreSQL)

Standalone REST API backend for Mero Digital Sathi using **Node.js**, **Express.js**, **TypeScript**, **PostgreSQL (`pg`)**, **`node-pg-migrate`**, **Zod**, **JWT**, **bcrypt**, **Multer**, **Helmet**, **CORS**, and **express-rate-limit**.

## Database Schema (6 Core Tables)
- `users` (UUID PK, role CHECK `admin|editor`, active flag)
- `categories` (UUID PK, unique slug)
- `media` (UUID PK, `image|video` CHECK, metadata only — files stored on disk/storage)
- `posts` (UUID PK, FK `category_id` & `featured_image_id` with `ON DELETE RESTRICT`, status CHECK `draft|published|archived`)
- `post_translations` (UUID PK, `en|ne` CHECK, `UNIQUE(post_id, language_code)`, `UNIQUE(language_code, slug)`)
- `post_media` (UUID PK, `UNIQUE(post_id, media_id)`, `ON DELETE RESTRICT` on `media_id`)

## Quick Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL DATABASE_URL, JWT_SECRET, and SEED_ADMIN_* values

npm install
npm run migrate:up
npm run seed
npm run dev
```

## Production Build & Run
```bash
npm run typecheck
npm test
npm run build
npm start
```

## Documentation
- REST API reference: [docs/API.md](docs/API.md)
- Postman collection: [docs/Mero_Digital_Sathi.postman_collection.json](docs/Mero_Digital_Sathi.postman_collection.json)
