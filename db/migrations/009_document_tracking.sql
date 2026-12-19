-- When the customer opened the e-mail (tracking image) and viewed the document online.
alter table documents add column if not exists email_opened_at timestamptz;
alter table documents add column if not exists email_last_opened_at timestamptz;
alter table documents add column if not exists email_open_count integer not null default 0;
alter table documents add column if not exists viewed_at timestamptz;
alter table documents add column if not exists last_viewed_at timestamptz;
alter table documents add column if not exists view_count integer not null default 0;
