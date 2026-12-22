#!/usr/bin/env bash
# Teste schema.sql et donnees.sql sur un Postgres local jetable (Postgres 15 ou plus). N'utilise jamais la vraie base.
set -euo pipefail
cd "$(dirname "$0")"
case "${PGHOST:-/}" in /*|localhost|127.0.0.1) ;; *) echo "Refusé : ce test efface les comptes, il ne tourne que sur une base locale."; exit 1 ;; esac
psql -q -v ON_ERROR_STOP=1 <<'SQL'
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role;
SQL
psql -q -v ON_ERROR_STOP=1 -f schema.sql -f donnees.sql
psql -q -v ON_ERROR_STOP=1 -f test.sql
echo "SQL : tout est bon"
