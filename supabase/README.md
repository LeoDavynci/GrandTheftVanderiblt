# Accounts backend

The game signs players in with Supabase Auth. The project URL and publishable key are in `shared/supabase.ts`; both are public. Never commit the service role or secret key, the database password, or the Gmail app password.

## Setup in the Supabase dashboard

1. SQL editor: run each file in `migrations/` in order. A later file replaces what an earlier one set up.
2. Authentication, URL configuration: set the Site URL to the live game, and add every other address the game is opened from (such as `http://localhost:5173`) to the redirect list.
3. Authentication, email: keep "Confirm email" on, set the code length to 6 and the minimum password length to 8.
4. Custom SMTP: `smtp.gmail.com`, port 465, the game's Gmail address and an app password.
5. Email templates "Confirm signup" (new accounts) and "Magic Link" (password reset): send `{{ .Token }}`.

Until steps 4 and 5 are done, the built-in sender only reaches members of the Supabase team (2 emails an hour), and the email holds a link instead of a code. Opening the link in the same browser also signs in.

## Chat log

The multiplayer relay records every chat line through `log_chat` before showing it, so run `20261217000004_chat_log.sql` before deploying that relay, or all chat is refused. Lines are deleted after 30 days. Players cannot read or change them. Deleting an account leaves its lines until they age out.

To read the log, open Table Editor > `chat_log`, or run this in the SQL editor:

```sql
select sent_at, email, name, message from public.chat_log order by sent_at desc;
```

To stop someone chatting, ban them under Authentication > Users. It applies from their next line.
