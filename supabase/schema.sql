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
  status text not null default 'lead',       -- partial | lead | paid
  order_id text unique,
  cf_payment_id text,
  paid_at timestamptz,
  offer_deadline timestamptz,
  report jsonb,
  report_cro jsonb,                          -- personalised website audit and order-value ideas
  report_intel jsonb,                        -- leading brands in the niche, sourced facts only
  report_ret jsonb,                          -- personalised retention plan
  report_status text default 'none',         -- none | pending | ready | failed
  events jsonb default '[]'::jsonb,
  scored_at timestamptz,                     -- when the score was shown
  interested_at timestamptz,                 -- clicked Book a call, or marked booked
  stage text,                                -- null | call_done | booked | won | lost (set by the team)
  stage_at timestamptz,
  unsub boolean not null default false,      -- stops all automated messages
  sent jsonb not null default '{}'::jsonb    -- follow-up steps already sent
);
create index if not exists leads_status_idx on leads(status, created_at);
create index if not exists leads_order_idx on leads(order_id);
-- The browser never talks to Supabase. Only the server uses the service role key.
alter table leads enable row level security;

-- Newer Supabase projects do not grant API roles access to new tables automatically.
-- Only the server's secret key (service_role) gets access. Browser roles stay locked out.
grant usage on schema public to service_role;
grant all on table public.leads to service_role;

-- ALREADY RAN THE OLD SCHEMA? Run just this block once (it is safe to run again):
-- alter table leads add column if not exists scored_at timestamptz;
-- alter table leads add column if not exists interested_at timestamptz;
-- alter table leads add column if not exists stage text;
-- alter table leads add column if not exists stage_at timestamptz;
-- alter table leads add column if not exists unsub boolean not null default false;
-- alter table leads add column if not exists sent jsonb not null default '{}'::jsonb;
-- alter table leads add column if not exists report_cro jsonb;
-- alter table leads add column if not exists report_intel jsonb;
-- alter table leads add column if not exists report_ret jsonb;
-- create index if not exists leads_status_idx on leads(status, created_at);
-- update leads set scored_at = created_at where scored_at is null and status in ('lead','paid');

-- Quiz drop-off analytics (run once). Anonymous: only a random session id and the screen reached.
create table if not exists quiz_steps (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  sid text not null,
  step text not null,
  idx int not null,
  path text
);
create index if not exists quiz_steps_step_idx on quiz_steps (step, created_at);
alter table quiz_steps enable row level security;
create or replace view quiz_funnel as
  select path, step, min(idx) as idx,
         count(distinct sid) as sessions,
         count(distinct sid) filter (where created_at > now() - interval '7 days') as sessions_7d
  from quiz_steps group by path, step;
revoke all on quiz_funnel from anon, authenticated;
