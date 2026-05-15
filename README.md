# QuikMacTraining

Training program builder built with React, TypeScript, Vite, Bootstrap, and Supabase.

## Local Development

Create a local development env file:

```powershell
Copy-Item .env.development.example .env.development.local
```

Fill in the development Supabase values, then run:

```powershell
npm install
npm run dev
```

## Deployments

Use separate Supabase projects and environment variables for development and production.

See [docs/deployment.md](docs/deployment.md) for the branch, Vercel, and Supabase workflow.

## Scripts

- `npm run dev`: start Vite locally
- `npm run build`: typecheck and create a production build
- `npm run preview`: preview the production build
- `npm run lint`: run ESLint

## Environment Variables

```txt
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```
