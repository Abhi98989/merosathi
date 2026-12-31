-- Up Migration

-- Enable pg_trgm for fast ILIKE substring search on titles
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Partial index for fast public published post feeds
CREATE INDEX IF NOT EXISTS idx_posts_published_partial
  ON posts (published_at DESC NULLS LAST, created_at DESC)
  WHERE status = 'published';

-- Partial composite index for public category post feeds
CREATE INDEX IF NOT EXISTS idx_posts_category_published_partial
  ON posts (category_id, published_at DESC NULLS LAST)
  WHERE status = 'published';

-- Partial index for fast media reference checks when deleting featured images
CREATE INDEX IF NOT EXISTS idx_posts_featured_image_partial
  ON posts (featured_image_id)
  WHERE featured_image_id IS NOT NULL;

-- Index for admin post list default sort (updated_at DESC)
CREATE INDEX IF NOT EXISTS idx_posts_updated_at_desc
  ON posts (updated_at DESC);

-- Index for fast media reference checks in post_media
CREATE INDEX IF NOT EXISTS idx_post_media_media_id
  ON post_media (media_id);

-- Trigram GIN index for fast ILIKE title search across English & Nepali
CREATE INDEX IF NOT EXISTS idx_post_translations_title_trgm
  ON post_translations USING gin (title gin_trgm_ops);

-- Down Migration

DROP INDEX IF EXISTS idx_post_translations_title_trgm;
DROP INDEX IF EXISTS idx_post_media_media_id;
DROP INDEX IF EXISTS idx_posts_updated_at_desc;
DROP INDEX IF EXISTS idx_posts_featured_image_partial;
DROP INDEX IF EXISTS idx_posts_category_published_partial;
DROP INDEX IF EXISTS idx_posts_published_partial;
