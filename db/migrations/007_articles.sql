-- Blog articles delivered by GrandRanker through /api/articles-webhook.
-- external_id is GrandRanker's article id; every publish is an upsert on it.
create table if not exists articles (
  external_id      text primary key,
  title            text,
  slug             text unique,
  content_html     text,
  content_markdown text,
  meta_title       text,
  meta_description text,
  subtitle         text,
  category         text,
  author_name      text,
  image_url        text,
  read_time        text,
  word_count       integer,
  tags             jsonb,
  faqs             jsonb,
  json_ld_schema   jsonb,
  language_code    text,
  published_at     timestamptz,
  updated_at       timestamptz not null default now()
);

create index if not exists articles_published_at_idx on articles (published_at desc nulls last);

-- Same protection as every other table: no access through Supabase's public REST API.
alter table articles enable row level security;
