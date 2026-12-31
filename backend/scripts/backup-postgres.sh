#!/usr/bin/env bash
# Automated PostgreSQL Backup Script for Mero Digital Sathi
# Usage: DATABASE_URL="postgresql://..." BACKUP_DIR="/var/backups/merosathi" RETENTION_DAYS=14 ./backup-postgres.sh

set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL environment variable is required}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_FILE="${BACKUP_DIR}/merosathi_${TIMESTAMP}.sql.gz"

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

echo "[$(date -u +%FT%TZ)] Starting PostgreSQL backup -> ${OUT_FILE}"
pg_dump "${DATABASE_URL}" --no-owner --no-privileges --format=plain | gzip -9 > "${OUT_FILE}"

# Verify archive integrity and write SHA-256 checksum
gzip -t "${OUT_FILE}"
sha256sum "${OUT_FILE}" > "${OUT_FILE}.sha256"

# Enforce retention policy
find "${BACKUP_DIR}" -type f -name "merosathi_*.sql.gz*" -mtime +"${RETENTION_DAYS}" -delete

echo "[$(date -u +%FT%TZ)] Backup verified and completed: ${OUT_FILE}"
