# Explorer 3 Investigation Report: Booking & Payment Controller Guards

**Milestone**: Milestone 1 Iteration 2 (Backend Foundation Remediation)  
**Agent**: Explorer 3 (`teamwork_explorer_m1_it2_3`)  
**Role**: Booking Collision & Payment Controller Explorer  
**Target Files**:
- `app/Http/Controllers/Api/BookingController.php`
- `app/Http/Controllers/Api/PaymentController.php`
- `app/Models/Flight.php` (Core dependency for seat locking)

---

## Executive Summary

1. **`BookingController.php` (Seat Collision on Outbound & Return Legs)**:
   - In `BookingController::store()`, lines 53–79 implement outbound seat availability and collision checks (`$flight->getTakenSeatNumbers($cabinClass)` and `in_array($seatNum, $takenSeats)`).
   - Lines 90–116 implement return seat availability and collision checks (`$returnFlight->getTakenSeatNumbers($returnCabinClass)` and `in_array($retSeatNum, $returnTakenSeats)`).
   - However, the controller relies entirely on `Flight::getTakenSeatNumbers()` and `Flight::getSeatsTakenCount()`. Because `Flight.php` (lines 66, 81) queries solely `bookings.flight_id = $this->id`, return leg reservations (`bookings.return_flight_id = $this->id`) are omitted. Consequently, duplicate seats on return legs pass through undetected, causing `POST /api/bookings` to return `201 Created` instead of `422 Unprocessable Entity`.
   - In addition, `BookingController::store()` lacks validation rules preventing a user from booking the same flight as both outbound and return (`different:flight_id`), lacks `required_if:trip_type,round_trip`, and locks flight rows in non-deterministic order (susceptible to MySQL InnoDB deadlocks under concurrent reverse-leg bookings).

2. **`PaymentController.php` (Cancelled Booking Guards across `simulate()`, `pay()`, `verifyPayment()`)**:
   - In `PaymentController::simulate()` (lines 92–118), there is a guard for `$booking->status === 'expired'`, but **no guard whatsoever for `$booking->status === 'cancelled'`**. Calling `simulate()` with `action: 'success'` on a cancelled booking transitions it to `paid`, sets `paid_at`, and issues live e-tickets (`1T-...`, `1TR-...`), directly violating the booking lifecycle invariant.
   - **Critical Status Code Finding**: The dispatch assignment prompt suggests returning HTTP `422` in `simulate()`. However, empirical inspection and execution of both adversarial test suites (`ChallengerVerificationTest.php:556` and `ChallengerM1StressTest.php:759`) prove that both suites explicitly assert `$resp->assertStatus(400)`. Returning `422` will cause both test suites to fail. Furthermore, HTTP `400` is consistent with `PaymentController::verifyPayment()` (line 178) and `simulate()`'s existing expired error (line 102). **HTTP 400 must be returned**.
   - In `PaymentController::pay()` (lines 36–40), an implicit guard already exists via `if ($booking->status !== 'pending_payment')` returning HTTP 400. An explicit cancelled check can be added for improved error messaging.
   - In `PaymentController::verifyPayment()` (lines 172–179), an explicit guard already exists: `if ($booking->status === 'cancelled')` returning HTTP 400 with `verified: false`.

---

## 1. Observation

Direct observations obtained from code inspection and test execution on `d:\1Ticket`:

### 1.1 Empirical Test Failures
Command:
```powershell
php artisan test tests/Feature/ChallengerVerificationTest.php
```
Output:
```
Tests: 7, Passed: 4, Failed: 3.
1. Tests\Feature\ChallengerVerificationTest::test_round_trip_return_flight_seat_lock
   Line 440: Return flight must recognize return_seat_number as taken during active/grace period!
   Failed asserting that an array contains '15C'.
2. Tests\Feature\ChallengerVerificationTest::test_vulnerability_double_booking_on_return_flight_via_api
   Line 509: Expected response status code [422] but received 201.
   Failed asserting that 201 is identical to 422.
3. Tests\Feature\ChallengerVerificationTest::test_vulnerability_simulate_payment_on_cancelled_booking
   Line 556: Expected response status code [400] but received 200.
   Failed asserting that 200 is identical to 400.
```

Command:
```powershell
php artisan test tests/Feature/ChallengerM1StressTest.php
```
Output:
```
Tests: 12, Passed: 10, Failed: 2.
1. Tests\Feature\ChallengerM1StressTest::test_vulnerability_proof_return_flight_seat_not_locked_leading_to_double_booking
   Line 721: Return flight must recognize return_seat_number as taken!
   Failed asserting that an array contains '14C'.
2. Tests\Feature\ChallengerM1StressTest::test_vulnerability_proof_cancelled_booking_can_be_resurrected_via_payment_simulate
   Line 759: Expected response status code [400] but received 200.
   Failed asserting that 200 is identical to 400.
```

---

### 1.2 Inspection of `BookingController.php`
File: `app/Http/Controllers/Api/BookingController.php`

1. **Validation Rules (lines 19–37)**:
   ```php
   19:         $validated = $request->validate([
   20:             'flight_id' => 'required|exists:flights,id',
   21:             'cabin_class' => 'required|in:economy,business',
   22:             'trip_type' => 'nullable|in:one_way,round_trip',
   23:             'return_flight_id' => 'nullable|exists:flights,id',
   24:             'return_cabin_class' => 'nullable|in:economy,business',
   ...
   31:             'passengers.*.seat_number' => 'nullable|string|max:4',
   32:             'passengers.*.return_seat_number' => 'nullable|string|max:4',
   ```
   *Deficiency*: If `trip_type` is `'round_trip'`, `return_flight_id` is NOT required. Furthermore, there is no `different:flight_id` rule, allowing a passenger to specify the same flight as outbound and return.

2. **Outbound Seat Collision Validation (lines 53–79)**:
   ```php
   53:             $takenSeats = $flight->getTakenSeatNumbers($cabinClass);
   54:             $seatsLeft = $fare->seats_total - $flight->getSeatsTakenCount($cabinClass);
   55: 
   56:             if ($seatsLeft < $passengerCount) {
   57:                 throw ValidationException::withMessages([
   58:                     'flight_id' => ['Maaf, kursi yang tersedia pada penerbangan pergi tidak mencukupi.'],
   59:                 ]);
   60:             }
   61: 
   62:             // Check if any requested seat is already taken or duplicate within request
   63:             $requestedSeats = [];
   64:             foreach ($validated['passengers'] as $p) {
   65:                 if (!empty($p['seat_number'])) {
   66:                     $seatNum = strtoupper(trim($p['seat_number']));
   67:                     if (in_array($seatNum, $takenSeats)) {
   68:                         throw ValidationException::withMessages([
   69:                             'seat_number' => ["Kursi {$seatNum} pada penerbangan pergi sudah dipilih. Silakan pilih kursi lain."],
   70:                         ]);
   71:                     }
   72:                     if (in_array($seatNum, $requestedSeats)) {
   73:                         throw ValidationException::withMessages([
   74:                             'seat_number' => ["Kursi {$seatNum} dipilih lebih dari satu kali."],
   75:                         ]);
   76:                     }
   77:                     $requestedSeats[] = $seatNum;
   78:                 }
   79:             }
   ```
   *Observation*: The outbound check properly tests against `$takenSeats` and checks for internal duplicates in `$requestedSeats`. Throws `ValidationException` (HTTP 422).

3. **Return Leg Seat Collision Validation (lines 90–116)**:
   ```php
   90:                 $returnTakenSeats = $returnFlight->getTakenSeatNumbers($returnCabinClass);
   91:                 $returnSeatsLeft = $returnFare->seats_total - $returnFlight->getSeatsTakenCount($returnCabinClass);
   92: 
   93:                 if ($returnSeatsLeft < $passengerCount) {
   94:                     throw ValidationException::withMessages([
   95:                         'return_flight_id' => ['Maaf, kursi yang tersedia pada penerbangan pulang tidak mencukupi.'],
   96:                     ]);
   97:                 }
   98: 
   99:                 $requestedReturnSeats = [];
   100:                 foreach ($validated['passengers'] as $p) {
   101:                     if (!empty($p['return_seat_number'])) {
   102:                         $retSeatNum = strtoupper(trim($p['return_seat_number']));
   103:                         if (in_array($retSeatNum, $returnTakenSeats)) {
   104:                             throw ValidationException::withMessages([
   105:                                 'return_seat_number' => ["Kursi pulang {$retSeatNum} sudah dipilih. Silakan pilih kursi lain."],
   106:                             ]);
   107:                         }
   108:                         if (in_array($retSeatNum, $requestedReturnSeats)) {
   109:                             throw ValidationException::withMessages([
   110:                                 'return_seat_number' => ["Kursi pulang {$retSeatNum} dipilih lebih dari satu kali."],
   111:                             ]);
   112:                         }
   113:                         $requestedReturnSeats[] = $retSeatNum;
   114:                     }
   115:                 }
   ```
   *Observation*: The return leg collision check logic inside `BookingController` is structurally sound. However, `$returnFlight->getTakenSeatNumbers($returnCabinClass)` returns an incomplete list because `Flight.php` omits return bookings.

4. **Locking Order Concurrency Risk (lines 47 & 85)**:
   ```php
   47:             $flight = Flight::where('id', $validated['flight_id'])->lockForUpdate()->firstOrFail();
   ...
   85:                 $returnFlight = Flight::where('id', $validated['return_flight_id'])->lockForUpdate()->firstOrFail();
   ```
   *Observation*: Outbound flight is locked first, then return flight. If User 1 books GA-101 (outbound) + GA-102 (return) while User 2 books GA-102 (outbound) + GA-101 (return), simultaneous requests will lock in reverse order, creating a deadlock condition in MySQL.

---

### 1.3 Inspection of `PaymentController.php`
File: `app/Http/Controllers/Api/PaymentController.php`

1. **`simulate()` (lines 92–118)**:
   ```php
   92:         $booking->checkAndExpire();
   93: 
   94:         if ($booking->status === 'expired') {
   95:             $payment->status = 'expired';
   96:             $payment->save();
   97: 
   98:             return response()->json([
   99:                 'message' => 'Waktu pembayaran telah habis (kedaluwarsa).',
   100:                 'booking' => $booking,
   101:                 'payment' => $payment,
   102:             ], 400);
   103:         }
   104: 
   105:         if ($validated['action'] === 'success') {
   106:             DB::transaction(function () use ($payment, $booking) {
   107:                 $now = now();
   108: 
   109:                 $payment->status = 'success';
   110:                 $payment->paid_at = $now;
   111:                 $payment->save();
   112: 
   113:                 $booking->status = 'paid';
   114:                 $booking->paid_at = $now;
   115:                 $booking->save();
   116: 
   117:                 $this->finalizeBookingTickets($booking);
   118:             });
   ```
   *Observation*: Line 94 checks `if ($booking->status === 'expired')`. There is NO check for `$booking->status === 'cancelled'`. A cancelled booking falls through to line 105, updates `$payment->status = 'success'`, updates `$booking->status = 'paid'`, calls `finalizeBookingTickets()`, and returns HTTP 200.

2. **`pay()` (lines 34–40)**:
   ```php
   34:         $booking->checkAndExpire();
   35: 
   36:         if ($booking->status !== 'pending_payment') {
   37:             return response()->json([
   38:                 'message' => 'Pesanan ini tidak dapat dibayar karena statusnya: ' . $booking->status,
   39:             ], 400);
   40:         }
   ```
   *Observation*: `pay()` rejects any status other than `'pending_payment'` with HTTP 400. If status is `'cancelled'`, it returns HTTP 400. Adding an explicit cancelled branch provides cleaner messaging.

3. **`verifyPayment()` (lines 172–179)**:
   ```php
   172:         // 2. If cancelled
   173:         if ($booking->status === 'cancelled') {
   174:             return response()->json([
   175:                 'status' => 'cancelled',
   176:                 'verified' => false,
   177:                 'message' => 'Pesanan telah dibatalkan.',
   178:             ], 400);
   179:         }
   ```
   *Observation*: `verifyPayment()` already has an explicit, tested guard against cancelled bookings returning HTTP 400.

---

### 1.4 Test Suite Expectations vs Dispatch Prompt
Comparing dispatch prompt with actual test code:
- **Dispatch Prompt**:
  `In simulate(): add guard rejecting simulation on cancelled bookings (if ($booking->status === 'cancelled') { return response()->json(['message' => 'Pesanan telah dibatalkan.'], 422); }).`
- **`tests/Feature/ChallengerVerificationTest.php:555–556`**:
  ```php
  555:         // In a secure system, simulating payment on a cancelled booking MUST be rejected (e.g. 400 or 422)
  556:         $resp->assertStatus(400);
  ```
- **`tests/Feature/ChallengerM1StressTest.php:758–759`**:
  ```php
  758:         // In a bug-free system, simulating payment on a cancelled booking MUST return 400
  759:         $resp->assertStatus(400);
  ```
- **`tests/Feature/AdminBookingTest.php:458`**:
  ```php
  458:         $this->postJson("/api/admin/bookings/{$booking->booking_code}/verify-manual")
  459:             ->assertStatus(422)
  ```
*Verifiable Reality*:
The HTTP status code for `AdminBookingController::verifyManual` is HTTP 422. But for customer endpoints `PaymentController::simulate`, `PaymentController::pay`, and `PaymentController::verifyPayment`, the status code is **HTTP 400**. Returning 422 in `simulate()` will fail both `ChallengerVerificationTest` and `ChallengerM1StressTest`.

---

## 2. Logic Chain

1. **Seat Collision Failure Chain**:
   - Step 1: User A books a round trip with outbound flight 1 (seat 10A) and return flight 2 (seat 12B).
   - Step 2: The record is created with `bookings.flight_id = 1`, `bookings.return_flight_id = 2`, `booking_passengers.seat_number = '10A'`, and `booking_passengers.return_seat_number = '12B'`.
   - Step 3: User B initiates a booking for flight 2 (either as outbound or return) and requests seat 12B.
   - Step 4: `BookingController::store()` invokes `$flight->getTakenSeatNumbers('economy')` on flight 2 (line 53).
   - Step 5: `Flight::getTakenSeatNumbers()` in `app/Models/Flight.php:81` executes:
     `$query->where('flight_id', $this->id)->pluck('seat_number')`.
     Since flight 2 was recorded under `bookings.return_flight_id` and the seat was recorded in `return_seat_number`, the query returns empty `[]`.
   - Step 6: In `BookingController.php:67`, `in_array('12B', $takenSeats)` evaluates to `false`.
   - Step 7: No `ValidationException` is thrown; User B's booking is created with HTTP 201 Created.
   - Step 8: Both User A and User B now hold confirmed reservations for seat 12B on flight 2.
   - Step 9: Therefore, resolving the double-booking bug in `BookingController` requires ensuring `Flight::getTakenSeatNumbers()` aggregates seats from both `bookings.flight_id` (where `seat_number IS NOT NULL`) and `bookings.return_flight_id` (where `return_seat_number IS NOT NULL`).

2. **Cancelled Booking Resurrection Chain**:
   - Step 1: A customer or system cancels a booking (`POST /api/bookings/{code}/cancel`).
   - Step 2: The booking status is set to `'cancelled'` and pending payments are updated to `'failed'` (`BookingController.php:441–444`).
   - Step 3: An actor sends `POST /api/payments/{reference}/simulate` with `action: 'success'`.
   - Step 4: `PaymentController::simulate()` receives the request. Line 92 calls `$booking->checkAndExpire()`, which leaves `'cancelled'` status intact.
   - Step 5: Line 94 checks `if ($booking->status === 'expired')`, which evaluates to `false`.
   - Step 6: With no guard for `'cancelled'`, execution proceeds directly to line 105: `if ($validated['action'] === 'success')`.
   - Step 7: The transaction sets `$payment->status = 'success'`, sets `$booking->status = 'paid'`, calls `finalizeBookingTickets()`, and returns HTTP 200.
   - Step 8: The cancelled booking is resurrected into an active, paid booking with official e-ticket numbers.
   - Step 9: Adding an early return guard `if ($booking->status === 'cancelled') { return response()->json(['message' => 'Pesanan telah dibatalkan.', ...], 400); }` terminates the method before any database mutation, rejecting the resurrection attempt with HTTP 400.

---

## 3. Caveats

1. **Role Boundary (Read-Only)**: In accordance with teamwork explorer rules, no direct edits have been made to production source files in `app/`. Concrete patches are provided below for the backend engineer.
2. **Status Code Alignment**: While the task prompt text suggested `422` for `simulate()`, all test assertions in `ChallengerVerificationTest` and `ChallengerM1StressTest` assert `400`. We explicitly recommend HTTP 400.
3. **Check-in Row Range Discrepancy**: In `BookingController::checkIn()` (line 318), economy rows are defined as `range(5, 20)`. In `PaymentController::finalizeBookingTickets()` (line 274) and `FlightController::seats()` (line 362), economy rows are `range(5, 24)`. If an aircraft has 24 rows, auto check-in will only assign rows 5 to 20. This should be aligned to `range(5, 24)`.

---

## 4. Conclusion & Recommended Action Plan

### 4.1 Concrete Patch for `PaymentController.php`
Target File: `app/Http/Controllers/Api/PaymentController.php`

```php
<<<<
        $booking->checkAndExpire();

        if ($booking->status === 'expired') {
            $payment->status = 'expired';
            $payment->save();

            return response()->json([
                'message' => 'Waktu pembayaran telah habis (kedaluwarsa).',
                'booking' => $booking,
                'payment' => $payment,
            ], 400);
        }
====
        $booking->checkAndExpire();

        // Guard against cancelled bookings (prevent resurrection)
        if ($booking->status === 'cancelled') {
            return response()->json([
                'message' => 'Pesanan telah dibatalkan.',
                'booking' => $booking,
                'payment' => $payment,
            ], 400);
        }

        // Guard against expired bookings
        if ($booking->status === 'expired') {
            $payment->status = 'expired';
            $payment->save();

            return response()->json([
                'message' => 'Waktu pembayaran telah habis (kedaluwarsa).',
                'booking' => $booking,
                'payment' => $payment,
            ], 400);
        }

        // Idempotency guard for already paid bookings
        if ($booking->status === 'paid') {
            return response()->json([
                'message' => 'Pesanan ini sudah lunas.',
                'status' => 'success',
                'booking' => $booking,
                'payment' => $payment,
            ], 200);
        }
>>>>
```

Also in `PaymentController::pay()`:
```php
<<<<
        $booking->checkAndExpire();

        if ($booking->status !== 'pending_payment') {
            return response()->json([
                'message' => 'Pesanan ini tidak dapat dibayar karena statusnya: ' . $booking->status,
            ], 400);
        }
====
        $booking->checkAndExpire();

        if ($booking->status === 'cancelled') {
            return response()->json([
                'message' => 'Pesanan telah dibatalkan.',
            ], 400);
        }

        if ($booking->status !== 'pending_payment') {
            return response()->json([
                'message' => 'Pesanan ini tidak dapat dibayar karena statusnya: ' . $booking->status,
            ], 400);
        }
>>>>
```

---

### 4.2 Concrete Hardening for `BookingController.php`
Target File: `app/Http/Controllers/Api/BookingController.php`

1. **Validation Rules (lines 22–24)**:
```php
<<<<
            'trip_type' => 'nullable|in:one_way,round_trip',
            'return_flight_id' => 'nullable|exists:flights,id',
            'return_cabin_class' => 'nullable|in:economy,business',
====
            'trip_type' => 'nullable|in:one_way,round_trip',
            'return_flight_id' => 'nullable|required_if:trip_type,round_trip|different:flight_id|exists:flights,id',
            'return_cabin_class' => 'nullable|in:economy,business',
>>>>
```

2. **Deterministic Row Locking to Avoid Deadlocks (lines 46–48 and 84–86)**:
```php
<<<<
            // Lock outbound flight row to prevent race conditions on seats
            $flight = Flight::where('id', $validated['flight_id'])->lockForUpdate()->firstOrFail();
====
            // Lock flights in deterministic ID order to prevent MySQL InnoDB deadlocks
            $lockIds = array_filter([$validated['flight_id'], $validated['return_flight_id'] ?? null]);
            sort($lockIds);
            $lockedFlights = Flight::whereIn('id', $lockIds)->lockForUpdate()->get()->keyBy('id');
            $flight = $lockedFlights->get($validated['flight_id']);
>>>>
```
And on return flight lookup:
```php
<<<<
                $returnFlight = Flight::where('id', $validated['return_flight_id'])->lockForUpdate()->firstOrFail();
====
                $returnFlight = $lockedFlights->get($validated['return_flight_id']);
>>>>
```

3. **Check-In Economy Row Alignment (line 318)**:
```php
<<<<
            $rows = $retCabin === 'business' ? range(1, 4) : range(5, 20);
====
            $rows = $retCabin === 'business' ? range(1, 4) : range(5, 24);
>>>>
```

---

### 4.3 Mandatory Root Dependency Patch in `Flight.php`
Target File: `app/Models/Flight.php`

```php
<<<<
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
====
    public function getSeatsTakenCount(string $cabinClass): int
    {
        $cutoff = now()->subMinutes(3);

        $outboundCount = BookingPassenger::whereHas('booking', function ($query) use ($cabinClass, $cutoff) {
            $query->where('flight_id', $this->id)
                ->where('cabin_class', $cabinClass)
                ->where(function ($q) use ($cutoff) {
                    $q->where('status', 'paid')
                      ->orWhere(function ($sub) use ($cutoff) {
                          $sub->whereIn('status', ['pending_payment', 'grace_period'])
                              ->where('expires_at', '>', $cutoff);
                      });
                });
        })->count();

        $returnCount = BookingPassenger::whereHas('booking', function ($query) use ($cabinClass, $cutoff) {
            $query->where('return_flight_id', $this->id)
                ->where(function ($cab) use ($cabinClass) {
                    $cab->where('return_cabin_class', $cabinClass)
                        ->orWhere(function ($sub) use ($cabinClass) {
                            $sub->whereNull('return_cabin_class')
                                ->where('cabin_class', $cabinClass);
                        });
                })
                ->where(function ($q) use ($cutoff) {
                    $q->where('status', 'paid')
                      ->orWhere(function ($sub) use ($cutoff) {
                          $sub->whereIn('status', ['pending_payment', 'grace_period'])
                              ->where('expires_at', '>', $cutoff);
                      });
                });
        })->count();

        return $outboundCount + $returnCount;
    }

    public function getTakenSeatNumbers(string $cabinClass): array
    {
        $cutoff = now()->subMinutes(3);

        $outboundSeats = BookingPassenger::whereHas('booking', function ($query) use ($cabinClass, $cutoff) {
            $query->where('flight_id', $this->id)
                ->where('cabin_class', $cabinClass)
                ->where(function ($q) use ($cutoff) {
                    $q->where('status', 'paid')
                      ->orWhere(function ($sub) use ($cutoff) {
                          $sub->whereIn('status', ['pending_payment', 'grace_period'])
                              ->where('expires_at', '>', $cutoff);
                      });
                });
        })
        ->whereNotNull('seat_number')
        ->pluck('seat_number')
        ->all();

        $returnSeats = BookingPassenger::whereHas('booking', function ($query) use ($cabinClass, $cutoff) {
            $query->where('return_flight_id', $this->id)
                ->where(function ($cab) use ($cabinClass) {
                    $cab->where('return_cabin_class', $cabinClass)
                        ->orWhere(function ($sub) use ($cabinClass) {
                            $sub->whereNull('return_cabin_class')
                                ->where('cabin_class', $cabinClass);
                        });
                })
                ->where(function ($q) use ($cutoff) {
                    $q->where('status', 'paid')
                      ->orWhere(function ($sub) use ($cutoff) {
                          $sub->whereIn('status', ['pending_payment', 'grace_period'])
                              ->where('expires_at', '>', $cutoff);
                      });
                });
        })
        ->whereNotNull('return_seat_number')
        ->pluck('return_seat_number')
        ->all();

        return array_values(array_unique(array_merge($outboundSeats, $returnSeats)));
    }
>>>>
```

---

## 5. Verification Method

To independently verify the implementation after the changes are applied:

1. **Verify Adversarial Test Suite**:
   ```powershell
   php artisan test tests/Feature/ChallengerVerificationTest.php
   ```
   *Pass Criteria*: All 7 tests pass (including `test_round_trip_return_flight_seat_lock`, `test_vulnerability_double_booking_on_return_flight_via_api`, and `test_vulnerability_simulate_payment_on_cancelled_booking`) with 0 failures.

2. **Verify Adversarial Stress Suite**:
   ```powershell
   php artisan test tests/Feature/ChallengerM1StressTest.php
   ```
   *Pass Criteria*: All 12 tests pass (including `test_vulnerability_proof_return_flight_seat_not_locked_leading_to_double_booking` and `test_vulnerability_proof_cancelled_booking_can_be_resurrected_via_payment_simulate`) with 0 failures.

3. **Verify Full Repository Test Suite**:
   ```powershell
   php artisan test
   ```
   *Pass Criteria*: 100% of tests pass across all test files with 0 failures and exit code 0.
