# Pratham Sarawad portfolio

Next.js 16 portfolio and private Supabase-backed master-control portal.

## Local setup

1. Copy `.env.local.example` to `.env.local` and add the Supabase project URL and anon key.
2. Run `supabase/schema.sql`, then `supabase/seed.sql` in the Supabase SQL editor.
3. Create exactly one admin user in Supabase Authentication with auto-confirm enabled. There is no public sign-up route.
4. Run `npm install` and `npm run dev`.

Without environment variables, `/` renders verified Pratham fallback content. The admin portal requires Supabase.

## Security notes

- Only the public anon key is used. Never add a service-role key.
- RLS allows public reads of visible content and authenticated writes.
- Server Actions validate every mutation and image upload.
- Free Supabase does not provide automatic point-in-time backups; export before major edits.
- This project has not been penetration-tested. Account password and email security remain important.
