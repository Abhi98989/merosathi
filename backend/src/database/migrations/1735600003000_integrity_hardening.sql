-- Up Migration

-- Remove redundant non-unique index on setting_key (UNIQUE constraint already creates one)
DROP INDEX IF EXISTS idx_settings_key;

-- Normalize existing user emails before adding lowercase check constraint
UPDATE users SET email = lower(trim(email)) WHERE email <> lower(trim(email));

-- Enforce lowercase trimmed emails at database level
ALTER TABLE users
  DROP CONSTRAINT IF EXISTS chk_users_email_normalized,
  ADD CONSTRAINT chk_users_email_normalized CHECK (email = lower(trim(email)) AND char_length(email) >= 5);

-- Enforce non-empty trimmed category names & slugs
ALTER TABLE categories
  DROP CONSTRAINT IF EXISTS chk_categories_non_empty,
  ADD CONSTRAINT chk_categories_non_empty CHECK (char_length(trim(name)) >= 2 AND char_length(trim(slug)) >= 2);

-- Enforce non-empty trimmed post translation titles & slugs
ALTER TABLE post_translations
  DROP CONSTRAINT IF EXISTS chk_post_translations_non_empty,
  ADD CONSTRAINT chk_post_translations_non_empty CHECK (char_length(trim(title)) >= 5 AND char_length(trim(slug)) >= 3);

-- Enforce non-negative gallery display order
ALTER TABLE post_media
  DROP CONSTRAINT IF EXISTS chk_post_media_display_order,
  ADD CONSTRAINT chk_post_media_display_order CHECK (display_order >= 0);

-- Down Migration

ALTER TABLE post_media DROP CONSTRAINT IF EXISTS chk_post_media_display_order;
ALTER TABLE post_translations DROP CONSTRAINT IF EXISTS chk_post_translations_non_empty;
ALTER TABLE categories DROP CONSTRAINT IF EXISTS chk_categories_non_empty;
ALTER TABLE users DROP CONSTRAINT IF EXISTS chk_users_email_normalized;
CREATE INDEX IF NOT EXISTS idx_settings_key ON settings (setting_key);
