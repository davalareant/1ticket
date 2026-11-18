<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\PaymentMethod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function methods()
    {
        $methods = PaymentMethod::where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return response()->json($methods);
    }

    public function pay(Request $request, $code)
    {
        $validated = $request->validate([
            'payment_method_id' => 'required|exists:payment_methods,id',
        ]);

        $booking = Booking::where('booking_code', $code)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $booking->checkAndExpire();

        if ($booking->status !== 'pending_payment') {
            return response()->json([
                'message' => 'Pesanan ini tidak dapat dibayar karena statusnya: ' . $booking->status,
            ], 400);
        }

        $paymentMethod = PaymentMethod::findOrFail($validated['payment_method_id']);

        // Cancel previous pending payment attempts for this booking
        $booking->payments()->where('status', 'pending')->update(['status' => 'failed']);

        // Generate realistic dummy reference codes
        if ($paymentMethod->type === 'bank_transfer') {
            // Virtual account e.g. 8808 + 12 digits
            $refCode = '8808' . mt_rand(100000000000, 999999999999);
        } elseif ($paymentMethod->type === 'ewallet') {
            $refCode = 'EWL-' . strtoupper(Str::random(10));
        } else {
            // QRIS
            $refCode = '00020101021226' . strtoupper(Str::random(16)) . '1TIKET';
        }

        $payment = Payment::create([
            'booking_id' => $booking->id,
            'payment_method_id' => $paymentMethod->id,
            'reference_code' => $refCode,
            'amount' => $booking->total_amount,
            'status' => 'pending',
            'expires_at' => $booking->expires_at,
        ]);

        $payment->load('paymentMethod');

        return response()->json([
            'message' => 'Instruksi pembayaran dibuat.',
            'payment' => $payment,
            'booking' => $booking,
        ], 201);
    }

    public function simulate(Request $request, $reference)
    {
        $validated = $request->validate([
            'action' => 'required|in:success,failed',
        ]);

        $payment = Payment::where('reference_code', $reference)
            ->with(['booking.passengers', 'booking.flight', 'paymentMethod'])
            ->firstOrFail();

        $booking = $payment->booking;

        if ($booking->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $booking->checkAndExpire();

        if ($booking->status === 'cancelled') {
            return response()->json([
                'message' => 'Pesanan telah dibatalkan.',
                'booking' => $booking,
                'payment' => $payment,
            ], 400);
        }

        if ($booking->status === 'expired') {
            $payment->status = 'expired';
            $payment->save();

            return response()->json([
                'message' => 'Waktu pembayaran telah habis (kedaluwarsa).',
                'booking' => $booking,
                'payment' => $payment,
            ], 400);
        }

        if (!in_array($booking->status, ['pending_payment', 'grace_period'])) {
            return response()->json([
                'message' => 'Status pesanan tidak valid untuk pembayaran.',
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
                'message' => 'Simulasi pembayaran BERHASIL. E-ticket telah diterbitkan.',
                'status' => 'success',
                'booking' => $booking,
                'payment' => $payment,
            ]);
        } else {
            $payment->status = 'failed';
            $payment->save();

            return response()->json([
                'message' => 'Simulasi pembayaran GAGAL. Anda dapat memilih metode pembayaran lain.',
                'status' => 'failed',
                'booking' => $booking,
                'payment' => $payment,
            ]);
        }
    }

    public function verifyPayment(Request $request, $code)
    {
        $booking = Booking::where('booking_code', strtoupper($code))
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

        // Verification check (simulate/force/action success or payment already marked success)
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

    public function finalizeBookingTickets(Booking $booking): void
    {
        $flight = $booking->flight;
        $cabin = $booking->cabin_class;

        $takenSeats = $flight ? $flight->getTakenSeatNumbers($cabin) : [];

        if ($cabin === 'business') {
            $rows = [1, 2, 3, 4];
            $cols = ['A', 'C', 'D', 'F'];
        } else {
            $rows = range(5, 24);
            $cols = ['A', 'B', 'C', 'D', 'E', 'F'];
        }

        $availableSeats = [];
        foreach ($rows as $r) {
            foreach ($cols as $c) {
                $s = $r . $c;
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

        // If round trip, auto assign return seats and generate return ticket numbers
        if ($booking->return_flight_id && $booking->returnFlight) {
            $returnFlight = $booking->returnFlight;
            $returnCabin = $booking->return_cabin_class ?? $cabin;
            $returnTaken = $returnFlight->getTakenSeatNumbers($returnCabin);

            $retRows = $returnCabin === 'business' ? [1, 2, 3, 4] : range(5, 24);
            $retCols = $returnCabin === 'business' ? ['A', 'C', 'D', 'F'] : ['A', 'B', 'C', 'D', 'E', 'F'];

            $availableRetSeats = [];
            foreach ($retRows as $r) {
                foreach ($retCols as $c) {
                    $s = $r . $c;
                    if (!in_array($s, $returnTaken)) {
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
    }
}
