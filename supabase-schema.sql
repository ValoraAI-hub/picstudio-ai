-- Run this in your Supabase SQL editor

create table if not exists entitlements (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  type text not null check (type in ('week', 'month')),
  expires_at timestamptz not null,
  stripe_session_id text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  session_id text not null,
  detected_category text not null check (detected_category in ('handcraft', 'fashion_flatlay')),
  optional_note text,
  original_url text not null,
  variant_urls text[] not null default '{}',
  listing_json jsonb,
  entitlement_id uuid references entitlements(id)
);

-- Rate-limit: one free job per session (enforced in API)
create index if not exists jobs_session_idx on jobs(session_id);
create index if not exists entitlements_email_idx on entitlements(email);
