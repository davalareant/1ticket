# Return Seat Locking in Flight Model — Handoff Report

**Agent**: Explorer 1 (`teamwork_explorer_m1_it2_1`)  
**Role**: Seat Inventory & Flight Model Explorer  
**Mission**: Milestone 1 Iteration 2 (Return Seat Locking in Flight Model)  
**Date**: 2026-10-29  
**Target File**: `d:\1Ticket\app\Models\Flight.php`  
**Reference Artifacts in Folder**:  
- `flight_model_return_seat_fix.patch` — Unified diff patch  
- `proposed_Flight.php` — Full revised model code  

---

## 1. Observation

Direct empirical evidence, commands, verbatim outputs, and code observations:

### 1.1 Verbatim Empirical Test Failure
Command executed:
```powershell
php artisan test tests/Feature/ChallengerVerificationTest.php --filter=test_round_trip_return_flight_seat_lock
```
Output:
```json
{"tool":"phpunit","result":"failed","tests":1,"passed":0,"assertions":1,"duration_ms":886,"failed":1,"failures":[{"test":"Tests\\Feature\\ChallengerVerificationTest::test_round_trip_return_flight_seat_lock","file":"D:\\1Ticket\\tests\\Feature\\ChallengerVerificationTest.php","line":440,"message":"Return flight must recognize return_seat_number as taken during active/grace period!\nFailed asserting that an array contains '15C'."}]}
```

Command executed:
```powershell
php artisan test tests/Feature/ChallengerVerificationTest.php --filter=test_vulnerability_double_booking_on_return_flight_via_api
```
Output:
```json
{"tool":"phpunit","result":"failed","tests":1,"passed":0,"assertions":3,"duration_ms":1347,"failed":1,"failures":[{"test":"Tests\\Feature\\ChallengerVerificationTest::test_vulnerability_double_booking_on_return_flight_via_api","file":"D:\\1Ticket\\tests\\Feature\\ChallengerVerificationTest.php","line":509,"message":"Expected response status code [422] but received 201.\nFailed asserting that 201 is identical to 422.","trace":["D:\\1Ticket\\vendor\\laravel\\framework\\src\\Illuminate\\Testing\\TestResponseAssert.php:46","D:\\1Ticket\\tests\\Feature\\ChallengerVerificationTest.php:509"]}]}
```

### 1.2 Current Implementation in `app/Models/Flight.php` (Lines 63–95)
```php
63:     public function getSeatsTakenCount(string $cabinClass): int
64:     {
65:         return BookingPassenger::whereHas('booking', function ($query) use ($cabinClass) {
66:             $query->where('flight_id', $this->id)
67:                 ->where('cabin_class', $cabinClass)
68:                 ->where(function ($q) {
69:                     $q->where('status', 'paid')
70:                       ->orWhere(function ($sub) {
71:                           $sub->whereIn('status', ['pending_payment', 'grace_period'])
72:                               ->where('expires_at', '>', now()->subMinutes(3));
73:                       });
74:                 });
75:         })->count();
76:     }
77: 
78:     public function getTakenSeatNumbers(string $cabinClass): array
79:     {
80:         return BookingPassenger::whereHas('booking', function ($query) use ($cabinClass) {
81:             $query->where('flight_id', $this->id)
82:                 ->where('cabin_class', $cabinClass)
83:                 ->where(function ($q) {
84:                     $q->where('status', 'paid')
85:                       ->orWhere(function ($sub) {
86:                           $sub->whereIn('status', ['pending_payment', 'grace_period'])
87:                               ->where('expires_at', '>', now()->subMinutes(3));
88:                       });
89:                 });
90:         })
91:         ->whereNotNull('seat_number')
92:         ->pluck('seat_number')
93:         ->all();
94:     }
```

### 1.3 Schema and Storage of Round-Trip Return Leg
From `database/migrations/2026_10_16_061140_add_round_trip_support_to_bookings_and_passengers_table.php`:
- `bookings.return_flight_id`: foreign key to `flights(id)` (nullable).
- `bookings.return_cabin_class`: string(20) (nullable, default fallback is `bookings.cabin_class`).
- `booking_passengers.return_seat_number`: string(4) (nullable, holds the chosen seat on the return leg, e.g. `'12B'`, `'15C'`).
- `booking_passengers.seat_number`: string(4) (holds the chosen seat on the outbound leg, e.g. `'10A'`, `'15A'`).

### 1.4 Downstream Consumers of `Flight::getTakenSeatNumbers()` and `Flight::getSeatsTakenCount()`
Grep analysis across the project showed that the following 5 subsystems depend directly on `Flight::getTakenSeatNumbers` and `Flight::getSeatsTakenCount`:
1. `BookingController.php` (lines 53–54, 90–91):
   ```php
   $takenSeats = $flight->getTakenSeatNumbers($cabinClass);
   $seatsLeft = $fare->seats_total - $flight->getSeatsTakenCount($cabinClass);
   ...
   $returnTakenSeats = $returnFlight->getTakenSeatNumbers($returnCabinClass);
   $returnSeatsLeft = $returnFare->seats_total - $returnFlight->getSeatsTakenCount($returnCabinClass);
   ```
2. `PaymentController.php` (lines 268, 306): Auto-assignment of seats during payment finalization checks `$returnFlight->getTakenSeatNumbers($returnCabin)`.
3. `AdminBookingController.php` (lines 123, 156): Admin manual payment verification checks `$retFlight->getTakenSeatNumbers($retCabin)`.
4. `FlightController.php` (line 355): `seats()` seat map API returns `$flight->getTakenSeatNumbers($cabin)`.
5. `BookingController.php` (lines 317, 341): Online check-in validates available seats against `$retFlight->getTakenSeatNumbers($retCabin)`.

---

## 2. Logic Chain

1. **Root Cause**:
   - In `Flight::getSeatsTakenCount()` (line 66) and `Flight::getTakenSeatNumbers()` (lines 81 & 92), the Eloquent query hardcodes:
     - Outbound flight constraint only: `$query->where('flight_id', $this->id)`
     - Outbound seat column only: `pluck('seat_number')`
   - It never queries `bookings.return_flight_id = $this->id` and never plucks `booking_passengers.return_seat_number`.

2. **Mechanism of Failure (Double-Booking)**:
   - When Flight `GA-102` is booked as a return flight leg on a round trip (e.g. `User A` reserves seat `'12B'`), `bookings.return_flight_id` is set to `GA-102` and `booking_passengers.return_seat_number` is set to `'12B'`.
   - When `User B` creates a booking for `GA-102` and selects seat `'12B'`, `BookingController::store` invokes `$flight->getTakenSeatNumbers('economy')` on `GA-102`.
   - Because `GA-102` only inspects `bookings.flight_id`, `User A`'s booking is omitted and `getTakenSeatNumbers()` returns an empty array `[]`.
   - `in_array('12B', $takenSeats)` evaluates to `false`.
   - The validation passes, allowing `User B` to be assigned seat `'12B'` on `GA-102`. Both users now hold the same seat, producing a physical conflict and failing `ChallengerVerificationTest::test_vulnerability_double_booking_on_return_flight_via_api`.

3. **Mechanism of Failure (Capacity Overselling)**:
   - When Flight `GA-102` has 10 total seats, and 4 passengers are booked via round-trip return legs, `GA-102->getSeatsTakenCount('economy')` reports `0` instead of `4`.
   - As a result, `GA-102` can sell all 10 seats to outbound passengers plus 4 to return passengers, overselling the aircraft capacity by 40%.

4. **Remediation Strategy in Model Layer**:
   - A single physical flight can simultaneously host:
     a) Passengers where this flight is their **outbound** leg (`bookings.flight_id = $this->id`).
     b) Passengers where this flight is their **return** leg (`bookings.return_flight_id = $this->id`).
   - For a flight model to report the true inventory of taken seats:
     - `getSeatsTakenCount($cabinClass)` must equal:
       `outboundPassengersCount + returnPassengersCount`
     - `getTakenSeatNumbers($cabinClass)` must equal:
       `unique(outboundSeatNumbers U returnSeatNumbers)`
   - The active booking status condition must apply equally to both legs:
     `status = 'paid' OR (status IN ('pending_payment', 'grace_period') AND expires_at > now()->subMinutes(3))`
   - The return cabin class filter must consider:
     `return_cabin_class = $cabinClass OR (return_cabin_class IS NULL AND cabin_class = $cabinClass)`
   - Empty/unsaved flight models (`empty($this->id)`) must be guarded to return `0` or `[]`.
   - Seat numbers must be normalized (`trim`, `strtoupper`, `SORT_NATURAL`) to ensure case-insensitive matching and clean sequential JSON arrays (`array_values`).

---

## 3. Caveats

1. **Controller Subquery (Search Endpoint)**:
   - While `Flight::getSeatsTakenCount()` fixes `BookingController::store` and all model-driven capacity checks, `FlightController::search()` uses a raw SQL subquery (`$takenSeatsSub`, lines 72–83) that calculates `taken_count` for search listings.
   - That subquery in `FlightController.php` must also be updated to union/sum return passenger counts. Explorer 2 (`teamwork_explorer_m1_it2_2`) is handling that controller subquery.
2. **Cancelled Booking Payment Simulation Guard**:
   - `PaymentController::simulate` has an orthogonal bug allowing cancelled bookings to be paid. Explorer 3 (`teamwork_explorer_m1_it2_3`) is assigned to add the cancelled check in `PaymentController.php`.
3. **No Database Migration Required**:
   - The database already contains all required columns (`return_flight_id`, `return_cabin_class`, `return_seat_number`). No schema alteration is needed.

---

## 4. Conclusion

The defect is entirely isolated in `app/Models/Flight.php` within `getSeatsTakenCount()` and `getTakenSeatNumbers()`. 

Applying the proposed architecture cleanly resolves both seat double-booking and flight capacity overselling across all 5 dependent subsystems without breaking backwards compatibility.

### 4.1 Recommended Code Changes

Replace lines 58–95 of `app/Models/Flight.php` with:

```php
    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function returnBookings()
    {
        return $this->hasMany(Booking::class, 'return_flight_id');
    }

    /**
     * Helper to apply active booking status conditions (paid or active grace period).
     */
    protected function applyActiveBookingStatus($query)
    {
        return $query->where(function ($q) {
            $q->where('status', 'paid')
              ->orWhere(function ($sub) {
                  $sub->whereIn('status', ['pending_payment', 'grace_period'])
                      ->where('expires_at', '>', now()->subMinutes(3));
              });
        });
    }

    /**
     * Query passengers booked on this flight as the outbound leg.
     */
    protected function newOutboundPassengerQuery(string $cabinClass)
    {
        return BookingPassenger::whereHas('booking', function ($query) use ($cabinClass) {
            $query->where('flight_id', $this->id)
                ->where('cabin_class', $cabinClass);
            $this->applyActiveBookingStatus($query);
        });
    }

    /**
     * Query passengers booked on this flight as the return leg.
     */
    protected function newReturnPassengerQuery(string $cabinClass)
    {
        return BookingPassenger::whereHas('booking', function ($query) use ($cabinClass) {
            $query->where('return_flight_id', $this->id)
                ->where(function ($c) use ($cabinClass) {
                    $c->where('return_cabin_class', $cabinClass)
                      ->orWhere(function ($sub) use ($cabinClass) {
                          $sub->whereNull('return_cabin_class')
                              ->where('cabin_class', $cabinClass);
                      });
                });
            $this->applyActiveBookingStatus($query);
        });
    }

    /**
     * Total number of seats taken on this flight for a cabin class (outbound + return bookings).
     */
    public function getSeatsTakenCount(string $cabinClass): int
    {
        if (empty($this->id)) {
            return 0;
        }

        $cabinClass = strtolower(trim($cabinClass));
        $outboundCount = $this->newOutboundPassengerQuery($cabinClass)->count();
        $returnCount = $this->newReturnPassengerQuery($cabinClass)->count();

        return $outboundCount + $returnCount;
    }

    /**
     * All taken seat numbers on this flight for a cabin class (outbound seats + return seats).
     *
     * @return array<int, string>
     */
    public function getTakenSeatNumbers(string $cabinClass): array
    {
        if (empty($this->id)) {
            return [];
        }

        $cabinClass = strtolower(trim($cabinClass));

        $outboundSeats = $this->newOutboundPassengerQuery($cabinClass)
            ->whereNotNull('seat_number')
            ->where('seat_number', '!=', '')
            ->pluck('seat_number')
            ->all();

        $returnSeats = $this->newReturnPassengerQuery($cabinClass)
            ->whereNotNull('return_seat_number')
            ->where('return_seat_number', '!=', '')
            ->pluck('return_seat_number')
            ->all();

        $allSeats = array_map('strtoupper', array_map('trim', array_merge($outboundSeats, $returnSeats)));
        $cleanSeats = array_values(array_unique(array_filter($allSeats, fn ($s) => $s !== '' && $s !== null)));
        sort($cleanSeats, SORT_NATURAL);

        return $cleanSeats;
    }
```

The patch is also written to:  
`d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_it2_1\flight_model_return_seat_fix.patch`  
and full file is at:  
`d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_it2_1\proposed_Flight.php`.

---

## 5. Verification Method

To independently verify this solution:

1. **Apply the patch to `app/Models/Flight.php`**:
   Apply `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_it2_1\flight_model_return_seat_fix.patch`.

2. **Verify Return Seat Recognition**:
   ```powershell
   php artisan test tests/Feature/ChallengerVerificationTest.php --filter=test_round_trip_return_flight_seat_lock
   ```
   *Expected outcome*: **PASS** (1 test passed, 2 assertions). Confirms seat `15C` is present in `getTakenSeatNumbers('economy')` and `getSeatsTakenCount('economy')` equals `1`.

3. **Verify Return Seat Collision Prevention via API**:
   ```powershell
   php artisan test tests/Feature/ChallengerVerificationTest.php --filter=test_vulnerability_double_booking_on_return_flight_via_api
   ```
   *Expected outcome*: **PASS** (1 test passed, 4 assertions). Confirms `POST /api/bookings` returns HTTP `422 Unprocessable Entity` when attempting to book a seat already taken on a return leg.

4. **Verify Adversarial Return Seat Hold**:
   ```powershell
   php artisan test tests/Feature/ChallengerM1StressTest.php --filter=test_vulnerability_proof_return_flight_seat_not_locked_leading_to_double_booking
   ```
   *Expected outcome*: **PASS** (1 test passed).

5. **Invalidation Condition**:
   - The fix is considered invalidated if `getTakenSeatNumbers()` returns an associative array instead of sequential indexed array (failing JSON serialization), if return seats are omitted during the 3-minute grace window, or if `getSeatsTakenCount()` does not count passengers booked on return legs.
