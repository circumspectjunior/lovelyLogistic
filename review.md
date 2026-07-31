# Lovely Logistics — Build Tracker

Progress tracker for the Lovely Logistics platform (customer app, rider app, admin dashboard).
Derived from [plan.md](./plan.md). Update the checkboxes and the status line as work lands.

**Legend:** `[ ]` not started · `[~]` in progress · `[x]` done

**Last updated:** 2026-07-31

---

## Status at a Glance

| Area | Status | Notes |
|---|---|---|
| Repo scaffolding (Phase 0) | `[x]` Done | pnpm monorepo; 2 Expo apps + Next.js admin + `@lovely/shared`; all typecheck, admin builds, both Expo apps bundle |
| Phase 1 — Backend + data model | `[x]` Done | Local Supabase (trimmed to db/auth/rest/kong for 3.8GB Docker); 11 tables + enums, RLS verified per role, seed, DB types generated into `@lovely/shared` |
| Phase 2 — Customer app (booking + payment) | `[~]` In progress | Auth (email/password) + full booking wizard (pickup→dropoff→package/timing→quote→payment) + order/receipt screens; pricing in `@lovely/shared` (₦500 base + ₦100/km × size); Paystack mocked behind a gateway seam; capture-on-delivery deferred to Phase 4 |
| Phase 3 — Rider app (onboarding, shifts, job feed) | `[ ]` Not started | |
| Phase 4 — Live tracking | `[ ]` Not started | |
| Phase 5 — Chat + masked calling | `[ ]` Not started | |
| Phase 6 — Admin dashboard | `[ ]` Not started | |
| Phase 7 — Reports, polish, QA, launch | `[ ]` Not started | |

---

## Phase 0 — Project Setup (prerequisite)

- [x] Initialize monorepo / project structure (pnpm workspaces: `apps/*`, `packages/*`)
- [x] Set up Expo project for **customer** app (`@lovely/customer`, expo-router + TS)
- [x] Set up Expo project for **rider** app (`@lovely/rider`, separate app)
- [x] Set up Next.js project for **admin** dashboard (`@lovely/admin`, App Router + Tailwind)
- [x] Set up shared TypeScript types / API client (`@lovely/shared`: data-model types, enums, `createSupabaseClient`)
- [x] Metro monorepo config + `node-linker=hoisted` for RN; Next `transpilePackages`
- [x] Verify: `pnpm -r typecheck` clean, admin `next build`, both Expo apps `expo export`
- [~] `.env.example` template created — actual **Supabase project creation is Phase 1** (`.env` still empty)
- [ ] Configure Google Maps SDK keys (iOS + Android) — deferred to Phase 2
- [ ] First git commit + CI baseline — **commit pending (awaiting your go-ahead)**; per-app lint scripts exist

## Phase 1 — Backend + Data Model + Auth

Local stack: `supabase/` project, migrations in `supabase/migrations/`, seed in `supabase/seed.sql`. Root scripts: `db:start`, `db:reset`, `db:status`, `gen:types`. **Note:** local stack trimmed in `config.toml` (realtime/studio/storage/edge/analytics off) to fit 3.8GB Docker — re-enable realtime/storage in Phases 4+.

Tables (Supabase / Postgres) — all created with RLS + grants:
- [x] `customers` (keyed to auth.users) + `customer_addresses`
- [x] `riders` — employment status, `must_change_pin` (admin-created)
- [x] `bikes` — plate, status, last maintenance
- [x] `shifts` — rider_id, bike_id, checklist results, cash total
- [x] `deliveries` — pickup/dropoff snapshot cols, status, fare; `delivery_status_events` append-only history (auto-logged by trigger)
- [x] `payments` — delivery_id, method, status (hold/captured/refunded), amount (kobo)
- [x] `messages` — delivery_id, sender, text
- [x] `ratings` — delivery_id, customer_id, rider_id, stars, comment
- [x] `admins` — single-role membership table
- [x] Native Postgres enums for all status/method sets

Auth & security:
- [x] Customer auth (email/password self-signup; profile row via `handle_new_user` trigger)
- [x] Rider auth model (admin-created; `must_change_pin` first-login flag) — provisioning UI is Phase 3/6
- [x] Admin role (`admins` table + `is_admin()`); dashboard uses service-role key server-side
- [x] Row-Level Security policies per role — **verified**: customer sees own, rider sees assigned+pending feed, anon denied
- [x] DB types generated into `@lovely/shared` (`database.types.ts`); client typed with `Database`
- [ ] Realtime enabled on relevant tables — **deferred to Phase 4** (disabled now for memory)

## Phase 2 — Customer App: Booking + Payment

Prerequisite (not in original checklist, required by RLS):
- [x] Customer auth UI — email/password sign-up + sign-in, session gate via `AuthProvider`, protected `(app)` route group; profile row via the Phase-1 `handle_new_user` trigger

Booking flow:
- [x] Home screen — "New Delivery" CTA + recent addresses + recent orders
- [~] Pickup details — contact, notes, saved-address quick-fill; **manual address + lat/lng** for now, Google Places autocomplete is a drop-in later (keys deferred)
- [~] Dropoff details — same pattern (multi-stop deferred to v2)
- [~] Package details — size tier (small/medium/large) done; **photo deferred** (Supabase Storage off locally)
- [x] Timing — Now or Schedule (quick presets: +1h, +2h, this evening)
- [x] Price quote screen — fare breakdown shown **before** charge (trust moment); formula centralized in `@lovely/shared/pricing`
- [x] Payment method selection — Card / Bank Transfer / Cash
- [x] Confirmation — "Finding your rider..." (`order/[id]` with status progression)

Payments & receipts:
- [~] Paystack integration — **mocked** behind a `PaymentGateway` seam (`MockPaystackGateway`); real Paystack is a drop-in swap
- [~] Authorization hold at booking (card/transfer) — mocked hold; `payments` row written with status `hold`
- [ ] Capture on "Delivered" — **deferred to Phase 4** (needs server-side capture; edge functions off locally)
- [x] Cash-on-delivery path (no in-app charge; records expected amount)
- [~] Receipts screen — order/receipt screen shows itemized fare + method + status; downloadable/shareable link deferred
- [ ] Refund logic — auto pre-pickup, admin-reviewed post-pickup

New migration: `20260731120000_payments_customer_insert.sql` — lets a customer insert the `hold` payment for their own delivery (client-side mock gateway; revisit when server-side capture lands).

## Phase 3 — Rider App: Onboarding, Shifts, Job Feed

Login & onboarding:
- [ ] First login — confirm photo, emergency contact, accept policy

Shift & bike assignment (flexible pool):
- [ ] Start Shift
- [ ] Available bikes screen (ID, battery/fuel, last maintenance)
- [ ] Bike selection + QR-scan confirmation
- [ ] Condition checklist (flags bike for maintenance on issue)
- [ ] Bike marked "in use" system-wide; job feed unlocks

Job feed & accept:
- [ ] Live-updating feed (Supabase Realtime)
- [ ] Sort (nearest / highest payout / newest) + radius filter
- [ ] Job details + Accept/Decline with countdown
- [ ] Unclaimed-job handling — **OPEN DECISION** (threshold + surge vs. admin alert)

End shift:
- [ ] End Shift (blocked if delivery active)
- [ ] Return bike + confirm bike ID
- [ ] Shift summary (deliveries, hours, distance, cash collected)

## Phase 4 — Live Tracking

- [ ] Realtime rider location publishing
- [ ] Customer live map — rider pin, route line, status bar
- [ ] Status progression: Assigned → Heading to pickup → Picked up → In transit → Delivered
- [ ] Push notification + in-app banner on each status change
- [ ] Matching screen with timeout/retry
- [ ] Rider-assigned card (name, photo, rating, bike, ETA)
- [ ] Delivery execution steps on rider side (arrived, picked up, en route, confirm)
- [ ] Proof-of-delivery photo + OTP + "Cash collected" toggle
- [ ] Delivered screen + rate the rider

## Phase 5 — Chat + Masked Calling

- [ ] Chat thread via Supabase Realtime (active during in-progress delivery only)
- [ ] Chat auto-archive on delivery completion
- [ ] Masked calling (Twilio Voice or Termii) — proxy number per delivery
- [ ] Proxy number expires on delivery close

## Phase 6 — Admin Dashboard (web)

- [ ] Overview — riders on shift, bike status, active deliveries, unclaimed alerts
- [ ] Live map — all active riders, color-coded by status
- [ ] Rider management — create accounts, shift history, ratings, performance
- [ ] Fleet management — bike list/status, assign/reassign, maintenance log
- [ ] Job/delivery management — table, filters, manual force-assign override
- [ ] Cash reconciliation — expected vs. handed-in, mismatch flagging
- [ ] Reports — deliveries/day, revenue, rider performance, common routes

## Phase 7 — Reports, Polish, QA, Launch Prep

- [ ] Push/SMS: Expo Notifications + Termii SMS fallback
- [ ] End-to-end QA across all three surfaces
- [ ] Performance + error monitoring
- [ ] iOS App Store submission prep
- [ ] Android Play Store submission prep
- [ ] Launch checklist

---

## Open Decisions (from plan §7 — block related work)

- [ ] Unclaimed-job timeout threshold + response (surge price vs. admin alert)
- [ ] Pricing formula (base fee + per-km rate + size multiplier — numbers TBD)
- [ ] Local payment rail priority (Paystack vs. Moniepoint vs. OPay)
- [ ] Final branding/naming (working name: **Lovely Logistics**)

## Locked-In Decisions (from plan §6 — do not revisit)

- Bike assignment: flexible pool, not locked to one rider
- Job assignment: rider browses feed and chooses (not auto-assigned)
- Payment charging: delivery-confirmed (auth hold at booking, capture on delivery)
- Cash on delivery: supported as fallback
- Rider payout: handled by company outside the app (no in-app earnings)
- Admin roles: single role for v1 (keep data model flexible for future RBAC)
