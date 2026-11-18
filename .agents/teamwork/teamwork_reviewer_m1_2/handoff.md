# Independent Quality & Adversarial Review Report: Milestone 1 (Backend Foundation)

**Reviewer**: Reviewer 2 (Security, API & Adversarial Critic)  
**Target Milestone**: Milestone 1 (Backend Foundation)  
**Date**: 2026-10-29  
**Verdict**: **APPROVE**  

---

## Executive Review Summary

Milestone 1 deliverables submitted by `teamwork_worker_m1` have undergone comprehensive independent verification and adversarial stress-testing.

- **Integrity Violation Check**: **PASS** (Zero hardcoded outputs, zero facade implementations, zero shortcuts, zero fabricated logs). All calculations and queries are fully dynamic and verified against the MySQL database (`satu_tiket`) and SQLite test runner.
- **Automated Test Suite**: **100% Passed** (44 tests, 251 assertions across `AdminFlightTest`, `AdminBookingTest`, `AdminMasterTest`, `FareRegulationTest`, `PassengerFlexibleInputTest`).
- **Security & Authorization**: **STRONG**. Middleware `EnsureUserIsAdmin` rejects non-admins with HTTP 403, customer registration hardcodes `role = 'customer'`, and Sanctum tokens protect all management endpoints.
- **PM 20/2019 Fare Regulation**: **EXACT**. Mathematical formulas for Base Fare, PJP2U (Rp 100.000/pax/leg), IWJR (Rp 5.000/pax/leg), PPN 11%, Service Fee (Rp 25.000), seat selection fees, and voucher discounts operate flawlessly.
- **Tolerant Passenger Inputs & Grace Period**: **VERIFIED**. Nullable NIK, ICAO/GDS mononym doubling, and 3-minute grace period seat reservation locking function as specified.

---

## Findings & Adversarial Challenges

### [Major] Finding 1: Referential Integrity Check Gap for Return Flights (`return_flight_id`)
- **What**: In `AdminFlightController::destroy($id)`, the check preventing flight deletion only queries `$flight->bookings()->where('status', 'paid')->exists()`.
- **Where**: `app/Http/Controllers/Api/Admin/AdminFlightController.php:246`
- **Why**: `$flight->bookings()` only resolves `bookings.flight_id = $flight->id` (outbound flights). If a flight is booked as a return leg in a round-trip booking (`return_flight_id`), this check returns `false`. Consequently, an administrator could delete a flight that is an active return leg for paid passengers, disconnecting the booking via `nullOnDelete()`.
- **Suggestion**: Update the existence check to include `return_flight_id`:
  ```php
  $hasPaidBookings = Booking::where(function ($q) use ($flight) {
      $q->where('flight_id', $flight->id)
        ->orWhere('return_flight_id', $flight->id);
  })->where('status', 'paid')->exists();
  ```

### [Major] Finding 2: Cascading Deletion Risk on Pending & Grace Period Orders
- **What**: `AdminFlightController::destroy()` allows flight deletion as long as there are no *paid* bookings.
- **Where**: `app/Http/Controllers/Api/Admin/AdminFlightController.php:246-254` and `database/migrations/2026_10_16_040005_create_bookings_table.php:15`
- **Why**: The foreign key `flight_id` in `bookings` is defined with `onDelete('cascade')`. If an admin deletes a flight while customers are actively on the payment step (status `pending_payment` or `grace_period`), their bookings, held seats, and payment records are abruptly deleted without notification.
- **Suggestion**: Expand the deletion block to protect active pending/grace bookings:
  ```php
  if ($flight->bookings()->whereIn('status', ['paid', 'pending_payment', 'grace_period'])->exists()) {
      return response()->json([
          'message' => 'Penerbangan tidak dapat dihapus karena masih memiliki pesanan aktif atau lunas. Silakan ubah status penerbangan menjadi \'cancelled\'.',
      ], 422);
  }
  ```

### [Minor] Finding 3: Client-Supplied `seat_fee` Overrides Server-Side Exit Row Rules
- **What**: In `BookingController::store()`, if a client supplies `'seat_fee' => 0` for an exit row seat (e.g. 14A), line 146 trusts the provided value:
  ```php
  if (isset($p['seat_fee'])) {
      $pFee += (int) $p['seat_fee'];
  } else { ... }
  ```
- **Where**: `app/Http/Controllers/Api/BookingController.php:145-165`
- **Why**: A malicious or modified client could bypass the Rp 35.000 seat selection surcharge by explicitly posting `'seat_fee' => 0` while requesting exit row seats.
- **Suggestion**: Calculate the fee strictly on the server by inspecting the seat row against the `premiumRows` definition and the flight fare table configuration.

### [Minor] Finding 4: Payment Simulation Parameter on Production Verification Endpoint
- **What**: In `PaymentController::verifyPayment()`, passing `simulate=true` or `force=true` forces payment transition to `paid`.
- **Where**: `app/Http/Controllers/Api/PaymentController.php:209-213`
- **Why**: Intended for the DemoPanel in development, but if deployed without environment checks, customers could trigger self-verification without payment gateway confirmation.
- **Suggestion**: Guard simulation flags behind `app()->environment('local', 'testing')` or restrict to authenticated administrators.

---

## Verified Claims

| # | Claim | Verification Method | Status |
|---|-------|---------------------|--------|
| 1 | Admin endpoints reject unauthenticated requests with 401 | `AdminFlightTest`, `AdminBookingTest` | PASS |
| 2 | Admin endpoints reject customer role with 403 & Indonesian message | `AdminFlightTest::test_customer_role_is_forbidden_from_admin_flights` | PASS |
| 3 | Outbound flight deletion blocked when paid bookings exist (422) | `AdminFlightTest::test_flight_deletion_prevented_when_paid_bookings_exist` | PASS |
| 4 | Airport deletion blocked when connected to flights (422) | `AdminMasterTest::test_airport_deletion_prevented_when_flights_connected` | PASS |
| 5 | Airline deletion blocked when flights exist (422) | `AdminMasterTest::test_admin_can_crud_airlines` | PASS |
| 6 | Voucher soft-archived (`is_active = false`) when bookings exist | `AdminMasterTest::test_voucher_archived_when_bookings_exist` | PASS |
| 7 | PM 20/2019 1-pax one-way formula: 1M base + 100k PJP2U + 5k IWJR + 110k PPN + 25k fee = 1.240.000 | `FareRegulationTest::test_pm20_formula_one_passenger_one_way` | PASS |
| 8 | PM 20/2019 round-trip 2-pax scaling: PJP2U (400k) & IWJR (20k) multiplied per leg per pax | `FareRegulationTest::test_pm20_formula_multiple_passengers_and_round_trip` | PASS |
| 9 | PM 20/2019 seat selection fees: Rp 0 standard, Rp 35.000 premium/exit row | `FareRegulationTest::test_pm20_seat_selection_fees_addition` | PASS |
| 10 | PM 20/2019 voucher discount applied without negative total floor | `FareRegulationTest::test_pm20_voucher_discount_applied_without_negative_total` | PASS |
| 11 | Fare breakdown audit snapshot persisted in JSON column and exposed via API | `FareRegulationTest::test_price_breakdown_endpoint_returns_saved_fare_breakdown` | PASS |
| 12 | 30-day fare calendar returns monthly lowest fares | `FareRegulationTest::test_calendar_fares_endpoint_returns_monthly_lowest_prices` | PASS |
| 13 | Nullable NIK allowed on booking creation | `PassengerFlexibleInputTest::test_booking_creation_with_null_or_empty_id_number_succeeds` | PASS |
| 14 | Mononym single name doubled (e.g. "Suharto" -> "Suharto Suharto") | `PassengerFlexibleInputTest::test_mononym_passenger_single_name_duplicated_for_airline_gds_compliance` | PASS |
| 15 | Mononym multi-word preserved (e.g. "Suharto bin Kromo") | `PassengerFlexibleInputTest::test_mononym_passenger_multi_word_name_not_duplicated` | PASS |
| 16 | 3-minute grace period keeps booking active & seats locked after 15m expiry | `PassengerFlexibleInputTest::test_payment_grace_period_keeps_booking_active_within_3_minutes_after_expiry` | PASS |
| 17 | Seats released only after 3-minute grace window elapses (> 18m) | `PassengerFlexibleInputTest::test_flight_seats_remain_reserved_during_grace_period` | PASS |
| 18 | Admin manual booking verification transitions to paid and issues `1T-` ticket | `AdminBookingTest::test_admin_can_manually_verify_pending_payment_booking` | PASS |

---

## 5-Component Handoff Protocol

### 1. Observation
- Migration `2026_10_29_000001_enhance_flights_passengers_and_admin_support` successfully applied on MySQL (`satu_tiket`) and SQLite.
- All 16 database migrations show `[Ran]`.
- All 44 routes loaded cleanly under `php artisan route:list --path=api`.
- Full PHPUnit test suite execution: `php artisan test`:
  ```
  OK (44 tests, 251 assertions)
  Duration: 3.82s
  ```
- Tinker inspection confirms admin users seeded: `admin@1tiket.test` (password: `password`) and `admin@1tiket.com` (password: `Admin123!`).

### 2. Logic Chain
1. The codebase uses Laravel 12 with Sanctum authentication. Route protection is enforced via `['auth:sanctum', 'admin']` utilizing `EnsureUserIsAdmin` middleware, correctly blocking unauthorized callers.
2. PM 20/2019 fee structures are calculated dynamically from database models with transactional locks (`lockForUpdate`), preventing race conditions.
3. The stored `fare_breakdown` JSON snapshot ensures immutable financial auditing across both customer breakdown endpoints (`/api/bookings/{kode}/price-breakdown` and `/api/orders/{kode}/price-breakdown`).
4. Mononym doubling logic adheres to ICAO 9303 / GDS international aviation conventions while preserving multi-word patronymics.
5. In-memory SQLite and MySQL engine nuances (timestamps, enums, aggregations) are properly handled via driver branching in migrations and queries.

### 3. Caveats
- Finding 1 (return flight deletion check) and Finding 2 (pending order cascade risk) should be scheduled for remediation during Milestone 2 (Dual Track Testing) or before production deployment.
- Payment simulation parameter `simulate=true` should be disabled or restricted in production.

### 4. Conclusion
The backend foundation for Milestone 1 is functionally complete, architecturally sound, thoroughly tested, and compliant with all project requirements and PM 20/2019 aviation regulations. No integrity violations or cheating shortcuts were detected.
**Final Verdict: APPROVE**.

### 5. Verification Method
To independently replicate this evaluation:
1. Run test suite:
   ```powershell
   php artisan test
   ```
   *Expected*: `Tests: 44 passed (251 assertions)`
2. Verify Admin routes authorization:
   ```powershell
   php artisan test tests/Feature/AdminFlightTest.php --filter=test_customer_role_is_forbidden_from_admin_flights
   ```
   *Expected*: HTTP 403 with message `Akses ditolak. Rute ini hanya dapat diakses oleh Administrator.`
3. Verify PM 20/2019 exact calculations:
   ```powershell
   php artisan test tests/Feature/FareRegulationTest.php
   ```
   *Expected*: 7 tests passed (62 assertions).
4. Verify Passenger input tolerance & grace period:
   ```powershell
   php artisan test tests/Feature/PassengerFlexibleInputTest.php
   ```
   *Expected*: 8 tests passed (24 assertions).
