-- Offers (Angebote) and invoices (Rechnungen) created in the admin area.
-- A document is a draft until it is finalized; finalizing assigns the next
-- consecutive number and freezes content, seller data and totals.

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('offer','invoice')),
  number text unique,
  status text not null default 'draft' check (status in ('draft','open','accepted','declined','paid','cancelled')),
  enquiry_id uuid references enquiries(id) on delete set null,
  source_id uuid references documents(id) on delete set null,
  token text not null unique,
  customer_name text not null,
  customer_company text,
  customer_street text,
  customer_postal_code text,
  customer_city text,
  customer_email text,
  title text not null default '',
  intro text not null default '',
  closing text not null default '',
  issue_date date not null default current_date,
  service_date text,
  due_date date,
  valid_until date,
  prices_gross boolean not null default true,
  small_business boolean not null default false,
  items jsonb not null default '[]',
  net_cents integer not null default 0,
  vat_cents integer not null default 0,
  gross_cents integer not null default 0,
  seller jsonb,
  sent_at timestamptz,
  accepted_at timestamptz,
  accepted_by text,
  paid_at timestamptz,
  cancelled_at timestamptz,
  created_by uuid references admin_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists documents_enquiry_idx on documents(enquiry_id);
create index if not exists documents_kind_idx on documents(kind, created_at desc);

create table if not exists document_counters (
  kind text not null,
  year integer not null,
  last integer not null default 0,
  primary key (kind, year)
);

create table if not exists document_events (
  id bigserial primary key,
  document_id uuid not null references documents(id) on delete cascade,
  actor uuid references admin_users(id) on delete set null,
  type text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists document_events_doc_idx on document_events(document_id, created_at);

alter table payments add column if not exists document_id uuid references documents(id) on delete set null;

alter table documents enable row level security;
alter table document_counters enable row level security;
alter table document_events enable row level security;
