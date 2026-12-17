-- Chat log, so a message can be traced to a verified account. Lines are kept 30 days. Run once, after 20261217000003.
-- No foreign key to auth.users: deleting an account must not erase what it said before the line ages out.
create table public.chat_log (
  id bigint generated always as identity primary key,
  sent_at timestamptz not null default now(),
  user_id uuid not null,
  email text not null,
  name text not null,
  message text not null
);
create index chat_log_user on public.chat_log (user_id, sent_at);
create index chat_log_sent on public.chat_log (sent_at);

-- Players can neither read nor change the log: no policy and no grant. Only the dashboard sees it.
alter table public.chat_log enable row level security;
revoke all on public.chat_log from anon, authenticated;

-- The one way in. The relay calls it with the sender's login token, so the account and email come from the server, never the browser.
-- Returns the account's name, which is the name the room is shown.
create function public.log_chat(message text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  who record;
  shown text;
begin
  select u.email, u.raw_user_meta_data->>'name' as name into who from auth.users u
    where u.id = auth.uid() and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until < now());
  if not found then raise exception 'not signed in' using errcode = '42501'; end if;
  if (select count(*) from public.chat_log c where c.user_id = auth.uid() and c.sent_at > now() - interval '1 minute') >= 60 then
    raise exception 'too many messages';
  end if;
  shown := left(coalesce(nullif(btrim(who.name), ''), 'Student'), 16);
  insert into public.chat_log (user_id, email, name, message) values (auth.uid(), who.email, shown, left(log_chat.message, 140));
  return shown;
end $$;
revoke all on function public.log_chat(text) from public, anon;
grant execute on function public.log_chat(text) to authenticated;

-- Every hour, drop lines older than 30 days.
create extension if not exists pg_cron;
select cron.schedule('purge-chat-log', '17 * * * *', $$delete from public.chat_log where sent_at < now() - interval '30 days'$$);
