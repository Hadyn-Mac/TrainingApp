# Supabase

Use this folder for database migrations and Supabase project config.

The app should use separate Supabase projects for development and production:

- Development deploy: development Supabase URL and anon key
- Production deploy: production Supabase URL and anon key

Do not commit service role keys, database passwords, or real `.env` files.

## Suggested Migration Workflow

```powershell
supabase login
supabase link --project-ref <development-project-ref>
supabase migration new describe_change
supabase db push
```

Commit generated migration files under `supabase/migrations`.
