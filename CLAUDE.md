# PrepPath AI

College admissions platform: college fit engine, essay feedback, SAT/ACT drills, extracurricular planning. Vite + React + TypeScript web app, a Gemini API server (`server.ts`), Supabase backend (`supabase/`), and a separate sub-app in `studio/`.

## Commands (verified)
- Install: `npm ci`
- Web app: `npm run dev` (http://localhost:8080)
- API server: `npm run server` (http://localhost:3002, needs a Gemini key)
- Before saying anything is done, run all of: `npm run typecheck`, `npm test` (11 tests), `npm run lint` (0 errors; 18 existing warnings), `npm run build`

## Rules
- Never put the Gemini API key or any secret in client code or in git. Keys belong in server-side environment variables only.
- `.env` is currently tracked in git (Supabase project ID, URL, publishable key). Do not add new values to it; use an untracked `.env.local` instead.
- This is a public repo. Keep real student data, essays, and grades out of it.
- Admissions-chance outputs are estimates, not promises. Keep that wording in the UI.

## Layout
- `src/`: pages, components, hooks, integrations, lib, data, types
- `server.ts`: Gemini API server; `tests/api.test.ts` covers it
- `supabase/`: config, edge functions, migrations
- `studio/`: separate app with its own package.json; run its commands from that folder

## Workflow
- Make one change at a time and run the checks above after each.
- Match the existing component patterns in `src/components/` before adding new ones.
- For a new project or any multi-file feature, use the `spec-first` skill before writing code. Before calling work done, use the `fresh-eyes-review` skill. Skip both for one-sentence changes.
