# Handoff Report: Milestone 1 — Admin Auth, Middleware & Controllers

**Explorer**: Explorer 2 (`teamwork_explorer_m1_2`)  
**Target Milestone**: Milestone 1 (Backend Foundation — Admin Auth & Controllers)  
**Date**: 2026-10-29  
**Status**: Ready for Worker Execution  

---

## 1. Observation

Direct code observations from the codebase in `d:\1Ticket`:

1. **Routing and Middleware Registration** (`bootstrap/app.php` lines 8-22):
   ```php
   return Application::configure(basePath: dirname(__DIR__))
       ->withRouting(
           web: __DIR__.'/../routes/web.php',
           api: __DIR__.'/../routes/api.php',
           commands: __DIR__.'/../routes/console.php',
           health: '/up',
       )
       ->withMiddleware(function (Middleware $middleware): void {
           //
       })
       ->withExceptions(function (Exceptions $exceptions): void {
           $exceptions->shouldRenderJsonWhen(
               fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
           );
       })->create();
   ```
   *Finding*: Laravel 12 configuration is present. Currently, the `withMiddleware` callback is empty. In Laravel 12, route middleware aliases are registered via `$middleware->alias(['admin' => \App\Http\Middleware\EnsureUserIsAdmin::class])`.

2. **Existing API Routes** (`routes/api.php` lines 12-39):
   - Public auth: `POST /api/register`, `POST /api/login`.
   - Public catalogs: `GET /api/airports`, `GET /api/flights/search`, `GET /api/flights/{id}/seats`, `GET /api/payment-methods`, `GET /api/vouchers/active`, `POST /api/vouchers/validate`.
   - Protected customer routes (Sanctum): `GET /api/me`, `POST /api/logout`, `POST /api/bookings`, `GET /api/bookings`, `GET /api/bookings/{kode}`, `POST /api/bookings/{kode}/cancel`, `POST /api/bookings/{kode}/check-in`, `POST /api/bookings/{kode}/pay`, `POST /api/payments/{referensi}/simulate`.
   *Finding*: No admin route group or admin controllers currently exist.

3. **User Authentication & Role Field** (`app/Http/Controllers/Api/AuthController.php` lines 38-60):
   ```php
   $user = User::where('email', $request->email)->first();
   ...
   $token = $user->createToken('auth_token')->plainTextToken;
   return response()->json([
       'message' => 'Login berhasil',
       'token' => $token,
       'user' => $user,
   ]);
   ```
   *Finding*: `login()` returns the `$user` model. In `app/Models/User.php` lines 14-16:
   ```php
   #[Fillable(['name', 'email', 'phone', 'role', 'password'])]
   #[Hidden(['password', 'remember_token'])]
   class User extends Authenticatable
   ```
   The `role` attribute is fillable and not hidden, so `$user->role` is returned in JSON. The column was added in `database/migrations/2026_10_16_065229_add_role_to_users_table.php` line 15 with default `'customer'`.
   *Vulnerability / Polish Finding*: In `AuthController::register` line 22, `'role'` is not explicitly specified; to prevent any possibility of privilege escalation, `'role' => 'customer'` must be explicitly set during registration. In `app/Models/User.php`, an `isAdmin(): bool` helper and `'role' => 'string'` cast should be added.

4. **Booking Ticket Generation Logic** (`app/Http/Controllers/Api/PaymentController.php` lines 117-189):
   In the existing simulated payment success handler:
   - Outbound seat assignment: iterates available rows 1..4 (business 2-2) or 5..24 (economy 3-3).
   - Ticket number generation: `'1T-' . $p->booking_id . mt_rand(1000, 9999) . '-' . $p->id`.
   - Return flight seat & ticket: `'1TR-' . $p->booking_id . mt_rand(1000, 9999) . '-' . $p->id`.
   *Finding*: This exact logic should be reused in `AdminBookingController::verifyManual` so that manual verification immediately issues official e-tickets and allocates seats if unassigned.

5. **Missing Admin Components**:
   - `app/Http/Middleware/EnsureUserIsAdmin.php` — Does not exist.
   - `app/Http/Controllers/Api/Admin/AdminFlightController.php` — Does not exist.
   - `app/Http/Controllers/Api/Admin/AdminBookingController.php` — Does not exist.
   - `app/Http/Controllers/Api/Admin/AdminMasterController.php` — Does not exist.

6. **Current Test Status**:
   - Command: `php artisan test`
   - Output: `Tests: 2 passed (2 assertions), duration: 0.49s, exit code 0`.

---

## 2. Logic Chain

1. **Security & Authorization (Sanctum + EnsureUserIsAdmin)**:
   - Observation 1 & 5 show that Laravel 12 needs an alias for route middleware.
   - Any access to `/api/admin/*` must require authentication (`auth:sanctum`) first.
   - If an unauthenticated client requests `/api/admin/*`, Sanctum responds with HTTP 401 Unauthorized.
   - If an authenticated client with `role !== 'admin'` requests `/api/admin/*`, `EnsureUserIsAdmin` rejects the request with HTTP 403 Forbidden and JSON payload `{"message": "Akses ditolak. Rute ini hanya dapat diakses oleh Administrator."}`.
   - This satisfies Acceptance Criteria and Plan §3.1.

2. **Frontend Role Detection**:
   - Observation 3 confirmed that `AuthController::login` and `AuthController::me` return the `user` object.
   - Since `role` is unhidden on `User.php`, the frontend `AuthContext.jsx` automatically gets `user.role` (`'admin'` or `'customer'`).
   - Adding `'role' => 'customer'` to `AuthController::register` ensures users registering via the public API cannot elevate their privileges.

3. **Admin Flight Management (`AdminFlightController`)**:
   - Must manage flights with schedule times, aircraft types (`aircraft_type`, `is_wide_body`), transit details (`transit_airport_id`, `transit_duration_minutes`), status (`scheduled`, `delayed`, `departed`, `cancelled`), and fare tiers (`flight_fares`: `economy` and `business`).
   - To accommodate frontend requests, `store` and `update` must support both a structured `fares` array and flat fields (`economy_fare`, `business_fare`, `economy_seats`, `business_seats`), as well as aliases `departure_at`/`departure_time` and `arrival_at`/`arrival_time`.
   - Referential integrity: If a flight has paid bookings (`$flight->bookings()->where('status', 'paid')->exists()`), deletion must be rejected with HTTP 422, prompting the admin to cancel the schedule instead.

4. **Admin Booking Monitoring & Action (`AdminBookingController`)**:
   - Must list all system bookings with search (`q` on PNR booking_code, contact name, email, phone) and filter by status (`pending_payment`, `paid`, `expired`, `cancelled`, `grace_period`).
   - Detail view `show($kode)` returns full passenger manifests, flight schedule, and payment log.
   - `verifyManual($kode)`: Admins can force-verify orders from `pending_payment` or `expired` to `paid`. Using the ticket generation logic identified in Observation 4, it auto-assigns seats if unallocated and generates ticket numbers (`1T-...` and `1TR-...`), transitioning the order to `paid` status.

5. **Admin Master Data Management (`AdminMasterController`)**:
   - Centralizes CRUD operations for `Airport`, `Airline`, and `Voucher`.
   - Enforces referential integrity checks:
     - Deleting an airport with active departing/arriving flights is blocked (HTTP 422).
     - Deleting an airline with active flights is blocked (HTTP 422).
     - Deleting a voucher with existing booking history deactivates it (`is_active = false`) instead of hard deletion to avoid breaking booking audit snapshots.

---

## 3. Caveats

1. **Database Schema Dependency**:
   - Columns `aircraft_type`, `is_wide_body`, `transit_airport_id`, `transit_duration_minutes`, and `status` in table `flights`, as well as `seat_fee_standard` and `seat_fee_premium` in table `flight_fares`, are being implemented by Explorer 1 / Migration.
   - The controllers are designed to safely utilize these fields while providing sensible defaults (`'Boeing 737-800'`, `is_wide_body: false`, `status: 'scheduled'`) if accessed before migration or when nullable.
2. **Passenger Input & PM 20/2019 Snapshot Dependency**:
   - Tolerant passenger input (nullable NIK, mononym) and PM 20/2019 fee calculations are scoped under Explorer 3 on `BookingController.php`.
   - `AdminBookingController` displays whatever breakdown snapshot is stored in `bookings.fare_breakdown` JSON or calculated from existing relations.

---

## 4. Conclusion & Concrete Implementation Recommendations

### 4.1 Update `app/Models/User.php`
Add `isAdmin()` helper and cast:
```php
// In app/Models/User.php
public function isAdmin(): bool
{
    return $this->role === 'admin';
}

protected function casts(): array
{
    return [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'role' => 'string',
    ];
}
```

### 4.2 Update `app/Http/Controllers/Api/AuthController.php`
Explicitly assign `'role' => 'customer'` in `register()` (around line 22):
```php
$user = User::create([
    'name' => $validated['name'],
    'email' => $validated['email'],
    'phone' => $validated['phone'] ?? null,
    'password' => Hash::make($validated['password']),
    'role' => 'customer',
]);
```

### 4.3 Create `app/Http/Middleware/EnsureUserIsAdmin.php`
```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsAdmin
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || $user->role !== 'admin') {
            return response()->json([
                'message' => 'Akses ditolak. Rute ini hanya dapat diakses oleh Administrator.',
            ], 403);
        }

        return $next($request);
    }
}
```

### 4.4 Register Alias in `bootstrap/app.php`
```php
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
        ]);
    })
```

### 4.5 Create `app/Http/Controllers/Api/Admin/AdminFlightController.php`
```php
<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Flight;
use App\Models\FlightFare;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminFlightController extends Controller
{
    public function index(Request $request)
    {
        $query = Flight::with([
            'airline',
            'originAirport',
            'destinationAirport',
            'fares',
        ]);

        if (method_exists(Flight::class, 'transitAirport')) {
            $query->with('transitAirport');
        }

        // Search by flight number, airline name/code, airport city/iata
        if ($search = trim($request->get('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('flight_number', 'like', "%{$search}%")
                  ->orWhereHas('airline', fn ($sub) => $sub->where('name', 'like', "%{$search}%")->orWhere('code', 'like', "%{$search}%"))
                  ->orWhereHas('originAirport', fn ($sub) => $sub->where('city', 'like', "%{$search}%")->orWhere('iata_code', 'like', "%{$search}%"))
                  ->orWhereHas('destinationAirport', fn ($sub) => $sub->where('city', 'like', "%{$search}%")->orWhere('iata_code', 'like', "%{$search}%"));
            });
        }

        if ($request->filled('airline_id')) {
            $query->where('airline_id', $request->airline_id);
        }

        if ($request->filled('origin_airport_id')) {
            $query->where('origin_airport_id', $request->origin_airport_id);
        }

        if ($request->filled('destination_airport_id')) {
            $query->where('destination_airport_id', $request->destination_airport_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($date = $request->get('date')) {
            $query->whereDate('departure_at', $date);
        }

        $perPage = (int) $request->get('per_page', 15);
        $flights = $query->orderBy('departure_at', 'desc')->paginate($perPage);

        return response()->json($flights);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'airline_id' => 'required|exists:airlines,id',
            'flight_number' => 'required|string|max:10',
            'origin_airport_id' => 'required|exists:airports,id',
            'destination_airport_id' => 'required|exists:airports,id|different:origin_airport_id',
            'departure_at' => 'required_without:departure_time|nullable|date',
            'departure_time' => 'required_without:departure_at|nullable|date',
            'arrival_at' => 'required_without:arrival_time|nullable|date',
            'arrival_time' => 'required_without:arrival_at|nullable|date',
            'aircraft_type' => 'nullable|string|max:50',
            'is_wide_body' => 'nullable|boolean',
            'status' => 'nullable|string|in:scheduled,delayed,departed,cancelled',
            'transit_airport_id' => 'nullable|exists:airports,id|different:origin_airport_id|different:destination_airport_id',
            'transit_duration_minutes' => 'nullable|integer|min:15|max:1440',
            // Structured fares array
            'fares' => 'nullable|array',
            'fares.*.cabin_class' => 'required_with:fares|in:economy,business',
            'fares.*.price' => 'required_with:fares|integer|min:0',
            'fares.*.seats_total' => 'required_with:fares|integer|min:1',
            'fares.*.seat_fee_standard' => 'nullable|integer|min:0',
            'fares.*.seat_fee_premium' => 'nullable|integer|min:0',
            // Flat fare inputs
            'economy_fare' => 'nullable|integer|min:0',
            'economy_seats' => 'nullable|integer|min:1',
            'business_fare' => 'nullable|integer|min:0',
            'business_seats' => 'nullable|integer|min:1',
        ]);

        $depAt = $validated['departure_at'] ?? $validated['departure_time'];
        $arrAt = $validated['arrival_at'] ?? $validated['arrival_time'];

        if (strtotime($arrAt) <= strtotime($depAt)) {
            return response()->json([
                'message' => 'Waktu tiba harus lebih lambat dari waktu keberangkatan.',
                'errors' => ['arrival_at' => ['Waktu tiba harus setelah waktu berangkat.']],
            ], 422);
        }

        $flight = DB::transaction(function () use ($validated, $depAt, $arrAt) {
            $flightData = [
                'airline_id' => $validated['airline_id'],
                'flight_number' => strtoupper(trim($validated['flight_number'])),
                'origin_airport_id' => $validated['origin_airport_id'],
                'destination_airport_id' => $validated['destination_airport_id'],
                'departure_at' => $depAt,
                'arrival_at' => $arrAt,
                'aircraft_type' => $validated['aircraft_type'] ?? 'Boeing 737-800',
                'is_wide_body' => $validated['is_wide_body'] ?? false,
                'status' => $validated['status'] ?? 'scheduled',
                'transit_airport_id' => $validated['transit_airport_id'] ?? null,
                'transit_duration_minutes' => $validated['transit_duration_minutes'] ?? null,
            ];

            $flight = Flight::create($flightData);

            if (!empty($validated['fares'])) {
                foreach ($validated['fares'] as $f) {
                    FlightFare::create([
                        'flight_id' => $flight->id,
                        'cabin_class' => $f['cabin_class'],
                        'price' => $f['price'],
                        'seats_total' => $f['seats_total'],
                        'seat_fee_standard' => $f['seat_fee_standard'] ?? 0,
                        'seat_fee_premium' => $f['seat_fee_premium'] ?? 35000,
                    ]);
                }
            } else {
                // Economy fare fallback
                $ecoPrice = $validated['economy_fare'] ?? 1000000;
                $ecoSeats = $validated['economy_seats'] ?? 150;
                FlightFare::create([
                    'flight_id' => $flight->id,
                    'cabin_class' => 'economy',
                    'price' => $ecoPrice,
                    'seats_total' => $ecoSeats,
                    'seat_fee_standard' => 0,
                    'seat_fee_premium' => 35000,
                ]);

                // Business fare fallback if specified
                if (!empty($validated['business_fare'])) {
                    FlightFare::create([
                        'flight_id' => $flight->id,
                        'cabin_class' => 'business',
                        'price' => $validated['business_fare'],
                        'seats_total' => $validated['business_seats'] ?? 12,
                        'seat_fee_standard' => 0,
                        'seat_fee_premium' => 0,
                    ]);
                }
            }

            return $flight;
        });

        $flight->load(['airline', 'originAirport', 'destinationAirport', 'fares']);

        return response()->json([
            'message' => 'Jadwal penerbangan berhasil dibuat.',
            'flight' => $flight,
        ], 201);
    }

    public function show($id)
    {
        $flight = Flight::with(['airline', 'originAirport', 'destinationAirport', 'fares'])
            ->withCount('bookings')
            ->findOrFail($id);

        return response()->json($flight);
    }

    public function update(Request $request, $id)
    {
        $flight = Flight::findOrFail($id);

        $validated = $request->validate([
            'airline_id' => 'sometimes|required|exists:airlines,id',
            'flight_number' => 'sometimes|required|string|max:10',
            'origin_airport_id' => 'sometimes|required|exists:airports,id',
            'destination_airport_id' => 'sometimes|required|exists:airports,id',
            'departure_at' => 'nullable|date',
            'arrival_at' => 'nullable|date',
            'aircraft_type' => 'nullable|string|max:50',
            'is_wide_body' => 'nullable|boolean',
            'status' => 'nullable|string|in:scheduled,delayed,departed,cancelled',
            'transit_airport_id' => 'nullable|exists:airports,id',
            'transit_duration_minutes' => 'nullable|integer|min:15|max:1440',
            'fares' => 'nullable|array',
            'economy_fare' => 'nullable|integer|min:0',
            'business_fare' => 'nullable|integer|min:0',
        ]);

        DB::transaction(function () use ($flight, $validated, $request) {
            $flight->fill(array_filter($validated, fn ($k) => in_array($k, [
                'airline_id', 'flight_number', 'origin_airport_id', 'destination_airport_id',
                'departure_at', 'arrival_at', 'aircraft_type', 'is_wide_body', 'status',
                'transit_airport_id', 'transit_duration_minutes',
            ]), ARRAY_FILTER_USE_KEY));

            $flight->save();

            if (!empty($validated['fares'])) {
                foreach ($validated['fares'] as $f) {
                    FlightFare::updateOrCreate(
                        ['flight_id' => $flight->id, 'cabin_class' => $f['cabin_class']],
                        [
                            'price' => $f['price'],
                            'seats_total' => $f['seats_total'],
                            'seat_fee_standard' => $f['seat_fee_standard'] ?? 0,
                            'seat_fee_premium' => $f['seat_fee_premium'] ?? 35000,
                        ]
                    );
                }
            } elseif ($request->filled('economy_fare') || $request->filled('business_fare')) {
                if ($request->filled('economy_fare')) {
                    FlightFare::updateOrCreate(
                        ['flight_id' => $flight->id, 'cabin_class' => 'economy'],
                        ['price' => (int) $request->economy_fare]
                    );
                }
                if ($request->filled('business_fare')) {
                    FlightFare::updateOrCreate(
                        ['flight_id' => $flight->id, 'cabin_class' => 'business'],
                        ['price' => (int) $request->business_fare]
                    );
                }
            }
        });

        $flight->load(['airline', 'originAirport', 'destinationAirport', 'fares']);

        return response()->json([
            'message' => 'Jadwal penerbangan berhasil diperbarui.',
            'flight' => $flight,
        ]);
    }

    public function destroy($id)
    {
        $flight = Flight::findOrFail($id);

        if ($flight->bookings()->where('status', 'paid')->exists()) {
            return response()->json([
                'message' => 'Penerbangan tidak dapat dihapus karena sudah memiliki tiket penumpang yang lunas. Silakan ubah status menjadi \'cancelled\'.',
            ], 422);
        }

        $flight->fares()->delete();
        $flight->delete();

        return response()->json([
            'message' => 'Jadwal penerbangan berhasil dihapus.',
        ]);
    }
}
```

### 4.6 Create `app/Http/Controllers/Api/Admin/AdminBookingController.php`
```php
<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminBookingController extends Controller
{
    public function index(Request $request)
    {
        $query = Booking::with([
            'user',
            'flight.airline',
            'flight.originAirport',
            'flight.destinationAirport',
            'returnFlight.airline',
            'passengers',
            'payments.paymentMethod',
        ]);

        if ($search = trim($request->get('search', $request->get('q', '')))) {
            $query->where(function ($q) use ($search) {
                $q->where('booking_code', 'like', "%{$search}%")
                  ->orWhere('contact_name', 'like', "%{$search}%")
                  ->orWhere('contact_email', 'like', "%{$search}%")
                  ->orWhere('contact_phone', 'like', "%{$search}%")
                  ->orWhereHas('passengers', fn ($p) => $p->where('full_name', 'like', "%{$search}%"));
            });
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        if ($flightId = $request->get('flight_id')) {
            $query->where('flight_id', $flightId);
        }

        $perPage = (int) $request->get('per_page', 15);
        $bookings = $query->orderBy('created_at', 'desc')->paginate($perPage);

        // Auto expire pending orders
        foreach ($bookings as $b) {
            $b->checkAndExpire();
        }

        return response()->json($bookings);
    }

    public function show($kode)
    {
        $booking = Booking::where('booking_code', strtoupper($kode))
            ->with([
                'user',
                'flight.airline',
                'flight.originAirport',
                'flight.destinationAirport',
                'returnFlight.airline',
                'returnFlight.originAirport',
                'returnFlight.destinationAirport',
                'passengers',
                'payments.paymentMethod',
            ])
            ->firstOrFail();

        $booking->checkAndExpire();

        return response()->json($booking);
    }

    public function verifyManual($kode)
    {
        $booking = Booking::where('booking_code', strtoupper($kode))
            ->with(['flight', 'returnFlight', 'passengers', 'payments'])
            ->firstOrFail();

        if ($booking->status === 'paid') {
            return response()->json([
                'message' => 'Pesanan ini sudah berstatus LUNAS.',
                'booking' => $booking,
            ]);
        }

        if ($booking->status === 'cancelled') {
            return response()->json([
                'message' => 'Pesanan yang telah dibatalkan tidak dapat diverifikasi secara manual.',
            ], 422);
        }

        DB::transaction(function () use ($booking) {
            $now = now();

            $booking->status = 'paid';
            $booking->paid_at = $now;
            $booking->save();

            // Mark existing payment as success or generate manual payment audit record
            $payment = $booking->payments()->latest()->first();
            if ($payment) {
                $payment->status = 'success';
                $payment->paid_at = $now;
                $payment->save();
            } else {
                Payment::create([
                    'booking_id' => $booking->id,
                    'payment_method_id' => 1,
                    'reference_code' => 'MANUAL-' . strtoupper(Str::random(10)),
                    'amount' => $booking->total_amount,
                    'status' => 'success',
                    'paid_at' => $now,
                    'expires_at' => $now,
                ]);
            }

            // 1. Assign seats and generate ticket numbers for outbound flight
            $flight = $booking->flight;
            $cabin = $booking->cabin_class;
            $takenSeats = $flight->getTakenSeatNumbers($cabin);

            $rows = $cabin === 'business' ? [1, 2, 3, 4] : range(5, 24);
            $cols = $cabin === 'business' ? ['A', 'C', 'D', 'F'] : ['A', 'B', 'C', 'D', 'E', 'F'];

            $availableSeats = [];
            foreach ($rows as $r) {
                foreach ($cols as $c) {
                    $s = "{$r}{$c}";
                    if (!in_array($s, $takenSeats)) {
                        $availableSeats[] = $s;
                    }
                }
            }

            $seatIdx = 0;
            foreach ($booking->passengers as $p) {
                if (empty($p->seat_number) && isset($availableSeats[$seatIdx])) {
                    $p->seat_number = $availableSeats[$seatIdx];
                    $seatIdx++;
                }

                if (empty($p->ticket_number)) {
                    $p->ticket_number = '1T-' . $booking->id . mt_rand(1000, 9999) . '-' . $p->id;
                }

                $p->save();
            }

            // 2. Assign seats and tickets for return flight if round-trip
            if ($booking->return_flight_id && $booking->returnFlight) {
                $retFlight = $booking->returnFlight;
                $retCabin = $booking->return_cabin_class ?? $cabin;
                $retTaken = $retFlight->getTakenSeatNumbers($retCabin);

                $retRows = $retCabin === 'business' ? [1, 2, 3, 4] : range(5, 24);
                $retCols = $retCabin === 'business' ? ['A', 'C', 'D', 'F'] : ['A', 'B', 'C', 'D', 'E', 'F'];

                $availableRetSeats = [];
                foreach ($retRows as $r) {
                    foreach ($retCols as $c) {
                        $s = "{$r}{$c}";
                        if (!in_array($s, $retTaken)) {
                            $availableRetSeats[] = $s;
                        }
                    }
                }

                $retSeatIdx = 0;
                foreach ($booking->passengers as $p) {
                    if (empty($p->return_seat_number) && isset($availableRetSeats[$retSeatIdx])) {
                        $p->return_seat_number = $availableRetSeats[$retSeatIdx];
                        $retSeatIdx++;
                    }

                    if (empty($p->return_ticket_number)) {
                        $p->return_ticket_number = '1TR-' . $booking->id . mt_rand(1000, 9999) . '-' . $p->id;
                    }

                    $p->save();
                }
            }
        });

        $booking->load([
            'user',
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
            'message' => 'Pembayaran pesanan berhasil diverifikasi secara manual. E-ticket resmi telah diterbitkan.',
            'booking' => $booking,
        ]);
    }
}
```

### 4.7 Create `app/Http/Controllers/Api/Admin/AdminMasterController.php`
```php
<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Airline;
use App\Models\Airport;
use App\Models\Booking;
use App\Models\Flight;
use App\Models\Voucher;
use Illuminate\Http\Request;

class AdminMasterController extends Controller
{
    // --- AIRPORTS ---
    public function airportsIndex(Request $request)
    {
        $q = trim($request->get('q', ''));
        $airports = Airport::query()
            ->when($q, fn ($query) => $query->where('iata_code', 'like', "%{$q}%")
                ->orWhere('city', 'like', "%{$q}%")
                ->orWhere('name', 'like', "%{$q}%"))
            ->orderBy('city', 'asc')
            ->get();

        return response()->json($airports);
    }

    public function airportsStore(Request $request)
    {
        $validated = $request->validate([
            'iata_code' => 'required|string|size:3|unique:airports,iata_code',
            'name' => 'required|string|max:150',
            'city' => 'required|string|max:100',
            'timezone' => 'nullable|string|max:40',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
        ]);

        $validated['iata_code'] = strtoupper($validated['iata_code']);
        $validated['timezone'] = $validated['timezone'] ?? 'Asia/Jakarta';

        $airport = Airport::create($validated);

        return response()->json([
            'message' => 'Bandara baru berhasil ditambahkan.',
            'airport' => $airport,
        ], 201);
    }

    public function airportsUpdate(Request $request, $id)
    {
        $airport = Airport::findOrFail($id);

        $validated = $request->validate([
            'iata_code' => "sometimes|required|string|size:3|unique:airports,iata_code,{$id}",
            'name' => 'sometimes|required|string|max:150',
            'city' => 'sometimes|required|string|max:100',
            'timezone' => 'nullable|string|max:40',
            'latitude' => 'sometimes|required|numeric|between:-90,90',
            'longitude' => 'sometimes|required|numeric|between:-180,180',
        ]);

        if (!empty($validated['iata_code'])) {
            $validated['iata_code'] = strtoupper($validated['iata_code']);
        }

        $airport->update($validated);

        return response()->json([
            'message' => 'Data bandara berhasil diperbarui.',
            'airport' => $airport,
        ]);
    }

    public function airportsDestroy($id)
    {
        $airport = Airport::findOrFail($id);

        if ($airport->departingFlights()->exists() || $airport->arrivingFlights()->exists()) {
            return response()->json([
                'message' => 'Bandara tidak dapat dihapus karena masih terhubung dengan rute penerbangan aktif.',
            ], 422);
        }

        $airport->delete();

        return response()->json(['message' => 'Bandara berhasil dihapus.']);
    }

    // --- AIRLINES ---
    public function airlinesIndex(Request $request)
    {
        $airlines = Airline::orderBy('name', 'asc')->get();
        return response()->json($airlines);
    }

    public function airlinesStore(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required|string|max:3|unique:airlines,code',
            'name' => 'required|string|max:100',
            'brand_color' => 'nullable|string|max:7',
        ]);

        $validated['code'] = strtoupper($validated['code']);
        $airline = Airline::create($validated);

        return response()->json([
            'message' => 'Maskapai baru berhasil ditambahkan.',
            'airline' => $airline,
        ], 201);
    }

    public function airlinesUpdate(Request $request, $id)
    {
        $airline = Airline::findOrFail($id);

        $validated = $request->validate([
            'code' => "sometimes|required|string|max:3|unique:airlines,code,{$id}",
            'name' => 'sometimes|required|string|max:100',
            'brand_color' => 'nullable|string|max:7',
        ]);

        if (!empty($validated['code'])) {
            $validated['code'] = strtoupper($validated['code']);
        }

        $airline->update($validated);

        return response()->json([
            'message' => 'Data maskapai berhasil diperbarui.',
            'airline' => $airline,
        ]);
    }

    public function airlinesDestroy($id)
    {
        $airline = Airline::findOrFail($id);

        if ($airline->flights()->exists()) {
            return response()->json([
                'message' => 'Maskapai tidak dapat dihapus karena masih memiliki riwayat jadwal penerbangan.',
            ], 422);
        }

        $airline->delete();

        return response()->json(['message' => 'Maskapai berhasil dihapus.']);
    }

    // --- VOUCHERS ---
    public function vouchersIndex(Request $request)
    {
        $vouchers = Voucher::orderBy('id', 'desc')->get();
        return response()->json($vouchers);
    }

    public function vouchersStore(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required|string|max:30|unique:vouchers,code',
            'name' => 'required|string|max:100',
            'description' => 'nullable|string',
            'discount_type' => 'required|in:percent,fixed',
            'discount_value' => 'required|integer|min:1',
            'min_spend' => 'nullable|integer|min:0',
            'max_discount' => 'nullable|integer|min:0',
            'quota' => 'required|integer|min:1',
            'is_active' => 'nullable|boolean',
            'expires_at' => 'nullable|date',
        ]);

        $validated['code'] = strtoupper(trim($validated['code']));
        $voucher = Voucher::create($validated);

        return response()->json([
            'message' => 'Kode voucher berhasil dibuat.',
            'voucher' => $voucher,
        ], 201);
    }

    public function vouchersUpdate(Request $request, $id)
    {
        $voucher = Voucher::findOrFail($id);

        $validated = $request->validate([
            'code' => "sometimes|required|string|max:30|unique:vouchers,code,{$id}",
            'name' => 'sometimes|required|string|max:100',
            'description' => 'nullable|string',
            'discount_type' => 'sometimes|required|in:percent,fixed',
            'discount_value' => 'sometimes|required|integer|min:1',
            'min_spend' => 'nullable|integer|min:0',
            'max_discount' => 'nullable|integer|min:0',
            'quota' => 'sometimes|required|integer|min:1',
            'is_active' => 'nullable|boolean',
            'expires_at' => 'nullable|date',
        ]);

        if (!empty($validated['code'])) {
            $validated['code'] = strtoupper(trim($validated['code']));
        }

        $voucher->update($validated);

        return response()->json([
            'message' => 'Kode voucher berhasil diperbarui.',
            'voucher' => $voucher,
        ]);
    }

    public function vouchersDestroy($id)
    {
        $voucher = Voucher::findOrFail($id);

        if (Booking::where('voucher_code', $voucher->code)->exists()) {
            $voucher->update(['is_active' => false]);
            return response()->json([
                'message' => 'Voucher dinonaktifkan (arsip) karena telah digunakan pada pesanan pelanggan sebelumnya.',
                'voucher' => $voucher,
            ]);
        }

        $voucher->delete();

        return response()->json(['message' => 'Voucher berhasil dihapus permanen.']);
    }

    // --- OPERATIONAL STATS FOR ADMIN DASHBOARD ---
    public function stats()
    {
        $now = now();
        $todayStart = $now->copy()->startOfDay();
        $todayEnd = $now->copy()->endOfDay();

        $activeFlights = Flight::whereBetween('departure_at', [$todayStart, $todayEnd])->count();
        $totalFlights = Flight::count();
        $totalBookings = Booking::count();
        $pendingBookings = Booking::where('status', 'pending_payment')->where('expires_at', '>', $now)->count();
        $paidBookings = Booking::where('status', 'paid')->count();
        $todayRevenue = (int) Booking::where('status', 'paid')
            ->whereBetween('paid_at', [$todayStart, $todayEnd])
            ->sum('total_amount');

        return response()->json([
            'stats' => [
                'active_flights_today' => $activeFlights,
                'total_flights' => $totalFlights,
                'total_bookings' => $totalBookings,
                'pending_bookings' => $pendingBookings,
                'paid_bookings' => $paidBookings,
                'today_revenue' => $todayRevenue,
            ],
        ]);
    }
}
```

### 4.8 Update `routes/api.php`
Add the imports and the admin route group:
```php
use App\Http\Controllers\Api\Admin\AdminBookingController;
use App\Http\Controllers\Api\Admin\AdminFlightController;
use App\Http\Controllers\Api\Admin\AdminMasterController;

// Admin routes (Sanctum + EnsureUserIsAdmin)
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    // Dashboard Stats
    Route::get('/stats', [AdminMasterController::class, 'stats']);

    // Flight Management CRUD
    Route::get('/flights', [AdminFlightController::class, 'index']);
    Route::post('/flights', [AdminFlightController::class, 'store']);
    Route::get('/flights/{id}', [AdminFlightController::class, 'show']);
    Route::put('/flights/{id}', [AdminFlightController::class, 'update']);
    Route::delete('/flights/{id}', [AdminFlightController::class, 'destroy']);

    // Bookings Monitoring & Manual Verification
    Route::get('/bookings', [AdminBookingController::class, 'index']);
    Route::get('/bookings/{kode}', [AdminBookingController::class, 'show']);
    Route::post('/bookings/{kode}/verify-manual', [AdminBookingController::class, 'verifyManual']);

    // Master Data: Airports
    Route::get('/airports', [AdminMasterController::class, 'airportsIndex']);
    Route::post('/airports', [AdminMasterController::class, 'airportsStore']);
    Route::put('/airports/{id}', [AdminMasterController::class, 'airportsUpdate']);
    Route::delete('/airports/{id}', [AdminMasterController::class, 'airportsDestroy']);

    // Master Data: Airlines
    Route::get('/airlines', [AdminMasterController::class, 'airlinesIndex']);
    Route::post('/airlines', [AdminMasterController::class, 'airlinesStore']);
    Route::put('/airlines/{id}', [AdminMasterController::class, 'airlinesUpdate']);
    Route::delete('/airlines/{id}', [AdminMasterController::class, 'airlinesDestroy']);

    // Master Data: Vouchers
    Route::get('/vouchers', [AdminMasterController::class, 'vouchersIndex']);
    Route::post('/vouchers', [AdminMasterController::class, 'vouchersStore']);
    Route::put('/vouchers/{id}', [AdminMasterController::class, 'vouchersUpdate']);
    Route::delete('/vouchers/{id}', [AdminMasterController::class, 'vouchersDestroy']);
});
```

---

## 5. Verification Method

### 5.1 Automated PHPUnit Feature Tests
When the worker completes Milestone 1 implementation, verify using the feature test suite:
```bash
php artisan test --filter=Admin
```

Test cases to verify:
1. **Admin Authorization**:
   - Customer login requesting `GET /api/admin/flights` receives HTTP 403 Forbidden with `{ "message": "Akses ditolak. Rute ini hanya dapat diakses oleh Administrator." }`.
   - Admin login (`admin@1tiket.test` / `password`) requesting `GET /api/admin/flights` receives HTTP 200 OK.
2. **Flight Management**:
   - `POST /api/admin/flights` creates a flight with economy & business fares and returns HTTP 201.
   - `PUT /api/admin/flights/{id}` updates flight times/status and returns HTTP 200.
   - `DELETE /api/admin/flights/{id}` when flight has paid bookings returns HTTP 422.
3. **Booking Verification**:
   - `POST /api/admin/bookings/{kode}/verify-manual` changes booking status to `'paid'`, generates ticket numbers (`1T-...`), and returns HTTP 200.
4. **Master Data Integrity**:
   - `POST /api/admin/airports` creates airport.
   - `DELETE /api/admin/airports/{id}` returns HTTP 422 if flight routes are attached.

### 5.2 Invalidation Conditions
- If any request to `/api/admin/*` returns HTTP 200 without a valid token having `role === 'admin'`, the authorization is invalid.
- If `/api/login` does not return `role` inside the `user` object, the frontend will fail to render the admin navigation portal.
- If manual verification does not assign seats or tickets, the e-ticket page will fail to display the boarding pass.
