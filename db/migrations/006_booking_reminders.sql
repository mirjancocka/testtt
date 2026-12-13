-- One row per reminder email already sent, so a cron run that repeats never sends twice.
create table if not exists booking_reminders (
  enquiry_id uuid not null references enquiries(id) on delete cascade,
  event_date date not null,
  days_before integer not null,
  sent_at timestamptz not null default now(),
  primary key (enquiry_id, event_date, days_before)
);
