#!/bin/sh
# Runs inside `npm run dev:local`, after the local PGlite database has started.
# Uses that database instead of Neon: no account or connection string needed.
set -e
export DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:${PGLITE_PORT:-5433}/postgres?sslmode=disable&connection_limit=1&pgbouncer=true"
export DATABASE_URL_UNPOOLED="$DATABASE_URL"

npx prisma migrate deploy
# Demo site content (hero, characters, lookbook) — only the first time (data lives in .pglite/).
if [ ! -f .pglite/.seeded ]; then
  npx tsx prisma/seed.ts
  touch .pglite/.seeded
fi
exec npx next dev
