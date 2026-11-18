<?php

namespace Tests\Feature;

use App\Models\Airline;
use App\Models\Airport;
use App\Models\Booking;
use App\Models\BookingPassenger;
use App\Models\Flight;
use App\Models\FlightFare;
use App\Models\Payment;
use App\Models\PaymentMethod;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ChallengerVerificationTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Airport $origin;
    protected Airport $dest;
    protected Airline $airline;
    protected Flight $flight;
    protected Flight $returnFlight;
    protected FlightFare $fare;
    protected FlightFare $returnFare;
    protected PaymentMethod $paymentMethod;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::create([
            'name' => 'Challenger Tester',
            'email' => 'challenger@1tiket.test',
            'phone' => '081234567890',
            'password' => bcrypt('password'),
            'role' => 'customer',
        ]);

        $this->origin = Airport::create([
            'iata_code' => 'CGK',
            'name' => 'Soekarno-Hatta',
            'city' => 'Jakarta',
            'timezone' => 'Asia/Jakarta',
            'latitude' => -6.1275,
            'longitude' => 106.6537,
        ]);

        $this->dest = Airport::create([
            'iata_code' => 'DPS',
            'name' => 'Ngurah Rai',
            'city' => 'Denpasar',
            'timezone' => 'Asia/Makassar',
            'latitude' => -8.7482,
            'longitude' => 115.1672,
        ]);

        $this->airline = Airline::create([
            'code' => 'GA',
            'name' => 'Garuda Indonesia',
            'brand_color' => '#0E2A47',
        ]);

        // Outbound Flight
        $this->flight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-101',
            'origin_airport_id' => $this->origin->id,
            'destination_airport_id' => $this->dest->id,
            'departure_at' => now()->addDays(3),
            'arrival_at' => now()->addDays(3)->addHours(2),
            'aircraft_type' => 'Boeing 737-800',
            'status' => 'scheduled',
        ]);

        $this->fare = FlightFare::create([
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'price' => 1000000,
            'seats_total' => 10, // Small capacity to easily test capacity lock
        ]);

        // Return Flight
        $this->returnFlight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-102',
            'origin_airport_id' => $this->dest->id,
            'destination_airport_id' => $this->origin->id,
            'departure_at' => now()->addDays(5),
            'arrival_at' => now()->addDays(5)->addHours(2),
            'aircraft_type' => 'Boeing 737-800',
            'status' => 'scheduled',
        ]);

        $this->returnFare = FlightFare::create([
            'flight_id' => $this->returnFlight->id,
            'cabin_class' => 'economy',
            'price' => 1200000,
            'seats_total' => 10,
        ]);

        $this->paymentMethod = PaymentMethod::create([
            'code' => 'qris',
            'name' => 'QRIS',
            'type' => 'qris',
            'is_active' => true,
            'sort_order' => 1,
        ]);
    }

    /**
     * 1. CHALLENGE: checkAndExpire state progression across boundary moments
     */
    public function test_check_and_expire_lifecycle_boundaries(): void
    {
        $booking = Booking::create([
            'booking_code' => '1T-TEST01',
            'user_id' => $this->user->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'total_amount' => 1240000,
            'contact_name' => 'Test User',
            'contact_email' => 'test@example.com',
            'contact_phone' => '081234567890',
            'status' => 'pending_payment',
            'expires_at' => now()->addMinutes(15),
        ]);

        // Case A: Before expiration -> remains pending_payment
        $expired = $booking->checkAndExpire();
        $this->assertFalse($expired);
        $this->assertEquals('pending_payment', $booking->fresh()->status);

        // Case B: Exactly at / slightly after expires_at (within 3 min grace window) -> transitions to grace_period
        $booking->expires_at = now()->subSeconds(30);
        $booking->save();

        $expired = $booking->checkAndExpire();
        $this->assertFalse($expired); // Returns false because still in grace period
        $this->assertEquals('grace_period', $booking->fresh()->status);

        // Case C: While in grace_period and still within 3 minutes -> stays in grace_period
        $booking->expires_at = now()->subMinutes(2);
        $booking->save();

        $expired = $booking->checkAndExpire();
        $this->assertFalse($expired);
        $this->assertEquals('grace_period', $booking->fresh()->status);

        // Case D: Grace window elapsed (> 3 minutes past expires_at) -> transitions to expired and returns true
        $booking->expires_at = now()->subMinutes(4);
        $booking->save();

        $expired = $booking->checkAndExpire();
        $this->assertTrue($expired);
        $this->assertEquals('expired', $booking->fresh()->status);

        // Case E: If already paid, checkAndExpire does nothing
        $booking->status = 'paid';
        $booking->save();

        $expired = $booking->checkAndExpire();
        $this->assertFalse($expired);
        $this->assertEquals('paid', $booking->fresh()->status);

        // Case F: If already cancelled, checkAndExpire does nothing
        $booking->status = 'cancelled';
        $booking->save();

        $expired = $booking->checkAndExpire();
        $this->assertFalse($expired);
        $this->assertEquals('cancelled', $booking->fresh()->status);
    }

    /**
     * 2. CHALLENGE: Payment simulation behavior under pending, grace_period, and expired
     */
    public function test_payment_simulation_under_different_booking_states(): void
    {
        Sanctum::actingAs($this->user);

        // Sub-test 1: Payment simulation during grace period should SUCCEED and issue tickets
        $bookingGrace = Booking::create([
            'booking_code' => '1T-SIMGRACE',
            'user_id' => $this->user->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'total_amount' => 1240000,
            'contact_name' => 'Grace User',
            'contact_email' => 'grace@example.com',
            'contact_phone' => '081234567890',
            'status' => 'pending_payment',
            'expires_at' => now()->subMinutes(2), // In grace period
        ]);

        $passengerGrace = BookingPassenger::create([
            'booking_id' => $bookingGrace->id,
            'title' => 'Tn',
            'full_name' => 'Budi Santoso',
            'seat_number' => '10A',
        ]);

        $paymentGrace = Payment::create([
            'booking_id' => $bookingGrace->id,
            'payment_method_id' => $this->paymentMethod->id,
            'reference_code' => 'PAY-SIMGRACE',
            'amount' => 1240000,
            'status' => 'pending',
            'expires_at' => now()->subMinutes(2),
        ]);

        $response = $this->postJson("/api/payments/{$paymentGrace->reference_code}/simulate", [
            'action' => 'success',
        ])->assertOk();

        $this->assertEquals('success', $response->json('status'));
        $this->assertEquals('paid', $bookingGrace->fresh()->status);
        $this->assertNotNull($passengerGrace->fresh()->ticket_number);

        // Sub-test 2: Payment simulation when expired should FAIL with HTTP 400
        $bookingExpired = Booking::create([
            'booking_code' => '1T-SIMEXP',
            'user_id' => $this->user->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'total_amount' => 1240000,
            'contact_name' => 'Expired User',
            'contact_email' => 'expired@example.com',
            'contact_phone' => '081234567890',
            'status' => 'pending_payment',
            'expires_at' => now()->subMinutes(5), // Passed grace window
        ]);

        $paymentExpired = Payment::create([
            'booking_id' => $bookingExpired->id,
            'payment_method_id' => $this->paymentMethod->id,
            'reference_code' => 'PAY-SIMEXP',
            'amount' => 1240000,
            'status' => 'pending',
            'expires_at' => now()->subMinutes(5),
        ]);

        $responseExpired = $this->postJson("/api/payments/{$paymentExpired->reference_code}/simulate", [
            'action' => 'success',
        ])->assertStatus(400);

        $this->assertEquals('expired', $bookingExpired->fresh()->status);
        $this->assertEquals('expired', $paymentExpired->fresh()->status);
    }

    /**
     * 3. CHALLENGE: Seat lock during 3-minute grace window prevents double-booking
     */
    public function test_seat_cannot_be_double_booked_during_grace_period(): void
    {
        // User A books seat 12A
        $bookingA = Booking::create([
            'booking_code' => '1T-USER-A',
            'user_id' => $this->user->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'total_amount' => 1240000,
            'contact_name' => 'User A',
            'contact_email' => 'usera@example.com',
            'contact_phone' => '081234567890',
            'status' => 'pending_payment',
            'expires_at' => now()->subMinutes(1), // 1 minute into grace period
        ]);

        BookingPassenger::create([
            'booking_id' => $bookingA->id,
            'title' => 'Tn',
            'full_name' => 'User A Pax',
            'seat_number' => '12A',
        ]);

        // User B tries to book seat 12A while User A is in grace period
        $userB = User::create([
            'name' => 'User B',
            'email' => 'userb@1tiket.test',
            'phone' => '089876543210',
            'password' => bcrypt('password'),
            'role' => 'customer',
        ]);

        Sanctum::actingAs($userB);

        $payloadB = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'User B',
            'contact_email' => 'userb@example.com',
            'contact_phone' => '089876543210',
            'passengers' => [
                [
                    'title' => 'Ny',
                    'full_name' => 'User B Pax',
                    'seat_number' => '12A', // Same seat!
                ],
            ],
        ];

        // Should be REJECTED with 422 because seat 12A is locked during User A's grace period
        $response = $this->postJson('/api/bookings', $payloadB)
            ->assertStatus(422)
            ->assertJsonValidationErrors(['seat_number']);

        $this->assertStringContainsString('12A', $response->json('errors.seat_number.0'));

        // Now advance time so User A's booking is 4 minutes past expiry (> 3 min grace window)
        $bookingA->expires_at = now()->subMinutes(4);
        $bookingA->save();
        $bookingA->checkAndExpire();

        // User B tries to book seat 12A again -> Should now SUCCEED
        $responseSuccess = $this->postJson('/api/bookings', $payloadB)
            ->assertStatus(201);

        $this->assertEquals('12A', $responseSuccess->json('booking.passengers.0.seat_number'));
    }

    /**
     * 4. CHALLENGE: Mononym passenger name edge cases
     */
    public function test_mononym_passenger_edge_cases(): void
    {
        Sanctum::actingAs($this->user);

        // Case A: Single word mononym with leading/trailing spaces "  Suharto  "
        $payloadA = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Suharto Contact',
            'contact_email' => 'suharto@example.com',
            'contact_phone' => '081234567890',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => '  Suharto  ',
                    'is_mononym' => true,
                ],
            ],
        ];

        $respA = $this->postJson('/api/bookings', $payloadA)->assertStatus(201);
        $this->assertEquals('Suharto Suharto', $respA->json('booking.passengers.0.full_name'));

        // Case B: Non-mononym single word "Habibie" (is_mononym = false) should NOT duplicate
        $payloadB = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Habibie Contact',
            'contact_email' => 'habibie@example.com',
            'contact_phone' => '081234567890',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Habibie',
                    'is_mononym' => false,
                ],
            ],
        ];

        $respB = $this->postJson('/api/bookings', $payloadB)->assertStatus(201);
        $this->assertEquals('Habibie', $respB->json('booking.passengers.0.full_name'));

        // Case C: Multi-word mononym "Suharto bin Kromo" should NOT duplicate
        $payloadC = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Suharto Contact',
            'contact_email' => 'suharto2@example.com',
            'contact_phone' => '081234567890',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Suharto bin Kromo',
                    'is_mononym' => true,
                ],
            ],
        ];

        $respC = $this->postJson('/api/bookings', $payloadC)->assertStatus(201);
        $this->assertEquals('Suharto bin Kromo', $respC->json('booking.passengers.0.full_name'));
    }

    /**
     * 5. CHALLENGE: Return flight seat lock during round-trip booking grace window
     */
    public function test_round_trip_return_flight_seat_lock(): void
    {
        // Create a round trip booking where User A selects seat 15C on the return flight
        $booking = Booking::create([
            'booking_code' => '1T-ROUNDTRIP',
            'user_id' => $this->user->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'round_trip',
            'return_flight_id' => $this->returnFlight->id,
            'return_cabin_class' => 'economy',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'return_unit_price' => 1200000,
            'total_amount' => 2480000,
            'contact_name' => 'Round User',
            'contact_email' => 'round@example.com',
            'contact_phone' => '081234567890',
            'status' => 'pending_payment',
            'expires_at' => now()->subMinutes(1), // In grace period
        ]);

        BookingPassenger::create([
            'booking_id' => $booking->id,
            'title' => 'Tn',
            'full_name' => 'Round User Pax',
            'seat_number' => '15A',
            'return_seat_number' => '15C',
        ]);

        // Check if return flight recognizes 15C as taken
        $returnTakenSeats = $this->returnFlight->getTakenSeatNumbers('economy');
        $returnTakenCount = $this->returnFlight->getSeatsTakenCount('economy');

        $this->assertContains('15C', $returnTakenSeats, 'Return flight must recognize return_seat_number as taken during active/grace period!');
        $this->assertEquals(1, $returnTakenCount, 'Return flight taken seat count must include round-trip passengers!');
    }

    /**
     * 6. VULNERABILITY PROOF: Double booking of return flight seat via POST /api/bookings
     */
    public function test_vulnerability_double_booking_on_return_flight_via_api(): void
    {
        Sanctum::actingAs($this->user);

        // Step 1: User A books round-trip with seat 12B on the return flight (GA-102)
        $payloadA = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'round_trip',
            'return_flight_id' => $this->returnFlight->id,
            'return_cabin_class' => 'economy',
            'contact_name' => 'User A',
            'contact_email' => 'usera@example.com',
            'contact_phone' => '081234567890',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Passenger One',
                    'seat_number' => '10A',
                    'return_seat_number' => '12B',
                ],
            ],
        ];

        $respA = $this->postJson('/api/bookings', $payloadA)->assertStatus(201);
        $this->assertEquals('12B', $respA->json('booking.passengers.0.return_seat_number'));

        // Step 2: User B attempts to book Flight GA-102 with the EXACT same seat 12B
        $userB = User::create([
            'name' => 'User B',
            'email' => 'userb@1tiket.test',
            'phone' => '089876543210',
            'password' => bcrypt('password'),
            'role' => 'customer',
        ]);

        Sanctum::actingAs($userB);

        $payloadB = [
            'flight_id' => $this->returnFlight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'User B',
            'contact_email' => 'userb@example.com',
            'contact_phone' => '089876543210',
            'passengers' => [
                [
                    'title' => 'Ny',
                    'full_name' => 'Passenger Two',
                    'seat_number' => '12B', // Conflicting seat on GA-102!
                ],
            ],
        ];

        $respB = $this->postJson('/api/bookings', $payloadB);

        // EXPECTATION IN A BUG-FREE SYSTEM:
        // Must reject with 422: "Kursi 12B pada penerbangan pergi sudah dipilih. Silakan pilih kursi lain."
        //
        // EMPIRICAL REALITY WITH BUG:
        // Because GA-102's getTakenSeatNumbers() does not check return_seat_number from return bookings,
        // it returns 201 Created and DOUBLE-BOOKS SEAT 12B!
        $respB->assertStatus(422); // This assertion WILL FAIL due to the bug!
    }

    /**
     * 7. VULNERABILITY PROOF: Payment simulation on cancelled booking
     */
    public function test_vulnerability_simulate_payment_on_cancelled_booking(): void
    {
        Sanctum::actingAs($this->user);

        $booking = Booking::create([
            'booking_code' => '1T-CANCELLED',
            'user_id' => $this->user->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'total_amount' => 1240000,
            'contact_name' => 'Cancel User',
            'contact_email' => 'cancel@example.com',
            'contact_phone' => '081234567890',
            'status' => 'cancelled', // Cancelled booking!
            'expires_at' => now()->addMinutes(15),
        ]);

        $pax = BookingPassenger::create([
            'booking_id' => $booking->id,
            'title' => 'Tn',
            'full_name' => 'Cancelled Pax',
            'seat_number' => '10A',
        ]);

        $payment = Payment::create([
            'booking_id' => $booking->id,
            'payment_method_id' => $this->paymentMethod->id,
            'reference_code' => 'PAY-CANCELLED',
            'amount' => 1240000,
            'status' => 'failed',
            'expires_at' => now()->addMinutes(15),
        ]);

        // Attempting to simulate success on a CANCELLED booking
        $resp = $this->postJson("/api/payments/{$payment->reference_code}/simulate", [
            'action' => 'success',
        ]);

        // In a secure system, simulating payment on a cancelled booking MUST be rejected (e.g. 400 or 422)
        $resp->assertStatus(400);
    }
}
