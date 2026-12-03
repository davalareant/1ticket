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

        $hasFlights = Flight::where('origin_airport_id', $airport->id)
            ->orWhere('destination_airport_id', $airport->id)
            ->orWhere('transit_airport_id', $airport->id)
            ->exists();

        if ($hasFlights) {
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
        $bookingsToday = Booking::whereBetween('created_at', [$todayStart, $todayEnd])->count();
        $totalRevenue = (int) Booking::where('status', 'paid')->sum('total_amount');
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
                'total_revenue' => $totalRevenue,
                'bookings_today' => $bookingsToday,
            ],
        ]);
    }
}
