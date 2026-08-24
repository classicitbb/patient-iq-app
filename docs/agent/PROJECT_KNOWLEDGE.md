# Project Knowledge

- Repository: `classicitbb/patient-iq-app`
- Default branch: `main`
- Visibility: `public`
- Last verified: 2026-08-24
- Business owner: Russell Hunte
- Existing project instructions: none detected before this rollout
- Existing status ledger: none detected

## Purpose

Optical Patient Intake form

## Verified stack

- React (^19.0.0)
- Vite (^7.0.0)
- TypeScript (^5.6.0)
- Tailwind CSS (^4.0.0)
- Supabase (^2.106.0)
- TanStack Query (^5.100.11)

- Vercel project linkage verified: `patient-iq-app`.

## Commands

Evidence: `package.json`.

| Script | Agent command | Implementation |
|---|---|---|
| dev | `npm run dev` | `vite` |
| build | `npm run build` | `vite build` |
| build:dev | `npm run build:dev` | `vite build --mode development` |
| start | `npm run start` | `node .output/server/index.mjs` |

Use the repository lockfile’s package manager. Commands above are discovered, not necessarily executed during this rollout.

## Environment-variable names

No environment example found at the checked paths.

Update this section whenever code introduces, removes, or renames configuration. Record names and purpose only, never values.

## Sources of truth

- Code and behavior: this repository.
- Commands/dependencies: package manifest and lockfile.
- Current work: `docs/agent/HANDOFF.md` until a project-native status file is established.
- Project rules: `AGENTS.override.md`.
- Hosting: verified Vercel linkage `patient-iq-app`.
- Database/schema: `supabase/**` where present.

## Durable decisions

- Keep verified project context and resumable handoff state in `docs/agent/`.
- Update continuity during the same build/change that reveals new facts.
- Do not infer working behavior from UI placeholders or documentation alone.
