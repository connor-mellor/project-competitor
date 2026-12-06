# 0001: Use a mock JSON + localStorage data layer for the MVP

- **Status:** accepted
- **Date:** 2026-12-06

## Context

The app was built against Supabase (auth and Postgres). That project has been closed. We want
to keep building the MVP without a backend, but might return to Supabase later.

## Decision

All data access goes through `src/lib/mockDb.ts`. It seeds from `src/mocks/*.json` and saves
changes to localStorage. Functions are async and return Supabase-shaped rows. Business rules are
enforced in this layer. The Supabase client file and package stay in the repo but nothing imports them.

## Consequences

- The app runs with zero setup. Data is per-browser and can't be shared between people (so invites only work within one browser for now).
- The swap back to a real backend is confined to one module, as long as components never bypass `mockDb`.
- When we return to Supabase, rules enforced in `mockDb` must be re-expressed as RLS policies/constraints.
