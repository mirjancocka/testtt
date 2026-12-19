-- Safety net for serverless: if a function is frozen or killed mid-query, its pooler
-- connection stays "active" waiting for a client that never returns and holds a pooler
-- slot, so other requests (the admin dashboard) queue behind it. End such sessions on
-- the server side. Set on the role the app connects with (Postgres 17+ for transaction_timeout).
do $$
begin
  execute format('alter role %I set statement_timeout = %L', current_user, '15s');
  execute format('alter role %I set idle_in_transaction_session_timeout = %L', current_user, '15s');
  if current_setting('server_version_num')::int >= 170000 then
    execute format('alter role %I set transaction_timeout = %L', current_user, '15s');
  end if;
end $$;
