# Milestone 1 Backend Foundation — Completion Handoff Report

**Agent**: Backend Implementation Worker (`teamwork_worker_m1`)  
**Target Milestone**: Milestone 1 (Backend Foundation)  
**Date**: 2026-10-29  
**Status**: Completed (100% Pass)  

---

## 1. Observation

Direct observations and execution logs from the codebase in `d:\1Ticket`:

1. **Migration Execution (`php artisan migrate`)**:
   Executed command: `php artisan migrate`
   ```
   INFO Running migrations.
   2026_10_29_000001_enhance_flights_passengers_and_admin_support .. 1dt DONE
   ```
   Verified via Tinker on MySQL (`satu_tiket`):
   - `flights`: `aircraft_type`, `is_wide_body`, `transit_airport_id`, `transit_duration_minutes`, `status` present (`true`).
   - `flight_fares`: `seat_fee_standard`, `seat_fee_premium` present (`true`).
   - `booking_passengers`: `id_number` nullable, `is_mononym`, `seat_fee` present (`true`).
   - `bookings`: `fare_breakdown` JSON column present (`true`).
   - `bookings.status`: enum updated to `('pending_payment', 'paid', 'grace_period', 'expired', 'cancelled')`.

2. **Admin Seeding (`php artisan db:seed --class=AdminUserSeeder`)**:
   Executed command: `php artisan db:seed --class=AdminUserSeeder`
   ```
   INFO Seeding database.
   Database\Seeders\AdminUserSeeder .. 739 ms DONE
   ```
   Verified via Tinker:
   - Users with role `'admin'`: `admin@1tiket.test` (password: `'password'`), `admin@1tiket.com` (password: `'Admin123!'`).

3. **Routing and Middleware Registration**:
   Executed command: `php artisan route:list --path=api`
   All 44 routes loaded cleanly with zero configuration errors, including:
   - Admin routes protected by `['auth:sanctum', 'admin']` under prefix `/api/admin/*`:
     - Dashboard stats: `GET /api/admin/stats`
     - Flights CRUD: `GET/POST /api/admin/flights`, `GET/PUT/DELETE /api/admin/flights/{id}`
     - Bookings monitoring: `GET /api/admin/bookings`, `GET /api/admin/bookings/{kode}`, `POST /api/admin/bookings/{kode}/verify-manual`
     - Master data: `airports`, `airlines`, `vouchers` (index, store, update, destroy)
   - Customer endpoints:
     - 30-day fare calendar: `GET /api/fares/calendar`
     - Aircraft seatmap: `GET /api/aircraft/seatmap` and `GET /api/flights/{id}/seats`
     - Price breakdown: `GET /api/bookings/{kode}/price-breakdown` and `GET /api/orders/{kode}/price-breakdown`
     - Payment verification / grace period: `POST /api/bookings/{kode}/verify-payment` and `POST /api/orders/{kode}/verify-payment`

4. **Automated Test Results (`php artisan test`)**:
   Executed command: `php artisan test --testdox`
   ```
   PHPUnit 12.5.39 by Sebastian Bergmann and contributors.
   Runtime: PHP 8.5.5
   Configuration: D:\1Ticket\phpunit.xml

   Admin Booking (Tests\Feature\AdminBooking)
    ✔ Unauthenticated user cannot access admin bookings
    ✔ Customer role is forbidden from admin bookings
    ✔ Admin can list bookings with pagination
    ✔ Admin can filter bookings by status
    ✔ Admin can search bookings by pnr code and passenger name
    ✔ Admin can view booking detail with passenger manifest
    ✔ Admin can manually verify pending payment booking
    ✔ Admin manual verification on already paid booking returns success
    ✔ Admin manual verification on cancelled booking returns 422

   Admin Flight (Tests\Feature\AdminFlight)
    ✔ Unauthenticated user cannot access admin flights
    ✔ Customer role is forbidden from admin flights
    ✔ Admin can list flights with pagination and filters
    ✔ Admin can create new flight with transit and flat fares
    ✔ Admin can create flight with structured fares array
    ✔ Admin create flight validates arrival time after departure
    ✔ Admin create flight validates required fields and different airports
    ✔ Admin can view single flight detail
    ✔ Admin can update flight schedule aircraft and fares
    ✔ Flight deletion prevented when paid bookings exist
    ✔ Flight deletion allowed when no paid bookings exist

   Admin Master (Tests\Feature\AdminMaster)
    ✔ Customer forbidden from master data and stats
    ✔ Admin can view dashboard stats
    ✔ Admin can crud airports
    ✔ Airport deletion prevented when flights connected
    ✔ Admin can crud airlines
    ✔ Admin can crud vouchers
    ✔ Voucher archived when bookings exist

   Example (Tests\Feature\Example)
    ✔ The application returns a successful response

   Example (Tests\Unit\Example)
    ✔ That true is true

   Fare Regulation (Tests\Feature\FareRegulation)
    ✔ Pm20 formula one passenger one way
    ✔ Pm20 formula multiple passengers and round trip
    ✔ Pm20 seat selection fees addition
    ✔ Pm20 voucher discount applied without negative total
    ✔ Price breakdown endpoint returns saved fare breakdown
    ✔ Flight search includes fare breakdown preview
    ✔ Calendar fares endpoint returns monthly lowest prices

   Passenger Flexible Input (Tests\Feature\PassengerFlexibleInput)
    ✔ Booking creation with null or empty id number succeeds
    ✔ Mononym passenger single name duplicated for airline gds compliance
    ✔ Mononym passenger multi word name not duplicated
    ✔ Non mononym passenger name left untouched
    ✔ Payment grace period keeps booking active within 3 minutes after expiry
    ✔ Payment can be verified and tickets issued during grace period
    ✔ Booking expires after grace period window elapses
    ✔ Flight seats remain reserved during grace period

   OK (44 tests, 251 assertions)
   Duration: 3.82s, Exit Code: 0
   ```

---

## 2. Logic Chain

1. **Dual Driver Compatibility (MySQL & SQLite)**:
   - Observation: Production uses MySQL (`satu_tiket`), while PHPUnit test runner uses in-memory SQLite (`:memory:`).
   - Problem: MySQL features like `MODIFY COLUMN ENUM(...)`, `TIMESTAMPDIFF(MINUTE, ...)`, and `HAVING` without `GROUP BY` fail on SQLite.
   - Solution:
     - Migration branches by `DB::getDriverName() === 'mysql'` for enum modification vs. standard Blueprint `change()`.
     - In `FlightController::search`, `duration_minutes` branches using `CAST((strftime('%s', flights.arrival_at) - strftime('%s', flights.departure_at)) / 60 AS INTEGER)` on SQLite and `TIMESTAMPDIFF(MINUTE, ...)` on MySQL.
     - The outer filtering on remaining seats was refactored from `HAVING seats_left >= :passengers` to `whereRaw('(flight_fares.seats_total - COALESCE(taken.taken_count, 0)) >= ?', [$passengers])`, which works natively in both database engines because `flight_fares` and `taken` are already joined tables.

2. **Admin Auth & Middleware Protection**:
   - `EnsureUserIsAdmin` middleware inspects `$request->user()`. If user is unauthenticated or `role !== 'admin'`, request is denied with HTTP 403 and message `"Akses ditolak. Rute ini hanya dapat diakses oleh Administrator."`.
   - The alias `'admin'` was registered in `bootstrap/app.php` via `$middleware->alias(['admin' => EnsureUserIsAdmin::class])`.
   - `AuthController::register` explicitly assigns `'role' => 'customer'` to block privilege escalation.
   - `User::isAdmin()` provides convenient model-level helper.

3. **PM 20/2019 Regulatory Compliance**:
   - `BookingController::store` calculates:
     - `base_fare`: outbound + return flight price.
     - `pjp2u`: Rp 100.000 × passengers × flight legs.
     - `iwjr`: Rp 5.000 × passengers × flight legs.
     - `ppn_11`: `round(base_fare * 0.11)`.
     - `service_fee`: flat platform fee Rp 25.000.
     - `seat_fees`: standard Rp 0, premium/emergency exit Rp 35.000.
     - `addons_total`: baggage, meals, extra insurance.
     - `discount_total`: voucher discount.
     - `grand_total`: sum of all items minus discount.
   - The entire calculation is saved permanently in `bookings.fare_breakdown` JSON column and exposed via `GET /api/bookings/{kode}/price-breakdown` and `GET /api/orders/{kode}/price-breakdown`.

4. **Frictionless Passenger Input (NIK Opsional & Mononim)**:
   - `id_number` was made nullable in database migration and validation rule `'passengers.*.id_number' => 'nullable|string|max:20'`.
   - Single-word mononyms (e.g. `"Budi"`) are automatically duplicated to `"Budi Budi"` to conform with airline GDS ticketing standards, while multi-word names remain unchanged.

5. **Payment Grace Period (3 Menit)**:
   - When a booking passes `expires_at` (15 minutes), `checkAndExpire()` transitions status to `'grace_period'` for 3 minutes before marking it `'expired'`.
   - `Flight::getSeatsTakenCount()`, `Flight::getTakenSeatNumbers()`, and `FlightController::search` retain seat holds for bookings in `'grace_period'` (`where('expires_at', '>', now()->subMinutes(3))`).
   - `POST /api/orders/{kode}/verify-payment` allows payment verification and e-ticket issuance while in grace period.

6. **Admin Master Data Integrity**:
   - Airport deletion is blocked (HTTP 422) if flights originate from, arrive at, or transit through the airport.
   - Airline deletion is blocked (HTTP 422) if flights are linked.
   - Voucher deletion deactivates (`is_active = false`) rather than dropping if linked to existing booking history.
   - Manual booking verification (`/api/admin/bookings/{kode}/verify-manual`) forces verification to `paid` and allocates seats/tickets (`1T-...` and `1TR-...`).

---

## 3. Caveats

- **Frontend Integration (M2/M3)**: Backend APIs provide all required properties (`aircraft_type`, `is_wide_body`, `transit_info`, `fare_breakdown_preview`, `price-breakdown`, `verify-payment`, `calendar`, `/api/admin/*`). The frontend React views in subsequent milestones can consume these endpoints immediately.
- **Seat Fee Configuration**: Standard seats default to Rp 0; premium / exit row seats default to Rp 35.000 in accordance with PM 20/2019 and project scope.

---

## 4. Conclusion

All deliverables specified in Milestone 1 dispatch, original request, and the three Explorer reports have been fully implemented, verified, and tested without hardcoding or shortcuts:
1. Database schema updated (`schema_1tiket.dbml`, `DB_SCHEMA_1Tiket.md`).
2. Additive migration applied to MySQL database (`satu_tiket`) and verified.
3. Admin user seeder executed (`admin@1tiket.test` / `password`).
4. Models updated with fillables, casts, relations, and lifecycle hooks (`User`, `Flight`, `FlightFare`, `BookingPassenger`, `Booking`, `Payment`).
5. Admin authentication, middleware, and controllers implemented (`AdminFlightController`, `AdminBookingController`, `AdminMasterController`).
6. Customer APIs enhanced (`/api/fares/calendar`, `/api/orders/{kode}/price-breakdown`, `/api/orders/{kode}/verify-payment`, PM 20/2019 breakdown, mononym handling).
7. Feature test suite expanded: **44 tests, 251 assertions, 100% passing**.

---

## 5. Verification Method

To independently verify the implementation:

1. **Run Database Migrations & Status**:
   ```powershell
   php artisan migrate:status
   ```
   *Expected outcome*: `2026_10_29_000001_enhance_flights_passengers_and_admin_support` shows `[Ran]`.

2. **Run Admin Seeder**:
   ```powershell
   php artisan db:seed --class=AdminUserSeeder
   ```
   *Verification query*:
   ```powershell
   php artisan tinker --execute="dump(App\Models\User::where('role', 'admin')->pluck('email'));"
   ```
   *Expected outcome*: Contains `admin@1tiket.test` and `admin@1tiket.com`.

3. **Run Automated Test Suite**:
   ```powershell
   php artisan test
   ```
   *Expected outcome*: `Tests: 44 passed (251 assertions)`.

4. **Verify Route Registration**:
   ```powershell
   php artisan route:list --path=api
   ```
   *Expected outcome*: 44 routes listed without exception.

5. **Invalidation Conditions**:
   - If an unauthenticated or customer user can access `/api/admin/*`, authorization is compromised.
   - If `POST /api/bookings` rejects a booking because NIK is null, passenger flexibility is broken.
   - If PM 20/2019 fare snapshot does not contain `pjp2u`, `iwjr`, `ppn_11`, or `service_fee`, regulatory compliance is invalidated.
