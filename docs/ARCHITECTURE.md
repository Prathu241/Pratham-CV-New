# Architecture

The public homepage is a force-dynamic Server Component. It reads profile, sections and projects in parallel from Supabase and passes typed data into the interactive presentation layer. `/admin/*` is protected by cookie-backed Supabase Auth middleware. All writes use Server Actions, re-check the session and revalidate both the public route and relevant admin route.
