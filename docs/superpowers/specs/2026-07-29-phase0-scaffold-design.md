# Phase 0 Scaffold — Design Spec

**Date:** 2026-07-29
**Status:** Approved
**Source plan:** [../../../plan.md](../../../plan.md) · **Tracker:** [../../../review.md](../../../review.md)

## Goal

Stand up the monorepo skeleton for the Lovely Logistics platform: two Expo (React Native) apps and one Next.js admin dashboard, sharing a typed data-model package, so feature work in Phase 1+ can begin immediately.

## Decisions (locked)

- **Layout:** monorepo with pnpm workspaces
- **Package manager:** pnpm 9 (activated via Corepack)
- **Scaffold depth:** full scaffold + installs, each app verified to boot/typecheck

## Structure

```
lovelyLogistic/
├── apps/
│   ├── customer/          # Expo, expo-router, TypeScript
│   ├── rider/             # Expo, expo-router, TypeScript
│   └── admin/             # Next.js App Router, TypeScript, Tailwind, ESLint
├── packages/
│   └── shared/            # @lovely/shared — data-model types, enums, supabase client factory
├── package.json           # workspace root + scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── .env.example
└── .gitignore
```

## `@lovely/shared` contents (initial stubs)

- TypeScript interfaces for the 8 tables: `customers`, `riders`, `bikes`, `shifts`, `deliveries`, `payments`, `messages`, `ratings`
- Enums: delivery status, payment method, payment status, bike status, shift status
- `createSupabaseClient(url, anonKey)` typed factory
- Barrel `index.ts` export

## Verification (definition of done)

1. `pnpm install` resolves cleanly across the workspace
2. `@lovely/shared` typechecks
3. Each app typechecks and its dev server can start (Metro / `next dev`)
4. `@lovely/shared` imports resolve from all three apps

## Out of scope (Phase 1+)

Real Supabase project/tables, auth, RLS, Google Maps keys, Paystack, any feature screens. Phase 0 leaves typed stubs only.

## Known risks

- **Node 23 vs Expo's Node 20 LTS recommendation** — watch for install/runtime warnings.
- **Metro + pnpm symlinked node_modules** — add `metro.config.js` monorepo watch-folders config if Metro fails to resolve `@lovely/shared`.
