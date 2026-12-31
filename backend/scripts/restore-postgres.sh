#!/usr/bin/env bash
# Safe PostgreSQL Restore & Verification Script for Mero Digital Sathi
# Usage: DATABASE_URL="postgresql://..." ./restore-postgres.sh /path/to/merosathi_YYYYMMDDTHHMMSSZ.sql.gz

set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL environment variable is required}"
BACKUP_FILE="${1:?Path to .sql.gz backup file is required}"

if [ ! -f "${BACKUP_FILE}" ]; then
  echo "Backup file not found: ${BACKUP_FILE}" >&2
  exit 1
fi

if [ -f "${BACKUP_FILE}.sha256" ]; then
  echo "Verifying SHA-256 checksum..."
  sha256sum -c "${BACKUP_FILE}.sha256"
fi

echo "Verifying gzip archive integrity..."
gzip -t "${BACKUP_FILE}"

echo "Restoring backup into target database..."
gunzip -c "${BACKUP_FILE}" | psql "${DATABASE_URL}" -v ON_ERROR_STOP=1

echo "Running post-restore integrity check (table row counts)..."
psql "${DATABASE_URL}" -c "
  SELECT 'users' AS table_name, COUNT(*) FROM users
  UNION ALL SELECT 'categories', COUNT(*) FROM categories
  UNION ALL SELECT 'posts', COUNT(*) FROM posts
  UNION ALL SELECT 'post_translations', COUNT(*) FROM post_translations
  UNION ALL SELECT 'media', COUNT(*) FROM media
  UNION ALL SELECT 'settings', COUNT(*) FROM settings;
"
echo "Restore and verification completed successfully."
