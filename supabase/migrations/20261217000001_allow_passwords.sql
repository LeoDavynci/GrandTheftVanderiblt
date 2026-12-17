-- Accounts have passwords, so the domain rule no longer blanks them. Run once, after 20261217000000.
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
  return new;
end;
$$;
