# Deployment Workflow

This app uses Vite and React Router. Vercel serves `index.html` for app routes through `vercel.json`.

## Branches

- `main`: production deploy
- `development`: development deploy
- feature branches: merge into `development` first

Use this flow:

```powershell
git checkout development
git pull
git checkout -b feature/my-change
```

When the feature is ready:

```powershell
git checkout development
git merge feature/my-change
git push
```

When development looks good:

```powershell
git checkout main
git merge development
git push
```

## Vercel Environment Variables

Set these in Vercel for each deployment target:

```txt
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```

Production should use the production Supabase project.
Development should use the development Supabase project.

If using two Vercel projects, point the production project at `main` and the development project at `development`.

## Supabase Auth URLs

Production Supabase:

```txt
Site URL: https://quikmactraining.vercel.app
Redirect URLs:
https://quikmactraining.vercel.app/**
```

Development Supabase:

```txt
Site URL: https://your-development-vercel-url.vercel.app
Redirect URLs:
http://localhost:5173/**
https://your-development-vercel-url.vercel.app/**
```

## Local Development

Use `.env.development.local` for your local development Supabase values. This file is ignored by git.

Run locally with:

```powershell
npm run dev
```

## Database Changes

Keep database changes in Supabase migrations before promoting them to production.

Recommended flow after installing the Supabase CLI:

```powershell
supabase login
supabase link --project-ref <development-project-ref>
supabase migration new describe_change
supabase db push
```

After testing in development, apply the same migrations to production.
