-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Row Level Security is ON and there are NO policies, so the public anon key can read nothing.
-- Only the server, using the service_role key, can read or write these tables.

create table if not exists public.reports (
  id          text primary key check (id ~ '^[A-Za-z0-9]{10}$'),
  workloads   jsonb not null,            -- validated engine inputs, no labels, no contact details
  report      jsonb not null,            -- computed snapshot, so a shared link never changes under people
  price_date  text  not null,            -- date the prices were checked
  created_at  timestamptz not null default now()
);

create table if not exists public.leads (
  id          uuid primary key default gen_random_uuid(),
  report_id   text references public.reports(id) on delete set null,
  email       text not null check (char_length(email) <= 254),
  company     text check (char_length(company) <= 120),
  role        text check (char_length(role) <= 60),
  spend_band  text check (char_length(spend_band) <= 40),
  intent      text not null default 'save_report'
              check (intent in ('save_report', 'call', 'price_alerts')),
  created_at  timestamptz not null default now()
);

create index if not exists leads_email_idx on public.leads (lower(email));
create index if not exists leads_created_idx on public.leads (created_at desc);

alter table public.reports enable row level security;
alter table public.leads   enable row level security;
-- Intentionally no "create policy" statements.
