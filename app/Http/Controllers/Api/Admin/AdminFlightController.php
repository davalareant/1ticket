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
