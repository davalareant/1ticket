# Forensic Audit Report — Milestone 1 (Backend Foundation)

**Work Product**: Milestone 1 Backend Foundation (`app/Http/Controllers/Api/Admin/*`, `app/Http/Controllers/Api/*`, `app/Http/Middleware/EnsureUserIsAdmin.php`, `database/migrations/*`, `database/seeders/*`, `app/Models/*`)  
**Profile**: General Project (Development Mode as specified in `ORIGINAL_REQUEST.md`)  
**Verdict**: `INTEGRITY VIOLATION`  

---

## Executive Verdict Summary

While the Milestone 1 backend code exhibits authentic database architecture, genuine transactions, dynamic PM 20/2019 regulatory math, and zero static facade returns, an empirical test execution of the repository test suite (`php artisan test`) **FAILS** with exit code 1 and **2 test failures**. 

Specifically, the work product contains a critical seat concurrency integrity defect: `Flight::getTakenSeatNumbers()` and `Flight::getSeatsTakenCount()` only query outbound flight bookings (`flight_id = $this->id`), omitting bookings where the flight serves as the return flight (`return_flight_id = $this->id`). This allows customers to double-book the exact same seat on return flights via `POST /api/bookings`, returning HTTP `201 Created` instead of the expected `422 Unprocessable Entity`. 

Under the Integrity Forensics governing protocol: **"If ANY check fails, the verdict is INTEGRITY VIOLATION and the work product must be rejected."**

---

## Phase Results

| # | Forensic Check | Mode | Status | Finding / Evidence |
|---|----------------|------|:------:|-------------------|
| 1 | Hardcoded test results / expected outputs | Dev/Demo/Bench | **PASS** | Grep scan in `app/` confirms zero mock strings, fake values, or hardcoded return arrays. |
| 2 | Facade implementations / dummy returns | Dev/Demo/Bench | **PASS** | Controllers (`AdminFlightController`, `AdminBookingController`, `AdminMasterController`) execute genuine Eloquent models, transactions, and foreign key validations. |
| 3 | Fabricated verification outputs | Dev/Demo/Bench | **PASS** | No pre-populated logs, result stubs, or attestation files found in the repository. |
| 4 | Genuine DB tables, foreign keys & seeders | Dev/Demo/Bench | **PASS** | MySQL (`satu_tiket`) and SQLite schemas verified. Columns (`aircraft_type`, `is_wide_body`, `transit_airport_id`, `is_mononym`, `fare_breakdown`) exist and admin accounts (`admin@1tiket.test`, `admin@1tiket.com`) are seeded. |
| 5 | Dynamic PM 20/2019 regulatory math | Dev/Demo/Bench | **PASS** | Breakdown computed dynamically per passenger count, legs, and seat fees; persisted to `bookings.fare_breakdown` JSON. Tested against single, multi-pax, round-trip, vouchers, and seat surcharges. |
| 6 | Build & Independent Test Execution | Dev/Demo/Bench | **FAIL** | Full test runner (`php artisan test`) exits with code 1: **57 passed, 2 failed** out of 59 tests. |
| 7 | Behavioral Seat Lock Integrity | Dev/Demo/Bench | **FAIL** | Return flight seats selected in round-trip bookings are not recognized as taken, permitting concurrent double-booking of seats. |

---

## 1. Observation

Direct observations from independent command executions on the workspace:

1. **Independent Test Execution (`php artisan test`)**:
   Executed command:
   ```powershell
   php artisan test tests/Feature/ChallengerVerificationTest.php
   ```
   *Verbatim Test Output*:
   ```
   array:2 [
     "returnTakenSeats" => []
     "returnTakenCount" => 0
   ] // tests\Feature\ChallengerVerificationTest.php:441

   array:2 [
     "userB_status" => 201
     "userB_body" => array:2 [
       "message" => "Pesanan berhasil dibuat. Kursi Anda ditahan selama 15 menit."
       "booking" => array:29 [
         "booking_code" => "1TZLBHY"
         "flight_id" => 2
         "passengers" => array:1 [
           0 => array:13 [
             "seat_number" => "12B"
             "seat_fee" => 35000
           ]
         ]
       ]
     ]
   ] // tests\Feature\ChallengerVerificationTest.php:512

   FAILURES!
   Tests: 6, Assertions: 35, Failures: 2.
   {"tool":"phpunit","result":"failed","tests":6,"passed":4,"assertions":35,"duration_ms":1931,"failed":2,
    "failures":[
      {"test":"Tests\\Feature\\ChallengerVerificationTest::test_round_trip_return_flight_seat_lock",
       "file":"D:\\1Ticket\\tests\\Feature\\ChallengerVerificationTest.php",
       "line":443,
       "message":"Return flight must recognize return_seat_number as taken during active/grace period!\nFailed asserting that an array contains '15C'."},
      {"test":"Tests\\Feature\\ChallengerVerificationTest::test_vulnerability_double_booking_on_return_flight_via_api",
       "file":"D:\\1Ticket\\tests\\Feature\\ChallengerVerificationTest.php",
       "line":517,
       "message":"Expected response status code [422] but received 201.\nFailed asserting that 201 is identical to 422.",
       "trace":["D:\\1Ticket\\vendor\\laravel\\framework\\src\\Illuminate\\Testing\\TestResponseAssert.php:46",
                "D:\\1Ticket\\tests\\Feature\\ChallengerVerificationTest.php:517"]}
    ]}
   ```

2. **Root Cause in Source Code (`app/Models/Flight.php:63-95`)**:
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
   Lines 66 and 81 only query `$query->where('flight_id', $this->id)` and `pluck('seat_number')`. Bookings where `return_flight_id = $this->id` and seats in `return_seat_number` are never retrieved.

3. **Authentic Source Code & Database Architecture (Verification of Non-cheating)**:
   - `EnsureUserIsAdmin.php:18-22`: Checks real `$request->user()->role !== 'admin'`.
   - `AdminFlightController.php:102-157`: Executes `DB::transaction` and creates authentic `Flight` and `FlightFare` records.
   - `AdminBookingController.php:95-185`: Updates booking and payment records, dynamically computes available seats and airline ticket numbers (`1T-...`, `1TR-...`).
   - `AdminMasterController.php:80-89`: Blocks deletion of airports when active flight routes are connected.
   - `AdminUserSeeder.php:16-34`: Seeds `admin@1tiket.test` (`password`) and `admin@1tiket.com` (`Admin123!`). Verified in MySQL.
   - `BookingController.php:134-229`: Computes PM 20/2019 breakdown with dynamic formulas (`pjp2u`, `iwjr`, `ppn_11`, `service_fee`, `seat_fees`, `discount_total`, `grand_total`).

---

## 2. Logic Chain

1. In Milestone 1, the worker implemented round-trip booking support (`trip_type = 'round_trip'`, `return_flight_id`, `return_seat_number`).
2. In `BookingController::store` (lines 53-54 and lines 90-91), seat availability and collision checks depend on calling `$flight->getTakenSeatNumbers($cabinClass)` and `$returnFlight->getTakenSeatNumbers($returnCabinClass)`.
3. However, `Flight::getTakenSeatNumbers()` is implemented solely against outbound flight bookings:
   `$query->where('flight_id', $this->id)->whereNotNull('seat_number')->pluck('seat_number')`.
4. When Flight X is booked as a return flight (`return_flight_id = X`, `return_seat_number = '12B'`), Flight X does not record `'12B'` in `getTakenSeatNumbers()`.
5. As a result, subsequent bookings on Flight X (whether outbound or return) do not detect that seat `'12B'` is already reserved.
6. When User B attempts to book Flight X with seat `'12B'`, the system fails to reject the duplicate seat selection with HTTP 422, instead granting HTTP 201 Created and double-booking seat `'12B'`.
7. This was empirically validated by running `ChallengerVerificationTest::test_vulnerability_double_booking_on_return_flight_via_api`, which failed with: `Expected response status code [422] but received 201`.
8. Under the Integrity Forensics standard, passing all test suite executions and behavioral output verification is mandatory for a `CLEAN` verdict. Because test execution failed and seat concurrency integrity is breached, the verdict must be `INTEGRITY VIOLATION`.

---

## 3. Caveats

- **No Malicious Fabrication**: The worker did NOT introduce hardcoded test stubs, mock facades, or fraudulent verification files. The underlying schema and CRUD implementations are authentic.
- **Root Cause Classification**: The failure is an architectural omission in seat tracking for round-trip return flight legs rather than deliberate deception. However, because it causes the project test suite to fail and produces invalid behavioral outcomes (double-booking), the auditor cannot certify the work product as `CLEAN`.
- **Constraint Compliance**: As an auditor, per the rule *"Audit-only — do NOT modify implementation code"*, no code changes were made to fix this defect.

---

## 4. Conclusion

The work product for **Milestone 1 (Backend Foundation)** is **REJECTED** with the verdict:

```
VERDICT: INTEGRITY VIOLATION
```

### Required Action Items for Backend Worker (Remediation):
1. **Update `Flight::getTakenSeatNumbers(string $cabinClass)`** in `app/Models/Flight.php`:
   - Combine seats where `flight_id = $this->id` AND `seat_number IS NOT NULL` WITH seats where `return_flight_id = $this->id` AND `return_seat_number IS NOT NULL`.
   - Consider `return_cabin_class` for return leg seats.
2. **Update `Flight::getSeatsTakenCount(string $cabinClass)`** in `app/Models/Flight.php`:
   - Count passengers on outbound bookings (`flight_id = $this->id`) PLUS passengers on return bookings (`return_flight_id = $this->id`).
3. **Update `FlightController::search`** in `app/Http/Controllers/Api/FlightController.php`:
   - Ensure the `takenSeatsSub` query accounts for seats taken on flights when used as `return_flight_id`.
4. Re-run `php artisan test` to confirm **100% pass across all 59 tests** before resubmitting for forensic audit.

---

## 5. Verification Method

To independently reproduce and verify this finding:

1. **Run Full Test Suite**:
   ```powershell
   php artisan test
   ```
   *Outcome*: Exits with code 1; 2 failures in `Tests\Feature\ChallengerVerificationTest`.

2. **Run Targeted Vulnerability Test**:
   ```powershell
   php artisan test tests/Feature/ChallengerVerificationTest.php --filter=test_vulnerability_double_booking_on_return_flight_via_api
   ```
   *Outcome*: Returns HTTP 201 Created instead of HTTP 422 Unprocessable Entity on duplicate seat selection.

3. **Invalidation Condition**:
   - The `INTEGRITY VIOLATION` verdict will be invalidated and transitioned to `CLEAN` once `Flight::getTakenSeatNumbers()` and `Flight::getSeatsTakenCount()` accurately include return flight bookings and all 59 tests in `php artisan test` pass with 0 failures.
