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
            $takenSeats = $flight ? $flight->getTakenSeatNumbers($cabin) : [];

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
