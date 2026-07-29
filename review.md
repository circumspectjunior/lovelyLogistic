# Lovely Logistics — Build Tracker

Progress tracker for the Lovely Logistics platform (customer app, rider app, admin dashboard).
Derived from [plan.md](./plan.md). Update the checkboxes and the status line as work lands.

**Legend:** `[ ]` not started · `[~]` in progress · `[x]` done

**Last updated:** 2026-07-29

---

## Status at a Glance

| Area | Status | Notes |
|---|---|---|
| Repo scaffolding (Phase 0) | `[x]` Done | pnpm monorepo; 2 Expo apps + Next.js admin + `@lovely/shared`; all typecheck, admin builds, both Expo apps bundle |
| Phase 1 — Backend + data model | `[ ]` Not started | |
| Phase 2 — Customer app (booking + payment) | `[ ]` Not started | |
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

Tables (Supabase / Postgres):
- [ ] `customers` — profile, saved addresses, payment methods
- [ ] `riders` — profile, employment status, login credentials (admin-created)
- [ ] `bikes` — plate/ID, status, last maintenance date
- [ ] `shifts` — rider_id, bike_id, start/end time, checklist results
- [ ] `deliveries` — pickup, dropoff, package size, status, timestamps, rider, payment_id
- [ ] `payments` — delivery_id, method, status (hold/captured/refunded), amount
- [ ] `messages` — delivery_id, sender, text, timestamp (auto-archive on close)
- [ ] `ratings` — delivery_id, customer_id, rider_id, stars, comment

Auth & security:
- [ ] Customer auth (self sign-up)
- [ ] Rider auth (admin-created accounts, phone + temp PIN, no self-register)
- [ ] Admin auth (single role for v1)
- [ ] Row-Level Security policies per role
- [ ] Realtime enabled on relevant tables (deliveries, messages, job feed)

## Phase 2 — Customer App: Booking + Payment

Booking flow:
- [ ] Home screen — "New Delivery" CTA + recent addresses
- [ ] Pickup details — map pin + autocomplete, contact, notes
- [ ] Dropoff details — same pattern (multi-stop deferred to v2)
- [ ] Package details — size/weight tier, optional photo
- [ ] Timing — Now or Schedule for later
- [ ] Price quote screen — fare breakdown shown **before** charge (trust moment)
- [ ] Payment method selection — Card / Bank Transfer / Cash
- [ ] Confirmation — "Finding your rider..."

Payments & receipts:
- [ ] Paystack integration
- [ ] Authorization hold at booking (card/transfer)
- [ ] Capture on "Delivered"
- [ ] Cash-on-delivery path (no in-app charge)
- [ ] Receipts screen — itemized, downloadable/shareable
- [ ] Refund logic — auto pre-pickup, admin-reviewed post-pickup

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
