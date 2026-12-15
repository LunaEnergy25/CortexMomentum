-- Stage 4B: server-side funnel events and private client intake sessions.
-- RLS is on with no policies and the public roles are revoked: only the
-- service-role key (server side) can read or write these tables.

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

create table if not exists public.intake_sessions (
  token text primary key,
  client_slug text not null,
  preseed jsonb not null default '{}'::jsonb,
  answers_by_id jsonb not null default '{}'::jsonb,
  status text not null default 'draft',
  expires_at timestamptz not null,
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);
alter table public.intake_sessions enable row level security;
revoke all on public.intake_sessions from anon, authenticated;
grant select, insert, update, delete on public.intake_sessions to service_role;

-- New session (run per client; returns the token for /intake/<token>).
-- Q16 needs two concrete ICP bullets before the link goes out (U5).
-- Q12, Q25 and Q27 take optional bullets in the same shape.
--
--   insert into public.intake_sessions (token, client_slug, preseed, expires_at)
--   values (
--     translate(encode(extensions.gen_random_bytes(32), 'base64'), '+/=', '-_'),
--     '<client-slug>',
--     '{"client_name": "<Client>", "Q16": ["<ICP bullet 1>", "<ICP bullet 2>"]}',
--     now() + interval '30 days'
--   ) returning token;
--
-- Export for gtm/ledger.py from-survey (save as responses.json):
--
--   select jsonb_build_object('schema_version', '4.2', 'submitted_at', completed_at, 'answers_by_id', answers_by_id)
--   from public.intake_sessions where client_slug = '<client-slug>' and status = 'completed';
