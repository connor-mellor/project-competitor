# Architecture

## Stack

- React 19 + TypeScript (strict) + Vite 8
- react-router-dom 7 (`BrowserRouter` in `src/main.tsx`)
- CSS Modules per component, plus global tokens in `src/styles/theme.css` and `src/index.css`
- lucide-react for icons
- No state library. Use React state and context. Data is fetched per page through `mockDb`.

## Layers

```
pages/        route-level screens; compose components and call data functions
components/   presentational and small stateful UI; receive data via props where practical
hooks/        React context (auth)
lib/mockDb.ts data access layer — the backend boundary
mocks/*.json  seed data
```

### Data layer: `src/lib/mockDb.ts`

- This is the **single boundary** between the UI and data. Every function is `async` and
  returns plain typed rows, mirroring what a Supabase query would return.
- On first read it seeds from `src/mocks/*.json`, then persists to localStorage under
  `mockdb:<table>` keys. Clear those keys to reset.
- Business rules (one log per day, membership checks, owner-only actions) are enforced **here**,
  not in components. Throw an `Error` with a user-readable message when a rule is violated.
- Derived values (days logged, streaks, rankings) are computed in pure helpers
  (`src/lib/stats.ts`) so they can be unit-tested and reused by a real backend. Date helpers
  live in `src/lib/dates.ts`, row types in `src/lib/types.ts`.

### Moving back to Supabase (later)

The Supabase project is closed (see `decisions/0001-mock-json-data-layer.md`). To move back:
keep the function signatures in `mockDb.ts`, and either reimplement them with Supabase queries
in a new module with the same exports or switch between the two with an env flag. Tables should
match `data-model.md` one-to-one, with Row Level Security enforcing the same membership rules.

## Auth

- `AuthProvider` (`src/hooks/AuthProvider.tsx`) exposes `session`, `user`, `member`,
  `signIn`, `signUp` and `signOut` via `useAuth()`.
- `RequireAuth` wraps the app and renders `LoginForm` when there's no session.
- Mock auth: a session is `{ user: { id, email } }` stored in localStorage.

## Routing (MVP target)

| Path               | Page                                                    |
| ------------------ | ------------------------------------------------------- |
| `/`                | Redirects to `/today`                                   |
| `/today`           | Log today + quick view of my boards' standings          |
| `/boards`          | My boards list, create board, join by code              |
| `/boards/new`      | Create board form                                       |
| `/boards/:boardId` | Board detail: ranking, today's activity, invite, manage |
| `/join/:code`      | Join a board via invite link                            |
| `/stats`           | Personal stats; `?board=<id>` filters to one board      |
| `/profile`         | Name, icon, sign out                                    |

The existing `/dashboard`, `/rankings`, `/challenges` and `/settings` pages are pre-MVP
scaffolding. Remove them or fold them in as described in `roadmap.md`.

## Themes

There is one look (`design.md`) with tokens in `src/styles/theme.css`. Switchable themes
(and the old RuneScape theme) were removed for the MVP and are listed under "Later" in
`roadmap.md`. Keep using tokens so themes can be added back cheaply.
