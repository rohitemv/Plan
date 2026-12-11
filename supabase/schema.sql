-- Run once in the Supabase SQL editor.
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  token text unique not null,
  created_at timestamptz not null default now(),
  path text not null,
  score int,
  qualified boolean default false,
  answers jsonb not null,
  contact jsonb not null,
  tracking jsonb default '{}'::jsonb,
  status text not null default 'lead',       -- lead | paid
  order_id text unique,
  cf_payment_id text,
  paid_at timestamptz,
  offer_deadline timestamptz,
  report jsonb,
  report_status text default 'none',         -- none | pending | ready | failed
  events jsonb default '[]'::jsonb
);
create index if not exists leads_order_idx on leads(order_id);
-- The browser never talks to Supabase. Only the server uses the service role key.
alter table leads enable row level security;

-- Newer Supabase projects do not grant API roles access to new tables automatically.
-- Only the server's secret key (service_role) gets access. Browser roles stay locked out.
grant usage on schema public to service_role;
grant all on table public.leads to service_role;
