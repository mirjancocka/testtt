-- Extra answers from the catering configurator (event type, scope, drinks,
-- equipment, staff, end time, venue, allergens). Kept as one JSON object so
-- new questions do not need a schema change each time.
alter table enquiries add column if not exists details jsonb not null default '{}'::jsonb;
