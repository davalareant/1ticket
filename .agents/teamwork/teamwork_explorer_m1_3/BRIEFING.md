# BRIEFING — 2026-10-29T02:42:30Z

## Mission
Investigate customer APIs, flight search, fare calculation (PM 20/2019), booking creation, and payment verification for M1.

## 🔒 My Identity
- Archetype: teamwork_explorer
- Roles: Customer API & Fare Calculation Explorer
- Working directory: d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_3
- Original parent: 048fcabd-9399-4e32-b72b-71fdde00ea26
- Milestone: M1 (Backend Foundation - Customer API & PM 20/2019 Breakdown)

## 🔒 Key Constraints
- Read-only investigation — do NOT implement
- Base fare, PJP2U, IWJR, PPN 11%, service fee calculation following PM 20/2019
- Store snapshot in fare_breakdown JSON
- Optional NIK (id_number nullable) & is_mononym support
- 30-day fare calendar endpoint (GET /api/fares/calendar)
- 3-minute grace period verification endpoint (POST /api/orders/{kode}/verify-payment)

## Current Parent
- Conversation ID: 048fcabd-9399-4e32-b72b-71fdde00ea26
- Updated: 2026-10-29T02:42:30Z

## Investigation State
- **Explored paths**:
  - `routes/api.php`
  - `app/Http/Controllers/Api/FlightController.php`
  - `app/Http/Controllers/Api/BookingController.php`
  - `app/Http/Controllers/Api/PaymentController.php`
  - `app/Models/Flight.php`, `Booking.php`, `BookingPassenger.php`
  - `database/seeders/FlightSeeder.php`
  - `design-v2.md`, `PROJECT.md`, `implementation_plan_v2_and_admin.md`
- **Key findings**:
  - `FlightController`: search response updated with aircraft type, wide body flag, structured transit object, PM 20/2019 preview; calendar endpoint `GET /api/fares/calendar` designed with single SQL query and PHP local date grouping.
  - `BookingController`: PM 20/2019 transparent breakdown formula verified (`base_fare`, `pjp2u = 100000/pax/leg`, `iwjr = 5000/pax/leg`, `ppn_11 = round(base_fare * 0.11)`, `service_fee = 25000`, `seat_fees`, `grand_total`); snapshot saved to `fare_breakdown` JSON; `GET /api/orders/{kode}/price-breakdown` added; relaxed NIK (`id_number` nullable) and mononym name doubling (`"Budi Budi"`) designed.
  - `PaymentController`: `POST /api/orders/{kode}/verify-payment` designed to verify during 3-minute grace period; `Booking::checkAndExpire()` and `Flight` seat locking updated with 3-minute buffer (`expires_at > now - 3min`).
- **Unexplored areas**: None within M1 scope; all customer API requirements covered.

## Key Decisions Made
- Standardize PJP2U at Rp 100.000 per pax per flight leg per `PROJECT.md` §51 specification.
- Include both `grand_total` and `final_total` in `fare_breakdown` JSON for caller compatibility.
- Ensure seats remain held during grace period across `FlightController::search`, `Flight::getSeatsTakenCount()`, and `Flight::getTakenSeatNumbers()`.

## Artifact Index
- `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_3\handoff.md` — Detailed 5-component handoff report with exact code snippets for Worker
- `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_3\progress.md` — Liveness heartbeat
- `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_3\DISPATCH.md` — Dispatch assignment log
