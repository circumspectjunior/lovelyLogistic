# Bike Delivery Platform — Build Plan

**Context:** Nigeria-based bike delivery company. Company owns the bike fleet and directly employs riders (not a gig/contractor model). Platform consists of three surfaces: a customer-facing mobile app, a rider mobile app, and a web-based admin dashboard.

**Core differentiator:** Reliability and tracking — live GPS, transparent status updates, proof of delivery, and honest pricing before payment.

---

## 1. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Customer app | React Native + Expo | iOS + Android from one codebase |
| Rider app | React Native + Expo | Separate app from customer, not a toggle |
| Admin dashboard | Next.js (web) | Admin works from a desk; web-first makes sense |
| Backend | Supabase (Postgres, Auth, Realtime, Storage) | Realtime powers live tracking + chat |
| Maps | Google Maps SDK | Better Android/iOS parity than Apple Maps |
| Payments | Paystack | Consider Moniepoint / OPay for transfer-preferring customers |
| Cash handling | In-app toggle + admin reconciliation | See Payments section |
| Masked calling | Twilio Voice or Termii | Proxy number per active delivery, expires on delivery close |
| Chat | Supabase Realtime (`messages` table) | No need for a dedicated chat service at v1 |
| Push/SMS | Expo Notifications + Termii (SMS fallback) | SMS matters for customers who don't have the app |

---

## 2. Data Model (initial tables)

- `customers` — profile, saved addresses, payment methods
- `riders` — profile, employment status, login credentials (admin-created)
- `bikes` — plate/ID, status (available / in-use / maintenance / broken), last maintenance date
- `shifts` — rider_id, bike_id, start/end time, start/end checklist results
- `deliveries` — pickup, dropoff, package size, status, timestamps per status change, assigned rider, payment_id
- `payments` — delivery_id, method (card/transfer/cash), status (hold/captured/refunded), amount
- `messages` — delivery_id, sender, text, timestamp (auto-archived after delivery closes)
- `ratings` — delivery_id, customer_id, rider_id, stars, comment

---

## 3. Customer App Flows

### 3.1 Booking
1. Home screen — "New Delivery" CTA, recent addresses
2. Pickup details — address (map pin + autocomplete), contact name/phone, notes
3. Dropoff details — same pattern (multi-stop is a future v2 feature)
4. Package details — size/weight tier, optional photo
5. Timing — Now or Schedule for later
6. Price quote screen — fare breakdown shown **before** payment method is charged (trust moment)
7. Payment method selection — Card, Bank Transfer, or Cash (no charge yet — see Payments)
8. Confirmation — "Finding your rider..."

### 3.2 Tracking
1. Matching screen — timeout/retry if no rider found in X minutes
2. Rider assigned — name, photo, rating, bike info, ETA to pickup, call/chat icons
3. Live map — rider pin, route line, status bar (Assigned → Heading to pickup → Picked up → In transit → Delivered)
4. Push notification + in-app banner on each status change
5. Delivered screen — proof-of-delivery photo, timestamp, rate the rider
6. Receipt/summary — saved to order history, shareable link

### 3.3 Chat & Masked Calling
- Both available on the live tracking screen, active only during an in-progress delivery
- Chat: simple text thread via Supabase Realtime, archived on delivery completion
- Call: proxy number bridges both real numbers, expires on delivery completion

### 3.4 Payments & Receipts
- **Charging model: delivery-confirmed.** Card/transfer bookings place an **authorization hold** at booking, **captured** only when the rider marks the delivery "Delivered."
- **Cash on delivery** supported as a fallback — no in-app charge; rider collects cash and toggles "Cash collected" at delivery confirmation.
- Receipts screen — itemized breakdown, payment method, timestamp, downloadable/shareable
- Refunds — auto-refund if cancelled pre-pickup; admin-reviewed if cancelled post-pickup

---

## 4. Rider App Flows

### 4.1 Login & Onboarding
- No self-registration — admin creates rider accounts (phone + temp PIN)
- First login — rider confirms profile photo, emergency contact, accepts policy

### 4.2 Shift & Bike Assignment (flexible pool model)
1. Rider taps **Start Shift**
2. Available bikes screen — bike ID, battery/fuel level, last maintenance date
3. Rider selects a bike, confirms via QR scan (prevents claiming a bike they're not near)
4. Condition checklist — tires, lights, helmet, damage photo if needed (flags bike for maintenance if issue reported)
5. Shift starts, bike marked "in use" system-wide, job feed unlocks

### 4.3 Job Feed & Accept
- Browse-and-choose model (not auto-assigned) — familiar pattern from Bolt Food/Uber Eats
- Sort by nearest pickup / highest payout / newest; radius filter
- Live-updating feed via Supabase Realtime
- Job details screen — full address, notes, estimated time, Accept/Decline with countdown timer
- **Unclaimed job handling (needs a concrete threshold — open decision):** price bump or admin alert if a job sits unclaimed too long

### 4.4 Delivery Execution
1. Accepted → navigation opens, customer chat/call icons appear
2. "Arrived at pickup" → pickup confirmation (photo + note)
3. "Picked up" — flips customer's tracking status
4. En route to dropoff, ETA updates
5. Delivery confirmation — proof-of-delivery photo + OTP, "Cash collected" toggle if applicable
6. "Delivered" — closes the loop

### 4.5 End Shift
- Rider taps End Shift (blocked if a delivery is still active)
- Returns bike, confirms bike ID again
- Shift summary — deliveries completed, hours worked, distance covered, cash collected total (for reconciliation)

**Note:** No in-app rider payout/earnings flow — riders are salaried employees; payroll is handled directly by the company outside this app.

---

## 5. Admin Dashboard (web)

1. **Overview** — riders on shift, bike status breakdown, active deliveries, unclaimed jobs alert
2. **Live map** — all active riders, color-coded by status; flagged unclaimed jobs
3. **Rider management** — create accounts, view shift history, ratings, performance
4. **Fleet management** — bike list/status, assign/reassign, maintenance log
5. **Job/delivery management** — full delivery table, filters, manual override (force-assign stuck jobs)
6. **Cash reconciliation** — expected cash per rider (from cash-on-delivery jobs) vs. amount handed in at shift end, mismatch flagging
7. **Reports** — deliveries/day, revenue, rider performance, common routes

**Access model:** single admin role for v1 (no granular permissions). Data model should stay flexible enough to add role-based access later without a rebuild.

---

## 6. Key Decisions Already Locked In

- Bike assignment: flexible pool, not locked to one rider
- Job assignment: rider browses feed and chooses, not system auto-assigned
- Payment charging: delivery-confirmed (auth hold at booking, capture on delivery)
- Cash on delivery: supported as fallback alongside card/transfer
- Rider payout: handled directly by company, not in-app
- Admin roles: single role for v1

## 7. Open Decisions

- Exact unclaimed-job timeout threshold and response (surge price vs. admin alert)
- Pricing formula specifics (base fee + per-km rate + size multiplier — numbers TBD)
- Local payment rail priority (Paystack vs. Moniepoint vs. OPay) based on customer preference
- App/company branding and naming

---

## 8. Suggested Build Phases

- **Phase 1** — Supabase backend + full data model, auth setup
- **Phase 2** — Customer app: booking + payment (cash + card hold), no live tracking yet
- **Phase 3** — Rider app: onboarding, shift/bike assignment, job feed + accept
- **Phase 4** — Live tracking integration (Realtime location) connecting customer + rider apps
- **Phase 5** — Chat + masked calling
- **Phase 6** — Admin dashboard: fleet, riders, live map, cash reconciliation
- **Phase 7** — Reports, polish, QA, launch prep
