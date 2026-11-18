# Milestone 1 Empirical Challenge Report — Handoff

**Agent**: Challenger 1 (`teamwork_challenger_m1_1`)  
**Role**: Adversarial Verifier & Empirical Stress Tester  
**Target Milestone**: Milestone 1 (Backend Foundation)  
**Date**: 2026-10-29  
**Verdict**: **`REQUEST_CHANGES`**  

---

## 1. Observation

Direct empirical observations and execution outputs obtained from `d:\1Ticket`:

### 1.1 Baseline Test Suite Execution
- **Command**: `php artisan test`
- **Output**:
  ```
  Tests: 44 passed (251 assertions)
  Duration: 12.87s, Exit Code: 0
  ```
- **Finding**: Baseline worker tests passed cleanly without assertions targeting return-flight seat holds or cancelled payment replay.

### 1.2 Adversarial Stress Harness Execution
- **Command**: `php artisan test tests/Feature/ChallengerM1StressTest.php`
- **Result**: `Tests: 12, Passed: 10, Failed: 2, Assertions: 99`
- **Verbatim Failures**:
  1. **Failure 1 (Return flight seat locking failure)**:
     ```
     FAILED Tests\Feature\ChallengerM1StressTest::test_vulnerability_proof_return_flight_seat_not_locked_leading_to_double_booking
     Return flight must recognize return_seat_number as taken!
     Failed asserting that an array contains '14C'.
     Location: D:\1Ticket\tests\Feature\ChallengerM1StressTest.php:721
     ```
  2. **Failure 2 (Cancelled booking resurrection)**:
     ```
     FAILED Tests\Feature\ChallengerM1StressTest::test_vulnerability_proof_cancelled_booking_can_be_resurrected_via_payment_simulate
     Expected response status code [400] but received 200.
     Failed asserting that 200 is identical to 400.
     Location: D:\1Ticket\tests\Feature\ChallengerM1StressTest.php:759
     ```

### 1.3 Direct Codebase Observations
1. **`app/Models/Flight.php` (Lines 63–94)**:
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
   *Observation*: The query restricts solely to `bookings.flight_id = $this->id` and retrieves `booking_passengers.seat_number`. It completely ignores `bookings.return_flight_id = $this->id` and `booking_passengers.return_seat_number`.

2. **`app/Http/Controllers/Api/FlightController.php` (Lines 72–83)**:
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
   *Observation*: The flight availability search query only aggregates seats against `bookings.flight_id`, causing flights operating as return legs to show phantom available seats.

3. **`app/Http/Controllers/Api/PaymentController.php` (Lines 92–118)**:
   ```php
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

   if ($validated['action'] === 'success') {
       DB::transaction(function () use ($payment, $booking) {
           $now = now();

           $payment->status = 'success';
           $payment->paid_at = $now;
           $payment->save();

           $booking->status = 'paid';
           $booking->paid_at = $now;
           $booking->save();

           $this->finalizeBookingTickets($booking);
       });
   ```
   *Observation*: `PaymentController::simulate` only checks `status === 'expired'`, completely omitting `status === 'cancelled'`. A cancelled booking receives status 200 and transitions to `'paid'`, re-issuing active e-tickets.

---

## 2. Logic Chain

1. **Vulnerability 1: Return Flight Seat Isolation Failure (Double Booking)**:
   - *Premise*: When a customer books a round trip, they select an outbound flight (`flight_id`) with seat `seat_number`, and a return flight (`return_flight_id`) with seat `return_seat_number`.
   - *Trace*: In `Flight::getTakenSeatNumbers()`, the Eloquent query specifies `where('flight_id', $this->id)` and `pluck('seat_number')`.
   - *Impact*: For the flight that serves as the return flight, `getTakenSeatNumbers()` does not evaluate `return_flight_id` or `return_seat_number`. Consequently, `returnFlight->getTakenSeatNumbers()` yields `[]` (empty) despite reserved passengers.
   - *Exploit*: When User B attempts to book that return flight (either as a one-way flight or as an outbound flight) and requests the exact same seat (`14C` or `12B`), the validation query checks `$takenSeats = $flight->getTakenSeatNumbers($cabinClass)`. Since the returned array is empty, validation passes and User B's booking is created with HTTP 201 Created. Both User A and User B now hold identical seat allocations on the same physical flight.

2. **Vulnerability 2: Payment Simulation Resurrects Cancelled Orders**:
   - *Premise*: When a user or system cancels a booking, `Booking::status` is set to `'cancelled'` and pending payments are marked `'failed'`.
   - *Trace*: If a client sends `POST /api/payments/{reference}/simulate` with `action: 'success'`, `PaymentController::simulate` inspects `$booking->status`. While it rejects `'expired'` with HTTP 400, it lacks any condition for `'cancelled'`.
   - *Impact*: The controller proceeds straight into the database transaction, updating `$booking->status = 'paid'` and calling `$this->finalizeBookingTickets($booking)`.
   - *Exploit*: Any cancelled reservation can be resurrected into an officially paid booking with valid generated airline ticket numbers (`1T-...`), bypassing the cancellation lifecycle.

3. **Confirmed Robust Areas (Passed Adversarial Stress Tests)**:
   - Malformed/tampered Sanctum tokens are rejected with 401 Unauthorized across admin and customer endpoints.
   - Self-registration with injected `role: 'admin'` is rejected; database firmly sets `role = 'customer'`.
   - Cross-customer authorization blocks User B from viewing or verifying User A's booking (HTTP 403).
   - PM 20/2019 extreme value arithmetic (1.11 Billion IDR luxury booking, 5 passengers round trip) computes exact base, PJP2U, IWJR, PPN 11%, service fee, and seat surcharges without integer overflow.
   - PM 20/2019 Rp 0 promo flights maintain mandatory PJP2U (Rp 100.000), IWJR (Rp 5.000), and service fee (Rp 25.000).
   - Massive voucher discounts are strictly capped at base fare; grand total never becomes negative.
   - Passenger array limits (min:1, max:5) are strictly enforced.
   - Admin manual payment verification (`POST /api/admin/bookings/{kode}/verify-manual`) is 100% idempotent across multiple immediate repetitions (seats and ticket numbers remain static).

---

## 3. Caveats

- **Scope Boundary**: Challenger did NOT modify production implementation files in `app/` per strict role constraints ("Review-only — do NOT modify implementation code").
- **Test File Addition**: Added `tests/Feature/ChallengerM1StressTest.php` to provide concrete, reproducible assertions for both verified features and identified vulnerabilities.
- **Backend Worker Remediation**: The identified fixes require minor additive logic in `app/Models/Flight.php`, `app/Http/Controllers/Api/FlightController.php`, and `app/Http/Controllers/Api/PaymentController.php`.

---

## 4. Conclusion

**Verdict**: **`REQUEST_CHANGES`**

While the administrative authorization, PM 20/2019 arithmetic, and idempotency models are solidly constructed, Milestone 1 cannot be approved in its current state due to two high-severity defects:
1. **Critical Flaw**: Return flight seats for round-trip reservations are not included in seat-lock calculations (`Flight::getTakenSeatNumbers()` and `Flight::getSeatsTakenCount()`), allowing double-booking of return seats.
2. **Security/State Flaw**: `PaymentController::simulate()` lacks a guard against `'cancelled'` bookings, allowing cancelled reservations to be revived into paid tickets.

### Required Changes for Backend Worker:
1. Update `Flight::getSeatsTakenCount(string $cabinClass)` in `app/Models/Flight.php`:
   - Include bookings where `flight_id = $this->id` (with `cabin_class = $cabinClass`) OR `return_flight_id = $this->id` (with `COALESCE(return_cabin_class, cabin_class) = $cabinClass`).
2. Update `Flight::getTakenSeatNumbers(string $cabinClass)` in `app/Models/Flight.php`:
   - Union taken seats from outbound (`where booking.flight_id = $this->id`, pluck `seat_number`) AND return legs (`where booking.return_flight_id = $this->id`, pluck `return_seat_number`).
3. Update `FlightController::search` in `app/Http/Controllers/Api/FlightController.php`:
   - Incorporate return flight seat bookings into `$takenSeatsSub`.
4. Update `PaymentController::simulate` in `app/Http/Controllers/Api/PaymentController.php`:
   - Add check:
     ```php
     if ($booking->status === 'cancelled') {
         return response()->json([
             'message' => 'Pesanan yang telah dibatalkan tidak dapat dibayar.',
             'booking' => $booking,
         ], 400);
     }
     ```

---

## 5. Verification Method

To independently verify and reproduce these findings:

1. **Run Full Adversarial Harness**:
   ```bash
   php artisan test tests/Feature/ChallengerM1StressTest.php
   ```
   *Expected outcome*: 10 tests pass, 2 vulnerability tests fail:
   - `test_vulnerability_proof_return_flight_seat_not_locked_leading_to_double_booking`
   - `test_vulnerability_proof_cancelled_booking_can_be_resurrected_via_payment_simulate`

2. **Run Challenger Verification Harness**:
   ```bash
   php artisan test tests/Feature/ChallengerVerificationTest.php --filter=test_round_trip_return_flight_seat_lock
   php artisan test tests/Feature/ChallengerVerificationTest.php --filter=test_vulnerability_simulate_payment_on_cancelled_booking
   ```
   *Expected outcome*: Both tests fail with assertion mismatches directly reproducing the flaws.

3. **Invalidation Condition**:
   - The `REQUEST_CHANGES` verdict will be resolved and converted to `APPROVE` once the backend worker applies the four remediation steps above and all tests in `ChallengerM1StressTest.php` pass with 0 failures.
