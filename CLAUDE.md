# Gymboard

Social workout check-in app. People sign in, create or join **boards** with friends or
colleagues, and log each day they've exercised (what they did, plus an optional note). Boards
rank members by days logged to create friendly competition. A stats page shows progress per
board and overall.

Currently a **frontend-only MVP**. Data comes from JSON files plus localStorage via
`src/lib/mockDb.ts`. The Supabase project is closed. Do not import `src/lib/supabaseClient.ts`.

## Commands

```sh
npm run dev      # Vite dev server
npm run build    # tsc -b && vite build — must pass before any commit
npm run lint     # ESLint — must pass before any commit
npm test         # Vitest (jsdom), runs once — must pass before any commit
npx prettier --write <files>   # format files you touched
```

## Where things are

- `src/pages/`: one folder per route (`Page.tsx`, `Page.module.css`, `index.ts`); routes in `src/App.tsx`
- `src/components/`: shared UI, same folder pattern
- `src/lib/mockDb.ts`: the **only** data access layer. Components never read JSON or localStorage directly.
- `src/mocks/*.json`: seed data
- `src/hooks/`: auth context/provider
- `src/styles/theme.css`: design tokens (single theme; theming is out of scope for the MVP)
- `@/` aliases `src/`

## Context docs (read the relevant one before starting work)

- `docs/product.md`: what we're building, MVP scope, non-goals, glossary
- `docs/architecture.md`: stack, data layer, routing, auth, the Supabase migration path
- `docs/data-model.md`: entities, fields and business rules (scoring, streaks, logging rules)
- `docs/design.md`: retro/minimal visual language and tokens. Read before any UI work.
- `docs/conventions.md`: code style and patterns
- `docs/roadmap.md`: MVP task backlog with IDs, status and acceptance criteria
- `docs/workflow.md`: how to pick up, verify and hand off a task (agents and loops)
- `docs/decisions/`: ADRs. Add one when you make a decision that's hard to reverse.

## Rules

- Work one roadmap task at a time. Update its status in `docs/roadmap.md` in the same change.
- Business rules live in `docs/data-model.md`. If code and doc disagree, stop and ask; don't silently pick one.
- All data reads and writes go through `mockDb.ts` functions with async signatures, so the
  backend can be swapped later without touching components.
- Keep the UI minimal. Follow `docs/design.md`; don't invent new colours, fonts or radii.
- Don't add dependencies without a reason noted in the PR/commit message.
- Never commit secrets or `.env`. Never merge PRs.
