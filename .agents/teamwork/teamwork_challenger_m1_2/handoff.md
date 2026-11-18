# Milestone 1 Backend Foundation — Empirical Challenger 2 Handoff Report

**Agent**: Challenger 2 (`teamwork_challenger_m1_2`)  
**Role**: State Transition, Seat Lock & Grace Period Challenger (Empirical Challenger / Critic)  
**Target Milestone**: Milestone 1 (Backend Foundation)  
**Date**: 2026-10-29  
**Verdict**: `REQUEST_CHANGES`  

---

## Challenge Summary

**Overall risk assessment**: **CRITICAL**

While the base migration, PM 20/2019 fare breakdown, and mononym passenger handling for one-way flights are functional, empirical stress-testing revealed two severe vulnerabilities that directly violate core aviation booking integrity and state machine invariants:

1. **[CRITICAL] Return Flight Seat Double-Booking & Overselling**: In `app/Models/Flight.php` (`getTakenSeatNumbers`, `getSeatsTakenCount`) and `app/Http/Controllers/Api/FlightController.php` (`search`), seat tracking queries **only** filter by `bookings.flight_id`. They completely ignore `bookings.return_flight_id` and `booking_passengers.return_seat_number`. Consequently, return seats booked on round trips are completely invisible to subsequent seat checks. An empirical test via `POST /api/bookings` confirmed that two separate customers can book the **exact same seat on the exact same flight**, receiving HTTP 201 Created and conflicting seat assignments. Furthermore, flight capacity is not decremented by return passengers, allowing flights to be oversold.
2. **[HIGH] Resurrection of Cancelled Bookings via Payment Simulation**: In `app/Http/Controllers/Api/PaymentController.php::simulate()`, the method checks `if ($booking->status === 'expired')`, but omits checking `if ($booking->status === 'cancelled')`. When a booking has already been cancelled, executing `POST /api/payments/{ref}/simulate` with `action=success` returns HTTP 200 OK, changes the booking status from `cancelled` to `paid`, sets `paid_at`, and issues valid e-tickets.

---

## 1. Observation

Direct observations, file paths, line numbers, and verbatim tool outputs from empirical execution:

### Observation 1: Flight Model Queries Blind to Return Flight Legs
File: `d:\1Ticket\app\Models\Flight.php`
Lines 63–95:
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
Direct observation:
- In `getSeatsTakenCount()`, line 66 filters solely on `$query->where('flight_id', $this->id)`. Round-trip bookings where this flight is `return_flight_id` are never counted.
- In `getTakenSeatNumbers()`, line 81 filters solely on `flight_id` and line 92 only plucks `seat_number`. It never checks `return_flight_id` or plucks `return_seat_number`.

### Observation 2: Flight Search Query Subquery Omits Return Flights
File: `d:\1Ticket\app\Http\Controllers\Api\FlightController.php`
Lines 72–83:
```php
72:         $takenSeatsSub = DB::table('booking_passengers')
73:             ->join('bookings', 'bookings.id', '=', 'booking_passengers.booking_id')
74:             ->select('bookings.flight_id', DB::raw('COUNT(*) as taken_count'))
75:             ->where('bookings.cabin_class', $cabin)
76:             ->where(function ($query) use ($cutoffUtc) {
77:                 $query->where('bookings.status', 'paid')
78:                       ->orWhere(function ($q) use ($cutoffUtc) {
79:                           $q->whereIn('bookings.status', ['pending_payment', 'grace_period'])
80:                             ->where('bookings.expires_at', '>', $cutoffUtc);
81:                       });
82:             })
83:             ->groupBy('bookings.flight_id');
```
Direct observation:
The subquery for taken seats groups solely by `bookings.flight_id`. Passengers booked on this flight as a return leg (`return_flight_id`) are never aggregated, causing flights with return passenger bookings to show full capacity.

### Observation 3: Empirical Reproduction of Double Booking via API
File: `tests/Feature/ChallengerVerificationTest.php`
Method: `test_vulnerability_double_booking_on_return_flight_via_api`
Execution:
```powershell
php artisan test --filter=test_vulnerability_double_booking_on_return_flight_via_api
```
Verbatim test failure output:
```
Expected response status code [422] but received 201.
Failed asserting that 201 is identical to 422.
```
Response data for User B booking the exact same seat (`12B`) on flight `GA-102` that User A previously booked on their return leg:
```json
{
  "userB_status": 201,
  "userB_body": {
    "message": "Pesanan berhasil dibuat. Kursi Anda ditahan selama 15 menit.",
    "booking": {
      "booking_code": "1TZQEYY",
      "flight_id": 2,
      "passengers": [
        {
          "full_name": "Passenger Two",
          "seat_number": "12B"
        }
      ]
    }
  }
}
```
Direct observation: Both User A and User B received confirmed bookings for seat `12B` on Flight 2.

### Observation 4: Payment Simulation Missing Cancelled Check
File: `d:\1Ticket\app\Http\Controllers\Api\PaymentController.php`
Lines 92–119:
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
Direct observation:
Line 94 checks `if ($booking->status === 'expired')`, but does not check `if ($booking->status === 'cancelled')`.
Compare with `PaymentController::verifyPayment` (lines 172–179) which explicitly guards against cancelled bookings:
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
And compare with `AdminBookingController::verifyManual` (lines 89–93) which also guards:
```php
89:         if ($booking->status === 'cancelled') {
90:             return response()->json([
91:                 'message' => 'Pesanan yang telah dibatalkan tidak dapat diverifikasi secara manual.',
92:             ], 422);
93:         }
```

### Observation 5: Empirical Reproduction of Cancelled Booking Resurrection
File: `tests/Feature/ChallengerVerificationTest.php`
Method: `test_vulnerability_simulate_payment_on_cancelled_booking`
Execution:
```powershell
php artisan test --filter=test_vulnerability_simulate_payment_on_cancelled_booking
```
Verbatim test failure output:
```
Expected response status code [400] but received 200.
Failed asserting that 200 is identical to 400.
```
Direct observation: A booking with `status = 'cancelled'` was resurrected to `status = 'paid'` and issued official e-ticket numbers upon calling `POST /api/payments/{reference}/simulate` with `action=success`.

---

## 2. Logic Chain

1. **State Machine Invariants**:
   - Invariant: A booking in `cancelled` state is terminal and must not accept payments or transition to `paid` without explicit administrative resuscitation.
   - Observation 4 shows `PaymentController::simulate` lacks a guard for `$booking->status === 'cancelled'`.
   - Observation 5 empirically proves calling `simulate` on a cancelled booking transitions it to `paid` with HTTP 200 OK, violating the state machine invariant.

2. **Seat Locking & Referential Integrity for Round-Trip Bookings**:
   - Invariant: A flight seat allocated to an active reservation (whether `pending_payment`, `grace_period`, or `paid`) cannot be allocated to another passenger on the same flight.
   - The database schema supports round trips with `bookings.return_flight_id`, `bookings.return_cabin_class`, and `booking_passengers.return_seat_number`.
   - Observation 1 shows that `Flight::getTakenSeatNumbers()` and `Flight::getSeatsTakenCount()` only query `bookings.flight_id` and pluck `seat_number`.
   - Observation 2 shows that `FlightController::search` only joins and aggregates on `bookings.flight_id`.
   - Observation 3 empirically demonstrates that when User A selects return seat `12B` on flight GA-102, User B can simultaneously select and be assigned seat `12B` on flight GA-102 via `POST /api/bookings`. Both bookings receive seat `12B` on GA-102 without validation errors.
   - Therefore, seat locking is entirely broken for all return flight legs in round-trip bookings.

3. **Grace Period Boundary Logic Assessment**:
   - For outbound flights, `Booking::checkAndExpire()` correctly transitions `pending_payment` -> `grace_period` (15m to 18m) -> `expired` (> 18m).
   - Seat reservation holds during the 3-minute grace window for outbound flights are preserved properly (`test_seat_cannot_be_double_booked_during_grace_period` passed).
   - Single-word mononym duplication (`"Suharto"` -> `"Suharto Suharto"`) and multi-word preservation (`"Suharto bin Kromo"`) are robust and adhere to specifications (`test_mononym_passenger_edge_cases` passed).
   - However, the inability to lock return seats during the grace period (or even when paid) renders round-trip booking integrity defective.

---

## 3. Caveats

- **Scope boundary**: This challenge evaluated backend business logic, model methods, database queries, and API controllers. Frontend UI behavior during grace period countdown was not challenged as frontend implementation belongs to subsequent milestones (M3/M4).
- **Concurrency / Race conditions**: The test confirmed deterministic logical holes in SQL queries (`getTakenSeatNumbers`, `getSeatsTakenCount`, and `search`). Database table locks (`lockForUpdate()`) were implemented in `BookingController::store`, but because the underlying query in `getTakenSeatNumbers` does not check `return_flight_id` or `return_seat_number`, locking the flight row does not prevent the double booking.

---

## 4. Conclusion

**Verdict**: `REQUEST_CHANGES`

Milestone 1 **cannot be approved** until the following required changes are implemented by the backend worker:

1. **Fix `Flight::getTakenSeatNumbers(string $cabinClass)`**:
   The query must include passengers where the flight is either the outbound flight (`bookings.flight_id = $this->id` and `cabin_class = $cabinClass`) OR the return flight (`bookings.return_flight_id = $this->id` and `COALESCE(return_cabin_class, cabin_class) = $cabinClass`). It must pluck both `booking_passengers.seat_number` (for outbound) and `booking_passengers.return_seat_number` (for return).
2. **Fix `Flight::getSeatsTakenCount(string $cabinClass)`**:
   Must count both outbound passengers (`flight_id = $this->id`) and return passengers (`return_flight_id = $this->id`).
3. **Fix `FlightController::search` Subquery**:
   The taken seats subquery must account for both outbound bookings (`bookings.flight_id`) and return bookings (`bookings.return_flight_id`).
4. **Fix `PaymentController::simulate`**:
   Add a guard at the start of `simulate()`:
   ```php
   if ($booking->status === 'cancelled') {
       return response()->json([
           'message' => 'Pesanan telah dibatalkan dan tidak dapat disimulasikan pembayarannya.',
       ], 400);
   }
   ```
   Also ensure idempotency if `$booking->status === 'paid'`.

---

## 5. Verification Method

To independently reproduce and verify the findings:

1. **Run the Empirical Challenge Test Suite**:
   ```powershell
   php artisan test tests/Feature/ChallengerVerificationTest.php
   ```
   *Expected outcome before fix*: 4 tests pass, 3 tests fail with exact assertion messages:
   - `test_round_trip_return_flight_seat_lock`: Failed asserting that an array contains `'15C'`.
   - `test_vulnerability_double_booking_on_return_flight_via_api`: Expected response status code `[422]` but received `201`.
   - `test_vulnerability_simulate_payment_on_cancelled_booking`: Expected response status code `[400]` but received `200`.

2. **Run Individual Vulnerability Provers**:
   ```powershell
   # Proves double booking of return flight seats
   php artisan test --filter=test_vulnerability_double_booking_on_return_flight_via_api

   # Proves resurrection of cancelled booking via payment simulation
   php artisan test --filter=test_vulnerability_simulate_payment_on_cancelled_booking
   ```

3. **Invalidation Conditions (When to Approve)**:
   - `test_vulnerability_double_booking_on_return_flight_via_api` passes (returns HTTP 422 with seat conflict error message).
   - `test_vulnerability_simulate_payment_on_cancelled_booking` passes (returns HTTP 400 rejecting payment on cancelled booking).
   - `test_round_trip_return_flight_seat_lock` passes (seat 15C recognized as taken on return flight).
   - All 44 base tests (`php artisan test`) continue to pass 100%.
