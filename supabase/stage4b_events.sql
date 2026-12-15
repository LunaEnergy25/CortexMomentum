-- Stage 4B, file 1 of 2: server-side funnel events.
-- Run in the EXISTING SITE Supabase project (SUPABASE_URL, the one behind read-request).
-- Safe to re-run. RLS is on with no policies and the public roles are revoked:
-- only the service-role key (server side) can read or write this table.

create table if not exists public.events (
  id bigserial primary key,
  event text not null,
  source text,
  source_detail text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  "from" text,
  ts timestamptz not null default now()
);
alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
grant select, insert, update, delete on public.events to service_role;
grant usage, select on sequence public.events_id_seq to service_role;
