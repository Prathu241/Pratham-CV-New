# Security

The app uses only the Supabase anon key. RLS is the final authorization boundary. Middleware and Server Actions provide defence in depth. Images are MIME-checked and limited to 5 MB. URLs, emails, structured section JSON and all text lengths are validated on the server.
