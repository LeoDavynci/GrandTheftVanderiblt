-- Accounts are for vanderbilt.edu addresses only, and nobody signs in with a password.
-- Run once in the Supabase SQL editor.
create or replace function public.vanderbilt_accounts_only()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or lower(new.email) !~ '^[^@]+@vanderbilt\.edu$' then
    raise exception 'Accounts need a vanderbilt.edu email address';
  end if;
  -- A password set by someone who never proved the address must not work later.
  new.encrypted_password := '';
  return new;
end;
$$;

drop trigger if exists vanderbilt_accounts_only on auth.users;
create trigger vanderbilt_accounts_only
  before insert or update on auth.users
  for each row execute function public.vanderbilt_accounts_only();
