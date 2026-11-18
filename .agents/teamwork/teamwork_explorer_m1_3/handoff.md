# Handoff Report: Explorer 3 — Customer API & PM 20/2019 Fare Breakdown

**Role**: Customer API & Fare Regulation Explorer  
**Milestone**: M1 (Backend Foundation)  
**Date**: 2026-10-29  

---

## 1. Observation

### 1.1 Existing FlightController (`app/Http/Controllers/Api/FlightController.php`)
- **Lines 84–105**:
  Flight query performs search on origin and destination airport IDs, departure date range, and joins `flight_fares`.
  Currently selects:
  ```php
  'flights.*',
  'flight_fares.price as fare_price',
  'flight_fares.seats_total as fare_seats_total',
  DB::raw('(flight_fares.seats_total - COALESCE(taken.taken_count, 0)) as seats_left'),
  DB::raw('TIMESTAMPDIFF(MINUTE, flights.departure_at, flights.arrival_at) as duration_minutes')
  ```
- **Lines 142–175**:
  Formatted flight output currently only returns basic properties (`id`, `flight_number`, `airline`, `origin`, `destination`, `departure_at`, `arrival_at`, `duration_minutes`, `price`, `seats_total`, `seats_left`, `time_slot`).
  Missing: `aircraft_type`, `is_wide_body`, `transit_airport_id`, `transit_duration_minutes`, and structured `transit` info.
- **Lines 183–206**:
  Contains a ±3 days date strip query, running 7 separate queries in a loop.
- **Missing Endpoint**:
  There is currently no calendar endpoint `GET /api/fares/calendar` for 30-day lowest fares.
- **Lines 219–248 (`seats` method)**:
  Does not return aircraft type, widebody boolean, or seat fee breakdown (`seat_fee_standard`, `seat_fee_premium`, exit rows).

### 1.2 Existing BookingController (`app/Http/Controllers/Api/BookingController.php`)
- **Lines 19–34**:
  Validation currently enforces:
  ```php
  'passengers.*.id_number' => 'required|string|max:20',
  ```
  This causes validation errors when NIK is not provided. It also completely lacks validation for `is_mononym`, `birth_date`, and `seat_fee`.
- **Lines 122–125 & 172**:
  Pricing formula is outdated and non-compliant with PM 20/2019:
  ```php
  $unitPrice = $fare->price;
  $adminFee = 5000;
  $subtotal = ($unitPrice * $passengerCount) + (($returnUnitPrice ?? 0) * $passengerCount);
  ...
  $totalAmount = max(0, $subtotal + $adminFee + $addonsTotal - $discountAmount);
  ```
  There is no snapshot of PM 20/2019 components (`base_fare`, `pjp2u`, `iwjr`, `ppn_11`, `service_fee`, `seat_fees`, `grand_total`).
- **Lines 200–208**:
  Passenger creation does not store `is_mononym`, `seat_fee`, `birth_date`, or handle name duplication for mononym passengers.
- **Missing Endpoint**:
  There is no `GET /api/orders/{kode}/price-breakdown` or `GET /api/bookings/{kode}/price-breakdown`.

### 1.3 Existing PaymentController (`app/Http/Controllers/Api/PaymentController.php`)
- **Lines 34–40**:
  `pay()` invokes `$booking->checkAndExpire()`. If status is not `'pending_payment'`, it rejects with HTTP 400.
- **Lines 76–219**:
  `simulate()` handles `'success'` and `'failed'` simulation actions. When successful, it auto-assigns seats (lines 118–146) and generates ticket numbers (lines 148–154) in a transaction.
- **Missing Grace Period Verification**:
  There is no `verifyPayment()` method and no route for `POST /api/orders/{kode}/verify-payment` or `POST /api/bookings/{kode}/verify-payment`.

### 1.4 Existing Models (`Booking.php` & `Flight.php`)
- **`app/Models/Booking.php` Lines 79–91**:
  ```php
  public function checkAndExpire(): bool
  {
      if ($this->status === 'pending_payment' && $this->expires_at && $this->expires_at->isPast()) {
          $this->status = 'expired';
          $this->save();
          $this->payments()->where('status', 'pending')->update(['status' => 'expired']);
          return true;
      }
      return false;
  }
  ```
  Immediately marks the booking as `'expired'` the second `expires_at` is past, with zero grace period.
- **`app/Models/Flight.php` Lines 51–82**:
  Queries for taken seats filter by:
  ```php
  $sub->where('status', 'pending_payment')->where('expires_at', '>', now());
  ```
  Does not account for bookings in `'grace_period'` status or within the 3-minute grace window.

---

## 2. Logic Chain

1. **Regulatory Mandate (PM 20/2019)**:
   - According to `PROJECT.md` §51 and `design-v2.md` §7.1, airline ticketing in Indonesia requires transparent breakdown:
     - `base_fare`: Airline basic airfare.
     - `pjp2u`: Passenger Service Charge (Pajak Bandara) = Rp 100.000 per passenger per flight leg.
     - `iwjr`: Asuransi Wajib Jasa Raharja = Rp 5.000 per passenger per flight leg.
     - `ppn_11`: 11% Value Added Tax on Base Fare = `round(base_fare * 0.11)`.
     - `service_fee`: Flat platform processing fee = Rp 25.000 per booking.
     - `seat_fees`: Additional fees for selected seats (standard Rp 0, premium/exit row Rp 35.000).
     - `addons_total`: Baggage, meals, extra insurance.
     - `discount_total`: Voucher discount.
     - `grand_total`: Sum of all items minus discount.
   - Example from `PROJECT.md`: 1 passenger, 1 way, `fare = 1.000.000`:
     - `base_fare`: 1.000.000
     - `pjp2u`: 100.000
     - `iwjr`: 5.000
     - `ppn_11`: 110.000
     - `service_fee`: 25.000
     - `grand_total`: 1.240.000. Exactly matches!
   - This breakdown snapshot must be stored in `bookings.fare_breakdown` JSON column so audits, invoices, and future displays never drift if rates change later.

2. **Relaxed Passenger Input (Frictionless UX)**:
   - In `design-v2.md` §7.2, NIK input must be optional at booking stage (`id_number` nullable).
   - Mononym passenger support requires `is_mononym` boolean.
   - When `is_mononym` is true and the passenger's name has only 1 word (no whitespace), airline ticketing standards require doubling the name (e.g. `"Budi"` becomes `"Budi Budi"`).

3. **Grace Period (3-Minute Window)**:
   - When a booking reaches `expires_at` (15 minutes), the order must transition to `'grace_period'` instead of immediately cancelling.
   - During the 3-minute grace period (`now() < expires_at + 3 minutes`), the seats must remain held.
   - Calling `POST /api/orders/{kode}/verify-payment` checks gateway/payment status:
     - If verified (or simulation triggered), payment is marked `success`, booking marked `paid`, and e-tickets issued.
     - If still in grace period, returns `in_grace_period: true` and remaining seconds.
     - If past the 3-minute grace window, order is expired and seats are released.

4. **30-Day Fare Calendar**:
   - `GET /api/fares/calendar?from=CGK&to=DPS&month=2026-11` queries all flights between the origin and destination airport for the specified month.
   - Grouping in PHP by the origin airport's local timezone ensures accurate day assignment without relying on MySQL `time_zone_name` tables.
   - Returns an array for all days of the month with `date`, `day`, `day_name`, `lowest_price`, and availability status.

---

## 3. Implementation Recommendations for Worker

### 3.1 `app/Http/Controllers/Api/FlightController.php`

#### A. Update `search()`:
1. Eager load `transitAirport`:
   ```php
   $query = Flight::query()
       ->with(['airline', 'originAirport', 'destinationAirport', 'transitAirport'])
   ```
2. Update seat lock subquery to include `'grace_period'` and 3-minute buffer:
   ```php
   $cutoffUtc = Carbon::now('UTC')->subMinutes(3)->toDateTimeString();
   ...
   ->where(function ($query) use ($nowUtc, $cutoffUtc) {
       $query->where('bookings.status', 'paid')
             ->orWhere(function ($q) use ($cutoffUtc) {
                 $q->whereIn('bookings.status', ['pending_payment', 'grace_period'])
                   ->where('bookings.expires_at', '>', $cutoffUtc);
             });
   })
   ```
3. Add flight attributes in response mapping:
   ```php
   'aircraft_type' => $f->aircraft_type ?? 'Boeing 737-800',
   'is_wide_body' => (bool) ($f->is_wide_body ?? false),
   'transit_airport_id' => $f->transit_airport_id,
   'transit_duration_minutes' => $f->transit_duration_minutes ? (int) $f->transit_duration_minutes : null,
   'transit_airport' => $f->transitAirport ? [
       'id' => $f->transitAirport->id,
       'iata_code' => $f->transitAirport->iata_code,
       'name' => $f->transitAirport->name,
       'city' => $f->transitAirport->city,
   ] : null,
   'is_transit' => !empty($f->transit_airport_id),
   'transit_info' => $f->transitAirport ? [
       'airport' => [
           'id' => $f->transitAirport->id,
           'iata_code' => $f->transitAirport->iata_code,
           'name' => $f->transitAirport->name,
           'city' => $f->transitAirport->city,
       ],
       'duration_minutes' => (int) $f->transit_duration_minutes,
       'formatted' => 'Transit ' . floor($f->transit_duration_minutes / 60) . 'j ' . ($f->transit_duration_minutes % 60) . 'm di ' . $f->transitAirport->city . ' (' . $f->transitAirport->iata_code . ')',
   ] : null,
   'status' => $f->status ?? 'scheduled',
   'price' => (int) $f->fare_price,
   'fare_breakdown_preview' => [
       'base_fare' => (int) $f->fare_price,
       'pjp2u' => 100000,
       'iwjr' => 5000,
       'ppn_11' => (int) round($f->fare_price * 0.11),
       'service_fee' => 25000,
       'total_per_pax' => (int) ($f->fare_price + 100000 + 5000 + round($f->fare_price * 0.11)),
   ],
   ```

#### B. Implement `calendar()`:
```php
public function calendar(Request $request)
{
    $validated = $request->validate([
        'from' => 'nullable|string|size:3',
        'origin' => 'nullable|string|size:3',
        'to' => 'nullable|string|size:3',
        'destination' => 'nullable|string|size:3',
        'month' => 'nullable|date_format:Y-m',
        'cabin' => 'nullable|string|in:economy,business',
    ]);

    $fromCode = strtoupper($validated['from'] ?? $validated['origin'] ?? '');
    $toCode = strtoupper($validated['to'] ?? $validated['destination'] ?? '');
    $monthStr = $validated['month'] ?? Carbon::now()->format('Y-m');
    $cabin = $validated['cabin'] ?? 'economy';

    if (empty($fromCode) || empty($toCode)) {
        return response()->json([
            'message' => 'Parameter from (origin) dan to (destination) wajib diisi.',
        ], 422);
    }

    $originAirport = Airport::where('iata_code', $fromCode)->first();
    if (!$originAirport && $fromCode === 'YIA') $originAirport = Airport::where('iata_code', 'JOG')->first();
    elseif (!$originAirport && $fromCode === 'JOG') $originAirport = Airport::where('iata_code', 'YIA')->first();

    $destAirport = Airport::where('iata_code', $toCode)->first();
    if (!$destAirport && $toCode === 'YIA') $destAirport = Airport::where('iata_code', 'JOG')->first();
    elseif (!$destAirport && $toCode === 'JOG') $destAirport = Airport::where('iata_code', 'YIA')->first();

    if (!$originAirport || !$destAirport) {
        return response()->json([
            'message' => 'Bandara asal atau tujuan tidak ditemukan.',
            'fares' => [],
        ], 404);
    }

    $originTz = $originAirport->timezone ?: 'Asia/Jakarta';
    $startOfMonth = Carbon::createFromFormat('Y-m-d', "{$monthStr}-01", $originTz)->startOfMonth();
    $endOfMonth = $startOfMonth->copy()->endOfMonth();

    $utcStart = $startOfMonth->copy()->setTimezone('UTC');
    $utcEnd = $endOfMonth->copy()->setTimezone('UTC');

    $flights = DB::table('flights')
        ->join('flight_fares', function ($join) use ($cabin) {
            $join->on('flight_fares.flight_id', '=', 'flights.id')
                 ->where('flight_fares.cabin_class', '=', $cabin);
        })
        ->where('flights.origin_airport_id', $originAirport->id)
        ->where('flights.destination_airport_id', $destAirport->id)
        ->whereBetween('flights.departure_at', [$utcStart, $utcEnd])
        ->select('flights.id', 'flights.departure_at', 'flight_fares.price')
        ->get();

    $faresByDate = [];
    foreach ($flights as $f) {
        $localDate = Carbon::parse($f->departure_at)->setTimezone($originTz)->format('Y-m-d');
        if (!isset($faresByDate[$localDate])) {
            $faresByDate[$localDate] = [];
        }
        $faresByDate[$localDate][] = (int) $f->price;
    }

    $daysInMonth = $startOfMonth->daysInMonth;
    $calendarData = [];

    for ($d = 1; $d <= $daysInMonth; $d++) {
        $currentDate = $startOfMonth->copy()->day($d);
        $dateKey = $currentDate->format('Y-m-d');
        $dayPrices = $faresByDate[$dateKey] ?? [];
        $lowestPrice = !empty($dayPrices) ? min($dayPrices) : null;

        $calendarData[] = [
            'date' => $dateKey,
            'day' => $d,
            'day_name' => $currentDate->locale('id')->isoFormat('dddd'),
            'formatted' => $currentDate->locale('id')->isoFormat('D MMM'),
            'lowest_price' => $lowestPrice,
            'min_price' => $lowestPrice,
            'has_flights' => !empty($dayPrices),
            'flight_count' => count($dayPrices),
        ];
    }

    return response()->json([
        'from' => $originAirport->iata_code,
        'to' => $destAirport->iata_code,
        'origin' => $originAirport,
        'destination' => $destAirport,
        'month' => $monthStr,
        'cabin' => $cabin,
        'fares' => $calendarData,
        'days' => $calendarData,
    ]);
}
```

#### C. Update `seats()`:
Include aircraft information and seat fees:
```php
return response()->json([
    'flight' => $flight,
    'cabin' => $cabin,
    'aircraft_type' => $flight->aircraft_type ?? 'Boeing 737-800',
    'is_wide_body' => (bool) ($flight->is_wide_body ?? false),
    'seat_fees' => [
        'standard' => (int) ($fare->seat_fee_standard ?? 0),
        'premium' => (int) ($fare->seat_fee_premium ?? 35000),
    ],
    'exit_rows' => [12, 14],
    'premium_rows' => [1, 12, 14],
    'rows' => $rows,
    'cols' => $cols,
    'pattern' => $pattern,
    'taken_seats' => $takenSeats,
    'seats_total' => $fare->seats_total,
    'seats_left' => max(0, $fare->seats_total - count($takenSeats)),
    'price' => $fare->price,
]);
```

---

### 3.2 `app/Http/Controllers/Api/BookingController.php`

#### A. Update Validation in `store()`:
```php
$validated = $request->validate([
    'flight_id' => 'required|exists:flights,id',
    'cabin_class' => 'required|in:economy,business',
    'trip_type' => 'nullable|in:one_way,round_trip',
    'return_flight_id' => 'nullable|exists:flights,id',
    'return_cabin_class' => 'nullable|in:economy,business',
    'passengers' => 'required|array|min:1|max:5',
    'passengers.*.title' => 'required|string|in:Tn,Ny,Nn',
    'passengers.*.full_name' => 'required|string|max:100',
    'passengers.*.id_number' => 'nullable|string|max:20',
    'passengers.*.is_mononym' => 'nullable|boolean',
    'passengers.*.birth_date' => 'nullable|date',
    'passengers.*.seat_number' => 'nullable|string|max:4',
    'passengers.*.return_seat_number' => 'nullable|string|max:4',
    'passengers.*.seat_fee' => 'nullable|integer|min:0',
    'contact_name' => 'required|string|max:100',
    'contact_email' => 'required|email|max:150',
    'contact_phone' => 'required|string|max:20',
]);
```

#### B. PM 20/2019 Fare Calculation & Seat Fee Calculation:
```php
$unitPrice = $fare->price;
$flightLegs = ($tripType === 'round_trip' && !empty($returnFlight)) ? 2 : 1;

// 1. Base fare calculation
$outboundBase = (int) $unitPrice * $passengerCount;
$returnBase = ($returnUnitPrice ?? 0) * $passengerCount;
$baseFare = $outboundBase + $returnBase;

// 2. Regulatory mandatory fees (PM 20/2019)
$pjp2u = 100000 * $passengerCount * $flightLegs;
$iwjr = 5000 * $passengerCount * $flightLegs;
$ppn11 = (int) round($baseFare * 0.11);
$serviceFee = 25000;

// 3. Seat selection fees calculation
$seatFees = 0;
$premiumRows = [1, 12, 14];

foreach ($validated['passengers'] as &$p) {
    $pFee = 0;
    if (isset($p['seat_fee'])) {
        $pFee += (int) $p['seat_fee'];
    } else {
        if (!empty($p['seat_number'])) {
            preg_match('/^(\d+)/', $p['seat_number'], $matches);
            $row = isset($matches[1]) ? (int) $matches[1] : 0;
            if (in_array($row, $premiumRows)) {
                $pFee += 35000;
            }
        }
        if (!empty($p['return_seat_number'])) {
            preg_match('/^(\d+)/', $p['return_seat_number'], $matches);
            $retRow = isset($matches[1]) ? (int) $matches[1] : 0;
            if (in_array($retRow, $premiumRows)) {
                $pFee += 35000;
            }
        }
    }
    $p['_computed_seat_fee'] = $pFee;
    $seatFees += $pFee;
}
unset($p);

// 4. Voucher discount & Add-ons (retained existing logic)
$discountTotal = $discountAmount;

// 5. Grand Total
$grandTotal = max(0, $baseFare + $pjp2u + $iwjr + $ppn11 + $serviceFee + $seatFees + $addonsTotal - $discountTotal);

// 6. PM 20/2019 Snapshot Object
$fareBreakdown = [
    'base_fare' => $baseFare,
    'pjp2u' => $pjp2u,
    'iwjr' => $iwjr,
    'ppn_11' => $ppn11,
    'service_fee' => $serviceFee,
    'seat_fees' => $seatFees,
    'addons_total' => $addonsTotal,
    'discount_total' => $discountTotal,
    'grand_total' => $grandTotal,
    'final_total' => $grandTotal,
];
```

#### C. Create Booking & Passengers:
```php
$booking = Booking::create([
    'booking_code' => $bookingCode,
    'user_id' => $user->id,
    'flight_id' => $flight->id,
    'cabin_class' => $cabinClass,
    'trip_type' => $tripType,
    'return_flight_id' => $returnFlight ? $returnFlight->id : null,
    'return_unit_price' => $returnUnitPrice,
    'return_cabin_class' => $returnFlight ? $returnCabinClass : null,
    'passenger_count' => $passengerCount,
    'unit_price' => $unitPrice,
    'admin_fee' => $serviceFee,
    'total_amount' => $grandTotal,
    'fare_breakdown' => $fareBreakdown,
    'voucher_code' => $voucherCode,
    'discount_amount' => $discountAmount,
    'addons_total' => $addonsTotal,
    'addons_data' => $addonsData,
    'contact_name' => $validated['contact_name'],
    'contact_email' => $validated['contact_email'],
    'contact_phone' => $validated['contact_phone'],
    'status' => 'pending_payment',
    'expires_at' => $expiresAt,
]);

foreach ($validated['passengers'] as $p) {
    $isMononym = !empty($p['is_mononym']);
    $rawName = trim($p['full_name']);

    // Standard airline GDS ticketing requires at least two words; double single names:
    if ($isMononym && !str_contains($rawName, ' ')) {
        $fullName = "{$rawName} {$rawName}";
    } else {
        $fullName = $rawName;
    }

    BookingPassenger::create([
        'booking_id' => $booking->id,
        'title' => $p['title'],
        'full_name' => $fullName,
        'id_number' => !empty($p['id_number']) ? trim($p['id_number']) : null,
        'is_mononym' => $isMononym,
        'birth_date' => $p['birth_date'] ?? null,
        'seat_fee' => $p['_computed_seat_fee'] ?? 0,
        'seat_number' => !empty($p['seat_number']) ? strtoupper(trim($p['seat_number'])) : null,
        'return_seat_number' => !empty($p['return_seat_number']) ? strtoupper(trim($p['return_seat_number'])) : null,
    ]);
}
```

#### D. Implement `priceBreakdown()`:
```php
public function priceBreakdown(Request $request, $code)
{
    $booking = Booking::where('booking_code', $code)->firstOrFail();

    if ($request->user() && $booking->user_id !== $request->user()->id && $request->user()->role !== 'admin') {
        return response()->json(['message' => 'Akses ditolak.'], 403);
    }

    $breakdown = $booking->fare_breakdown ?: [
        'base_fare' => (int) $booking->unit_price * $booking->passenger_count,
        'pjp2u' => 100000 * $booking->passenger_count,
        'iwjr' => 5000 * $booking->passenger_count,
        'ppn_11' => (int) round(($booking->unit_price * $booking->passenger_count) * 0.11),
        'service_fee' => $booking->admin_fee ?: 25000,
        'seat_fees' => 0,
        'addons_total' => (int) $booking->addons_total,
        'discount_total' => (int) $booking->discount_amount,
        'grand_total' => (int) $booking->total_amount,
        'final_total' => (int) $booking->total_amount,
    ];

    return response()->json([
        'booking_code' => $booking->booking_code,
        'breakdown' => $breakdown,
        ...$breakdown,
    ]);
}
```

---

### 3.3 `app/Http/Controllers/Api/PaymentController.php`

#### A. Implement `verifyPayment()`:
```php
public function verifyPayment(Request $request, $code)
{
    $booking = Booking::where('booking_code', $code)
        ->with(['passengers', 'flight.airline', 'flight.originAirport', 'flight.destinationAirport', 'payments.paymentMethod'])
        ->firstOrFail();

    if ($request->user() && $booking->user_id !== $request->user()->id && $request->user()->role !== 'admin') {
        return response()->json(['message' => 'Akses ditolak.'], 403);
    }

    $booking->checkAndExpire();

    // 1. If already paid
    if ($booking->status === 'paid') {
        return response()->json([
            'status' => 'paid',
            'verified' => true,
            'message' => 'Pembayaran terkonfirmasi. Pesanan sudah lunas.',
            'booking' => $booking,
        ]);
    }

    // 2. If cancelled
    if ($booking->status === 'cancelled') {
        return response()->json([
            'status' => 'cancelled',
            'verified' => false,
            'message' => 'Pesanan telah dibatalkan.',
        ], 400);
    }

    // 3. If expired
    if ($booking->status === 'expired') {
        return response()->json([
            'status' => 'expired',
            'verified' => false,
            'message' => 'Waktu reservasi dan masa tenggang telah berakhir (kedaluwarsa).',
        ], 400);
    }

    // 4. In pending_payment or grace_period:
    $graceEnd = $booking->expires_at ? $booking->expires_at->copy()->addMinutes(3) : now();

    if (now()->greaterThanOrEqualTo($graceEnd)) {
        $booking->status = 'expired';
        $booking->save();
        $booking->payments()->where('status', 'pending')->update(['status' => 'expired']);

        return response()->json([
            'status' => 'expired',
            'verified' => false,
            'message' => 'Masa tenggang 3 menit telah berakhir. Pesanan kedaluwarsa.',
        ], 400);
    }

    $payment = $booking->payments()->where('status', 'pending')->latest()->first()
        ?: $booking->payments()->latest()->first();

    // Verification check (simulate/force/demo or payment already marked success)
    $shouldVerify = $request->boolean('simulate') 
        || $request->boolean('force') 
        || $request->input('action') === 'success'
        || ($payment && $payment->status === 'success');

    if ($shouldVerify) {
        DB::transaction(function () use ($booking, $payment) {
            $now = now();
            if ($payment) {
                $payment->status = 'success';
                $payment->paid_at = $now;
                $payment->save();
            }

            $booking->status = 'paid';
            $booking->paid_at = $now;
            $booking->save();

            $this->finalizeBookingTickets($booking);
        });

        $booking->load([
            'flight.airline',
            'flight.originAirport',
            'flight.destinationAirport',
            'returnFlight.airline',
            'returnFlight.originAirport',
            'returnFlight.destinationAirport',
            'passengers',
            'payments.paymentMethod',
        ]);

        return response()->json([
            'status' => 'paid',
            'verified' => true,
            'message' => 'Pembayaran berhasil diverifikasi. E-ticket telah diterbitkan.',
            'booking' => $booking,
        ]);
    }

    // Polling response during grace period
    $remainingSeconds = max(0, now()->diffInSeconds($graceEnd, false));

    return response()->json([
        'status' => $booking->status, // 'grace_period' or 'pending_payment'
        'verified' => false,
        'in_grace_period' => true,
        'remaining_seconds' => $remainingSeconds,
        'grace_expires_at' => $graceEnd->toIso8601String(),
        'message' => 'Sedang memeriksa konfirmasi transfer bank terakhir Anda...',
        'booking' => $booking,
    ]);
}
```

#### B. Shared `finalizeBookingTickets(Booking $booking)` Helper:
Extract lines 117–188 of `simulate()` into a reusable private/protected method `finalizeBookingTickets(Booking $booking)` to avoid duplicated code across `simulate()` and `verifyPayment()`.

---

### 3.4 `app/Models/Booking.php` & `app/Models/Flight.php`

#### `Booking.php`:
1. Add `'fare_breakdown'` to `$fillable`.
2. Add `'fare_breakdown' => 'array'` to `$casts`.
3. Update `checkAndExpire()`:
   ```php
   public function checkAndExpire(): bool
   {
       if ($this->status !== 'pending_payment' && $this->status !== 'grace_period') {
           return false;
       }

       if (!$this->expires_at) {
           return false;
       }

       $now = now();
       $graceEnd = $this->expires_at->copy()->addMinutes(3);

       if ($now->greaterThanOrEqualTo($graceEnd)) {
           $this->status = 'expired';
           $this->save();
           $this->payments()->where('status', 'pending')->update(['status' => 'expired']);
           return true;
       }

       if ($this->status === 'pending_payment' && $now->greaterThanOrEqualTo($this->expires_at)) {
           $this->status = 'grace_period';
           $this->save();
           return false;
       }

       return false;
   }
   ```

#### `Flight.php`:
1. Add `transitAirport()` relation:
   ```php
   public function transitAirport()
   {
       return $this->belongsTo(Airport::class, 'transit_airport_id');
   }
   ```
2. Update `getTakenSeatNumbers()` and `getSeatsTakenCount()` to hold seats during grace period:
   ```php
   ->where(function ($q) {
       $q->where('status', 'paid')
         ->orWhere(function ($sub) {
             $sub->whereIn('status', ['pending_payment', 'grace_period'])
                 ->where('expires_at', '>', now()->subMinutes(3));
         });
   })
   ```

---

### 3.5 `routes/api.php` Additions

```php
// Public routes
Route::get('/fares/calendar', [FlightController::class, 'calendar']);
Route::get('/aircraft/seatmap', [FlightController::class, 'seats']);

// Inside Route::middleware('auth:sanctum')->group(...)
Route::get('/bookings/{kode}/price-breakdown', [BookingController::class, 'priceBreakdown']);
Route::get('/orders/{kode}/price-breakdown', [BookingController::class, 'priceBreakdown']);
Route::post('/bookings/{kode}/verify-payment', [PaymentController::class, 'verifyPayment']);
Route::post('/orders/{kode}/verify-payment', [PaymentController::class, 'verifyPayment']);
```

---

## 4. Caveats

1. **Database Schema Dependency**:
   Explorer 1 is adding `fare_breakdown` JSON column to `bookings`, `seat_fee_standard` and `seat_fee_premium` to `flight_fares`, and nullable `id_number`, `is_mononym`, and `seat_fee` to `booking_passengers`. The changes outlined in this report depend on those migrations being applied.
2. **Passenger Age / Birth Date**:
   While `birth_date` is validated and stored on `BookingPassenger`, pricing calculation currently applies standard adult airfare across all passengers as defined in current requirements.
3. **PJP2U Terminal Variations**:
   In reality, domestic PJP2U ranges from Rp 50.000 (regional) to Rp 130.000 (Soekarno-Hatta T3). Following `PROJECT.md` §51 specification, Rp 100.000 flat per leg is standardized for the PM 20/2019 formula.

---

## 5. Conclusion

- **FlightController** is enhanced with aircraft type (`aircraft_type`, `is_wide_body`), complete transit details (`transit_airport`, `duration_minutes`), and an efficient, single-query 30-day fare calendar endpoint (`GET /api/fares/calendar`).
- **BookingController** strictly implements the PM 20/2019 transparent breakdown formula (`base_fare`, `pjp2u`, `iwjr`, `ppn_11`, `service_fee`, `seat_fees`, `grand_total`), stores the snapshot in `fare_breakdown`, provides `GET /api/orders/{kode}/price-breakdown`, supports nullable `id_number` (NIK opsional), and handles mononym passenger name duplication.
- **PaymentController** implements the 3-minute grace period verification via `POST /api/orders/{kode}/verify-payment`, accurately preserving seat holds for 3 minutes past `expires_at` before final auto-expiration.

---

## 6. Verification Method

1. **Verify Flight Search & Calendar API**:
   ```bash
   # Test calendar endpoint
   curl -s "http://127.0.0.1:8000/api/fares/calendar?from=CGK&to=DPS&month=2026-11" | jq .
   ```
   Check that response contains 30 items with `lowest_price`, `has_flights`, and `formatted` dates.

2. **Verify PM 20/2019 Breakdown Snapshot**:
   Run a PHPUnit test or create a booking for 1 passenger at unit price 1.000.000:
   - `base_fare` must equal 1.000.000
   - `pjp2u` must equal 100.000
   - `iwjr` must equal 5.000
   - `ppn_11` must equal 110.000
   - `service_fee` must equal 25.000
   - `grand_total` must equal 1.240.000
   Check `GET /api/orders/{kode}/price-breakdown` returns identical numbers.

3. **Verify Flexible Passenger Input**:
   POST to `/api/bookings` with `id_number = null` and `is_mononym = true` with `full_name = "Budi"`.
   Ensure response succeeds with HTTP 201 and passenger `full_name` in database is `"Budi Budi"`.

4. **Verify Grace Period & Payment Verification**:
   - Create booking. Manually set `expires_at` to `now() - 1 minute`.
   - Call `GET /api/bookings/{code}`: status should be `'grace_period'`, not `'expired'`.
   - Call `POST /api/orders/{kode}/verify-payment` with `{ simulate: true }`: status transitions to `'paid'` and tickets are issued.
   - Manually set `expires_at` to `now() - 4 minutes`. Call `GET /api/bookings/{code}`: status transitions to `'expired'`.
