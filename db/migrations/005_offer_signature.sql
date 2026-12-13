-- Handwritten signature captured when a customer accepts an offer online.
-- Stored as a PNG data URL (small: a few dozen KB at most).
alter table documents add column if not exists accepted_signature text;
alter table documents add column if not exists accepted_signature_kind text check (accepted_signature_kind in ('drawn', 'typed'));
