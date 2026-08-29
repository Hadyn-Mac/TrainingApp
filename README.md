# QuikMacTraining

A React and Supabase workout application for building structured programs and logging performance against planned training.

## Current capabilities

- Email/password authentication and password recovery
- Role-protected workout administration
- Programs composed of weeks, days, and exercise prescriptions
- Planned sets, reps, weight, percentage, RPE, and notes
- Actual set logging with weight, reps, percentage, RPE, and comments
- Program templates that can be copied into ready-to-run training programs
- Program structure summaries and reusable week/day duplication
- Restored workout navigation and per-day completion feedback

## Development

```bash
npm install
npm run dev
```

The application requires `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the local environment.

## Checks

```bash
npm run lint
npm run build
```

## Structure

- `src/api/contracts` — typed API request and response contracts
- `src/api/backends` — backend-specific implementations
- `src/api/handlers` — application-facing API operations and error normalization
- `src/components/common` — reusable application-wide UI
- `src/pages/program` — program pages with colocated hooks and page-specific components
- `src/models` — domain models shared by UI and API contracts

## Known data limitation

Actual sets currently belong to a program exercise and user, but not to a distinct workout session. Historical sessions, calendars, and progression over repeated runs will require a workout-session entity in the database.
