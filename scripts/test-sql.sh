#!/usr/bin/env bash
# Runs the plain-SQL tests in supabase/tests against a local PostgreSQL.
# Usage: PGURL=postgresql://user@host:port/db scripts/test-sql.sh
set -euo pipefail
cd "$(dirname "$0")/../supabase/tests"
for f in *.test.sql; do
  echo "== $f"
  psql "${PGURL:-postgresql://postgres@localhost:5432/postgres}" -v ON_ERROR_STOP=1 -q -f "$f"
done
