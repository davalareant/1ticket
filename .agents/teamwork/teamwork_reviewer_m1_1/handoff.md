# Milestone 1 (Backend Foundation) — Independent Quality & Adversarial Review Report

**Reviewer**: Reviewer 1 & Adversarial Critic (`teamwork_reviewer_m1_1`)  
**Target Milestone**: Milestone 1 (Backend Foundation)  
**Date**: 2026-10-29  
**Verdict**: **`REQUEST_CHANGES`**  

---

## Review Summary

An exhaustive, evidence-based code review and adversarial challenge was performed on the backend foundation delivered by `teamwork_worker_m1`. While substantial portions of the requirements are implemented with high quality (additive database migrations, PM 20/2019 regulatory breakdown formulas, admin RBAC middleware, 30-day fare calendar, and flexible passenger inputs), an adversarial stress-test discovered a **CRITICAL** functional vulnerability: **Seat Inventory Overlap and Double-Booking on Return Flights**.

Executing the full automated test suite via `php artisan test` **FAILS with 2 errors** (exit code 1):
- `Tests\Feature\ChallengerVerificationTest::test_round_trip_return_flight_seat_lock`
- `Tests\Feature\ChallengerVerificationTest::test_vulnerability_double_booking_on_return_flight_via_api`

Because tests fail and a real double-booking vulnerability is proven in core booking models, the verdict is unequivocally **`REQUEST_CHANGES`**.

---

## 1. Observation

Direct observations, file paths, line numbers, verbatim logs, and test results from `d:\1Ticket`:

### 1.1 Test Suite Execution (`php artisan test`)
Command executed: `php artisan test --testdox`
Exit code: `1` (FAILURES)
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

Challenger M1Stress (Tests\Feature\ChallengerM1Stress)
 ✔ Malformed and tampered bearer tokens are strictly rejected
 ✔ Role tampering during registration is blocked
 ✔ Cross customer unauthorized access is forbidden
 ✔ Pm20 extreme massive fare calculation
 ✔ Pm20 zero base fare flight
 ✔ Pm20 voucher discount cannot exceed base fare nor produce negative total
 ✔ Passenger array limits enforced
 ✔ Admin manual verification triple repeat is strictly idempotent
 ✔ Concurrent seat collision rejection
 ✔ Customer verify payment idempotency during grace period and after

Challenger Verification (Tests\Feature\ChallengerVerification)
 ✔ Check and expire lifecycle boundaries
 ✔ Payment simulation under different booking states
 ✔ Seat cannot be double booked during grace period
 ✔ Mononym passenger edge cases
 ✘ Round trip return flight seat lock
   Return flight must recognize return_seat_number as taken during active/grace period!
   Failed asserting that an array contains '15C'.
   D:\1Ticket\tests\Feature\ChallengerVerificationTest.php:443
 ✘ Vulnerability double booking on return flight via api
   Expected response status code [422] but received 201.
   Failed asserting that 201 is identical to 422.
   D:\1Ticket\tests\Feature\ChallengerVerificationTest.php:517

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

FAILURES!
Tests: 60, Assertions: 382, Failures: 2.
```

### 1.2 Inspection of Return Seat Logic in `app/Models/Flight.php`
Lines 63-95:
```php
    public function getSeatsTakenCount(string $cabinClass): int
    {
        return BookingPassenger::whereHas('booking', function ($query) use ($cabinClass) {
            $query->where('flight_id', $this->id)
                ->where('cabin_class', $cabinClass)
                ->where(function ($q) {
                    $q->where('status', 'paid')
                      ->orWhere(function ($sub) {
                          $sub->whereIn('status', ['pending_payment', 'grace_period'])
                              ->where('expires_at', '>', now()->subMinutes(3));
                      });
                });
        })->count();
    }

    public function getTakenSeatNumbers(string $cabinClass): array
    {
        return BookingPassenger::whereHas('booking', function ($query) use ($cabinClass) {
            $query->where('flight_id', $this->id)
                ->where('cabin_class', $cabinClass)
                ->where(function ($q) {
                    $q->where('status', 'paid')
                      ->orWhere(function ($sub) {
                          $sub->whereIn('status', ['pending_payment', 'grace_period'])
                              ->where('expires_at', '>', now()->subMinutes(3));
                      });
                });
        })
        ->whereNotNull('seat_number')
        ->pluck('seat_number')
        ->all();
    }
```
**Direct finding**:
- Line 66 and Line 81 only query `$query->where('flight_id', $this->id)`. When a flight is booked as a return flight (`booking.return_flight_id`), it is never queried.
- Line 91 only extracts `seat_number` (outbound seat). Passengers on return legs have their assigned seat in `booking_passengers.return_seat_number`.

### 1.3 Inspection of Flight Search Subquery in `app/Http/Controllers/Api/FlightController.php`
Lines 72-84:
```php
        $takenSeatsSub = DB::table('booking_passengers')
            ->join('bookings', 'bookings.id', '=', 'booking_passengers.booking_id')
            ->select('bookings.flight_id', DB::raw('COUNT(*) as taken_count'))
            ->where('bookings.cabin_class', $cabin)
            ->where(function ($query) use ($cutoffUtc) {
                $query->where('bookings.status', 'paid')
                      ->orWhere(function ($q) use ($cutoffUtc) {
                          $q->whereIn('bookings.status', ['pending_payment', 'grace_period'])
                            ->where('bookings.expires_at', '>', $cutoffUtc);
                      });
            })
            ->groupBy('bookings.flight_id');
```
**Direct finding**:
The grouping and selection solely operates on `bookings.flight_id`. Any seat taken by a passenger on a round-trip return flight is omitted from `taken_count`, showing false remaining seat capacity during search.

### 1.4 Database Migration & Seeder Verification
- `php artisan migrate:status`: `2026_10_29_000001_enhance_flights_passengers_and_admin_support` is confirmed `[Ran]`.
- MySQL Tinker inspection: `admin@1tiket.test` and `admin@1tiket.com` confirmed seeded with `role = 'admin'`.

### 1.5 Route & Middleware Verification
- `php artisan route:list --path=api`: 44 routes loaded cleanly.
- `EnsureUserIsAdmin`: Rejects non-admins with HTTP 403 and `{"message": "Akses ditolak. Rute ini hanya dapat diakses oleh Administrator."}`.
- Unauthenticated requests to `/api/admin/*`: Rejected with HTTP 401 via Laravel Sanctum & `bootstrap/app.php` exception configuration.

---

## 2. Logic Chain

1. **Test Suite Integrity and Acceptance**:
   - Observation 1.1 confirms that running the full test command `php artisan test` produces exit code 1 with 2 test failures in `ChallengerVerificationTest`.
   - The test runner executed 60 tests and 382 assertions. The 2 failing tests specifically test the round-trip return flight seat lock and API double booking prevention.

2. **Root Cause Analysis of the Seat Collision**:
   - In `Flight::getTakenSeatNumbers($cabinClass)` (Observation 1.2), the model only inspects `bookings.flight_id = $this->id` and only extracts `booking_passengers.seat_number`.
   - In a round-trip reservation, Customer A reserves Flight 1 (outbound, e.g. seat 10A) and Flight 2 (return, e.g. seat 12B). The database stores `flight_id = Flight 1`, `return_flight_id = Flight 2`, `seat_number = 10A`, and `return_seat_number = 12B`.
   - When Customer B attempts to book Flight 2 as an outbound flight and chooses seat 12B, `BookingController::store` calls `Flight 2->getTakenSeatNumbers()`.
   - Because `Flight 2->getTakenSeatNumbers()` does NOT query `return_flight_id = Flight 2` and does NOT pluck `return_seat_number`, seat 12B is reported as available.
   - Customer B's reservation is accepted with HTTP 201.
   - Both Customer A and Customer B now hold confirmed seat 12B on Flight 2.
   - This directly leads to the test failure in `test_vulnerability_double_booking_on_return_flight_via_api` (Observation 1.1, expected 422, received 201).

3. **Inventory Over-allocation**:
   - In `Flight::getSeatsTakenCount($cabinClass)` (Observation 1.2), return passengers on Flight 2 are never counted toward `seats_taken`.
   - If an aircraft has 150 seats, and 50 passengers book Flight 2 as their return flight, `getSeatsTakenCount()` still reports 0 taken seats.
   - The system allows selling another 150 seats on Flight 2, resulting in severe overselling beyond physical aircraft capacity.
   - Similarly, in `FlightController::search` (Observation 1.3), `takenSeatsSub` ignores `bookings.return_flight_id`, giving false seat counts in public flight searches.

4. **Integrity Violation Assessment**:
   - Source code was thoroughly audited for intentional facade patterns, dummy implementations, or hardcoded strings matching test values.
   - No intentional fraud was found: the PM 20/2019 fare calculation is genuinely computed, database transactions use real locks, and admin authorization enforces actual roles.
   - The defect is an omission of return-leg inventory in the seat management logic rather than a deliberate bypass or facade.
   - However, because it violates core correctness and causes `php artisan test` to fail, it must be resolved before Milestone 1 can be approved.

---

## 3. Findings

### [Critical] Finding 1: Return Flight Seat Double-Booking & Inventory Leakage
- **Where**: `app/Models/Flight.php` (lines 63-95), `app/Http/Controllers/Api/FlightController.php` (lines 72-84).
- **What**: `Flight::getSeatsTakenCount()` and `Flight::getTakenSeatNumbers()` only query `bookings.flight_id` and `booking_passengers.seat_number`. They completely ignore reservations where the flight is the return leg (`bookings.return_flight_id`) and seats allocated in `booking_passengers.return_seat_number`.
- **Why**: Allows two different passengers to be assigned to the exact same physical seat on a flight. Also permits selling more seats than the aircraft's physical capacity (`seats_total`). Causes `php artisan test` to fail with exit code 1.
- **Suggestion**:
  1. In `Flight::getSeatsTakenCount(string $cabinClass)`:
     Query both:
     - Outbound bookings: `where('flight_id', $this->id)->where('cabin_class', $cabinClass)`
     - Return bookings: `where('return_flight_id', $this->id)->where(fn($q) => $q->where('return_cabin_class', $cabinClass)->orWhere(fn($s) => $s->whereNull('return_cabin_class')->where('cabin_class', $cabinClass)))`
     with status in `['paid']` or (`['pending_payment', 'grace_period']` with `expires_at > now()->subMinutes(3)`).
  2. In `Flight::getTakenSeatNumbers(string $cabinClass)`:
     Merge `seat_number` from outbound bookings with `return_seat_number` from return bookings:
     ```php
     $outboundSeats = BookingPassenger::whereHas('booking', function ($q) use ($cabinClass) {
         $q->where('flight_id', $this->id)->where('cabin_class', $cabinClass)->whereActiveOrGrace();
     })->whereNotNull('seat_number')->pluck('seat_number')->all();

     $returnSeats = BookingPassenger::whereHas('booking', function ($q) use ($cabinClass) {
         $q->where('return_flight_id', $this->id)
           ->where(fn($sub) => $sub->where('return_cabin_class', $cabinClass)->orWhere(fn($s) => $s->whereNull('return_cabin_class')->where('cabin_class', $cabinClass)))
           ->whereActiveOrGrace();
     })->whereNotNull('return_seat_number')->pluck('return_seat_number')->all();

     return array_values(array_unique(array_merge($outboundSeats, $returnSeats)));
     ```
  3. In `FlightController::search()`:
     Update `$takenSeatsSub` to account for both `flight_id` and `return_flight_id` (via `UNION ALL` or separate aggregation).

---

## 4. Verified Claims

| Feature / Claim | Claimed Behavior | Verification Method | Status |
|---|---|---|---|
| Admin RBAC Authentication | Unauthenticated requests get 401; Customer users get 403 | `AdminFlightTest`, `AdminBookingTest`, `AdminMasterTest` | **PASS** |
| PM 20/2019 One-Way Formula | Base + PJP2U (100k) + IWJR (5k) + PPN 11% + Service Fee (25k) = 1.240.000 | `FareRegulationTest::test_pm20_formula_one_passenger_one_way` | **PASS** |
| PM 20/2019 Round-Trip Multi-Pax | PJP2U and IWJR multiplied by pax × legs | `FareRegulationTest::test_pm20_formula_multiple_passengers_and_round_trip` | **PASS** |
| Seat Selection Pricing | Standard Rp 0, Premium/Exit Rp 35.000 | `FareRegulationTest::test_pm20_seat_selection_fees_addition` | **PASS** |
| 30-Day Fare Calendar | Returns daily lowest price by local airport date | `GET /api/fares/calendar` & `FareRegulationTest` | **PASS** |
| Tolerant Passenger Input | Nullable NIK accepted without error | `PassengerFlexibleInputTest::test_booking_creation_with_null_or_empty_id_number_succeeds` | **PASS** |
| Mononym Passenger Standard | Single word duplicated ("Suharto Suharto"); multi-word preserved | `PassengerFlexibleInputTest` (lines 125-191) | **PASS** |
| 3-Minute Payment Grace Period | Booking kept alive & seats held 3 min past `expires_at` | `PassengerFlexibleInputTest` & `ChallengerVerificationTest` | **PASS** |
| Admin Flight CRUD | Add, edit, list, schedule validation, delete protection | `AdminFlightController` & `AdminFlightTest` | **PASS** |
| Admin Booking Verification | Manual verification sets paid, issues e-ticket `1T-...` | `AdminBookingController` & `AdminBookingTest` | **PASS** |
| Admin Master Data Integrity | Protects airports/airlines from deletion if linked to flights | `AdminMasterController` & `AdminMasterTest` | **PASS** |
| **Return Flight Seat Hold** | Return seats locked and prevented from double-booking | `ChallengerVerificationTest` (lines 420-518) | **FAIL** (CRITICAL) |

---

## 5. Adversarial Challenge Results

| Challenge Scenario | Stress-Test / Attack Scenario | Observed Behavior | Result |
|---|---|---|---|
| Role Elevation at Register | Attacker sends `{"role": "admin"}` in `POST /api/register` | Controller overrides with hardcoded `role = 'customer'` | **DEFENDED** |
| Token Tampering | Tampered or invalid bearer token sent to protected routes | Sanctum rejects immediately with 401 Unauthorized | **DEFENDED** |
| Voucher Price Underrun | Voucher discount value greater than total price | `max(0, $total)` prevents negative transaction amount | **DEFENDED** |
| Concurrent Seat Collision | Two simultaneous requests requesting same seat | Handled via `DB::transaction` with `Flight::lockForUpdate()` | **DEFENDED** |
| Grace Period Overrun | Request verification 4 minutes past `expires_at` | Transitions immediately to `expired` status and returns 400 | **DEFENDED** |
| Cross-Tenant Order Access | Customer A attempts to view / verify Customer B's order | Rejected with HTTP 403 Forbidden | **DEFENDED** |
| **Return Seat Double Booking** | User A books return seat 12B; User B books outbound seat 12B | System allows User B to book seat 12B (returns HTTP 201) | **EXPLOITED / VULNERABLE** |

---

## 6. Caveats

- **Frontend Scope**: Frontend integration (M3/M4) has not commenced; verification is scoped exclusively to backend API endpoints, migrations, models, seeders, and PHPUnit test suite.
- **SQLite vs MySQL in Subqueries**: When updating `FlightController::search()` to union or sum outbound and return taken counts, ensure the SQL syntax remains portable between SQLite (used in automated PHPUnit runner) and MySQL 8 (used in production).

---

## 7. Conclusion

The backend foundation for Milestone 1 is approximately 95% complete and demonstrably well-crafted across database migrations, PM 20/2019 compliance, and administrative operations. However, because `php artisan test` fails with 2 test failures and there is a verified critical bug that allows seat double-booking on return flights, this submission cannot be approved in its current state.

**Verdict**: **`REQUEST_CHANGES`**  
The implementation worker (`teamwork_worker_m1`) must update `Flight::getSeatsTakenCount()`, `Flight::getTakenSeatNumbers()`, and `FlightController::search()` to include return flights (`bookings.return_flight_id` and `booking_passengers.return_seat_number`), and ensure `php artisan test` achieves 100% pass across all 60 tests.

---

## 8. Verification Method

To verify the required fix:

1. **Execute Full Test Suite**:
   ```powershell
   php artisan test
   ```
   *Expected outcome after fix*:
   `PASS Tests: 60 passed (382 assertions)`.

2. **Execute Return Flight Seat Collision Test**:
   ```powershell
   php artisan test --filter=ChallengerVerificationTest
   ```
   *Expected outcome after fix*:
   All 6 tests in `ChallengerVerificationTest` pass with 0 failures, specifically confirming:
   - `test_round_trip_return_flight_seat_lock` -> PASSED
   - `test_vulnerability_double_booking_on_return_flight_via_api` -> PASSED (rejects duplicate seat with HTTP 422).

3. **Verify Route and Migration Status**:
   ```powershell
   php artisan migrate:status
   php artisan route:list --path=api
   ```
   *Expected outcome*: 44 routes listed without error and all migrations marked `[Ran]`.
