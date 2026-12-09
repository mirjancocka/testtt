-- Al Sole Catering — initial schema
create extension if not exists pgcrypto;

create table if not exists admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password_hash text not null,
  role text not null default 'staff' check (role in ('owner','staff')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

create table if not exists admin_sessions (
  token_hash text primary key,
  user_id uuid not null references admin_users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists admin_sessions_user_idx on admin_sessions(user_id);

create table if not exists packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('fingerfood','buffet','menue','grill','office','dessert','getraenke')),
  summary text not null default '',
  items text[] not null default '{}',
  dietary text[] not null default '{}',
  price_per_person_cents integer check (price_per_person_cents is null or price_per_person_cents >= 0),
  min_guests integer check (min_guests is null or min_guests > 0),
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  kind text not null default 'quote' check (kind in ('quote','contact')),
  status text not null default 'new' check (status in ('new','contacted','quoted','booked','completed','lost','spam')),
  occasion text,
  event_date date,
  event_time text,
  guests integer,
  postal_code text,
  city text,
  in_delivery_area boolean,
  service_level text,
  formats text[] not null default '{}',
  package_id uuid references packages(id) on delete set null,
  dietary_notes text,
  budget text,
  name text not null,
  email text not null,
  phone text,
  company text,
  message text,
  internal_notes text not null default '',
  quoted_amount_cents integer,
  consent_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists enquiries_status_idx on enquiries(status, created_at desc);
create index if not exists enquiries_event_date_idx on enquiries(event_date);

create table if not exists enquiry_events (
  id bigserial primary key,
  enquiry_id uuid not null references enquiries(id) on delete cascade,
  actor uuid references admin_users(id) on delete set null,
  type text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists enquiry_events_enquiry_idx on enquiry_events(enquiry_id, created_at);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references enquiries(id) on delete cascade,
  token text not null unique,
  description text not null,
  amount_cents integer not null check (amount_cents >= 50),
  status text not null default 'open' check (status in ('open','pending','paid','failed','expired','cancelled')),
  stripe_session_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists payments_enquiry_idx on payments(enquiry_id);

create table if not exists settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists rate_limits (
  id bigserial primary key,
  bucket text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_limits_bucket_idx on rate_limits(bucket, created_at);

-- Lock down direct API access when hosted on Supabase: the app connects as the
-- database owner over a server-side connection string, never with the anon key.
alter table admin_users enable row level security;
alter table admin_sessions enable row level security;
alter table packages enable row level security;
alter table enquiries enable row level security;
alter table enquiry_events enable row level security;
alter table payments enable row level security;
alter table settings enable row level security;
alter table rate_limits enable row level security;
