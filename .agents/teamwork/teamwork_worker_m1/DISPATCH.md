# Task Assignment: Worker M1 (Backend Foundation)

## Working Directory
d:\1Ticket\.agents\teamwork\teamwork_worker_m1\

## Identity
Role: Backend Implementation Engineer
Archetype: teamwork_worker

## Mandatory References
- ORIGINAL_REQUEST: `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`
- PROJECT Scope: `d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md`
- Implementation Plan: `C:\Users\flynx\.gemini\antigravity\brain\aedb13d1-ea71-4339-9dfe-23f05a99b12c\implementation_plan_v2_and_admin.md`
- Explorer 1 Handoff (DB & Models): `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_1\handoff.md`
- Explorer 2 Handoff (Admin Auth & Controllers): `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_2\handoff.md`
- Explorer 3 Handoff (Customer API & PM 20/2019): `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_3\handoff.md`

## Mandatory Integrity Warning
> DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

## Owned Files
- `schema_1tiket.dbml`
- `DB_SCHEMA_1Tiket.md`
- `database/migrations/2026_10_29_000001_enhance_flights_passengers_and_admin_support.php`
- `database/seeders/AdminUserSeeder.php`
- `database/seeders/DatabaseSeeder.php`
- `app/Models/User.php`
- `app/Models/Flight.php`
- `app/Models/FlightFare.php`
- `app/Models/Booking.php`
- `app/Models/BookingPassenger.php`
- `bootstrap/app.php`
- `app/Http/Middleware/EnsureUserIsAdmin.php`
- `routes/api.php`
- `app/Http/Controllers/Api/AuthController.php`
- `app/Http/Controllers/Api/FlightController.php`
- `app/Http/Controllers/Api/BookingController.php`
- `app/Http/Controllers/Api/PaymentController.php`
- `app/Http/Controllers/Api/Admin/AdminFlightController.php`
- `app/Http/Controllers/Api/Admin/AdminBookingController.php`
- `app/Http/Controllers/Api/Admin/AdminMasterController.php`

## Objective & Tasks
Implement all backend deliverables according to Explorer 1, 2, and 3 handoffs:
1. **Database Schema & Migrations**:
   - Update `schema_1tiket.dbml` and `DB_SCHEMA_1Tiket.md`.
   - Create migration `database/migrations/2026_10_29_000001_enhance_flights_passengers_and_admin_support.php` covering `flights`, `flight_fares`, `booking_passengers`, `bookings`, and `users` (both MySQL and SQLite compatible per Explorer 1 handoff).
   - Create `database/seeders/AdminUserSeeder.php` and register in `database/seeders/DatabaseSeeder.php`.
   - Update Eloquent models with fillables, casts, relations (`transitAirport()`), and grace_period seat retention.
2. **Admin Auth & Middleware**:
   - Implement `EnsureUserIsAdmin` middleware.
   - Register `'admin'` middleware alias in `bootstrap/app.php`.
   - Set `'role' => 'customer'` explicitly in `AuthController::register`.
   - Create `AdminFlightController`, `AdminBookingController`, `AdminMasterController` in `app/Http/Controllers/Api/Admin/`.
   - Register routes under `/api/admin/*` protected by `['auth:sanctum', 'admin']` in `routes/api.php`.
3. **Customer APIs & Fare Regulation (PM 20/2019)**:
   - Enhance `FlightController::search` to return aircraft type, wide-body, transit details, status, and fare breakdown preview.
   - Implement `GET /api/fares/calendar` for 30-day lowest fares.
   - Update `FlightController::seats` with seat fees (standard Rp 0, premium Rp 35.000) and aircraft details.
   - Update `BookingController::store` with strict PM 20/2019 calculation (`base_fare`, `pjp2u`, `iwjr`, `ppn_11`, `service_fee`, `seat_fees`, `addons_total`, `discount_total`, `grand_total`) and save snapshot to `fare_breakdown` JSON.
   - Relax passenger validation: nullable NIK (`id_number`), accept `is_mononym`, `birth_date`, and duplicate single names for mononyms.
   - Implement `GET /api/orders/{kode}/price-breakdown` and `GET /api/bookings/{kode}/price-breakdown`.
   - Update `Booking::checkAndExpire()` to handle 3-minute grace period (`grace_period` status) before marking `expired`.
   - Implement `POST /api/orders/{kode}/verify-payment` and `POST /api/bookings/{kode}/verify-payment` in `PaymentController`.
4. **Verification**:
   - Run migration command (`php artisan migrate`) and seed (`php artisan db:seed --class=AdminUserSeeder`).
   - Run tests (`php artisan test`) and verify all tests pass.
   - Document verification commands and output in `handoff.md`.


## 2026-10-29T02:43:18Z
You are the Backend Implementation Worker for Milestone 1 (Backend Foundation).
Working directory: d:\1Ticket\.agents\teamwork\teamwork_worker_m1\

Read your dispatch assignment: d:\1Ticket\.agents\teamwork\teamwork_worker_m1\DISPATCH.md
Read the authoritative user request: d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md
Read the scope document: d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md
Read the approved plan: C:\Users\flynx\.gemini\antigravity\brain\aedb13d1-ea71-4339-9dfe-23f05a99b12c\implementation_plan_v2_and_admin.md

Read the three Explorer handoffs:
- Explorer 1 (DB, Migrations, Models, Seeders): d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_1\handoff.md
- Explorer 2 (Admin Auth, Middleware, Admin Controllers): d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_2\handoff.md
- Explorer 3 (Customer APIs, PM 20/2019 Fare Breakdown, Grace Period): d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_3\handoff.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Implement all backend changes across your owned files. Execute `php artisan migrate` and `php artisan test` to verify your changes.
Write your completion report in `d:\1Ticket\.agents\teamwork\teamwork_worker_m1\handoff.md` and send a message back to the orchestrator when finished.


## 2026-10-29T02:56:21Z
**Context**: Status check on Milestone 1 Backend Foundation
**Content**: Please provide an update on your current progress. What files have been modified or created so far, have migrations/tests run, and are there any blockers?
**Action**: Reply with your current status and estimated time to completion.
