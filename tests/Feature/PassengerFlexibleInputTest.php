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

class PassengerFlexibleInputTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Airport $origin;
    protected Airport $dest;
    protected Airline $airline;
    protected Flight $flight;
    protected FlightFare $fare;
    protected PaymentMethod $paymentMethod;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::create([
            'name' => 'Traveler User',
            'email' => 'traveler@1tiket.test',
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

        $this->flight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-202',
            'origin_airport_id' => $this->origin->id,
            'destination_airport_id' => $this->dest->id,
            'departure_at' => now()->addDays(2),
            'arrival_at' => now()->addDays(2)->addHours(2),
            'aircraft_type' => 'Boeing 737-800',
            'status' => 'scheduled',
        ]);

        $this->fare = FlightFare::create([
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'price' => 1000000,
            'seats_total' => 150,
        ]);

        $this->paymentMethod = PaymentMethod::create([
            'code' => 'qris',
            'name' => 'QRIS',
            'type' => 'qris',
            'is_active' => true,
            'sort_order' => 1,
        ]);
    }

    public function test_booking_creation_with_null_or_empty_id_number_succeeds(): void
    {
        Sanctum::actingAs($this->user);

        $payload = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Budi Santoso',
            'contact_email' => 'budi@example.com',
            'contact_phone' => '081234567890',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Budi Santoso',
                    'id_number' => null, // Optional NIK
                ],
            ],
        ];

        $response = $this->postJson('/api/bookings', $payload)
            ->assertStatus(201);

        $bookingId = $response->json('booking.id');

        $this->assertDatabaseHas('booking_passengers', [
            'booking_id' => $bookingId,
            'full_name' => 'Budi Santoso',
            'id_number' => null,
        ]);
    }

    public function test_mononym_passenger_single_name_duplicated_for_airline_gds_compliance(): void
    {
        Sanctum::actingAs($this->user);

        $payload = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Suharto',
            'contact_email' => 'suharto@example.com',
            'contact_phone' => '081234567890',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Suharto',
                    'is_mononym' => true,
                    'id_number' => null,
                ],
            ],
        ];

        $response = $this->postJson('/api/bookings', $payload)
            ->assertStatus(201);

        $bookingId = $response->json('booking.id');

        // Single name 'Suharto' must be stored as 'Suharto Suharto'
        $this->assertDatabaseHas('booking_passengers', [
            'booking_id' => $bookingId,
            'full_name' => 'Suharto Suharto',
            'is_mononym' => 1,
        ]);
    }

    public function test_mononym_passenger_multi_word_name_not_duplicated(): void
    {
        Sanctum::actingAs($this->user);

        $payload = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Suharto bin Kromo',
            'contact_email' => 'suharto@example.com',
            'contact_phone' => '081234567890',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Suharto bin Kromo',
                    'is_mononym' => true,
                    'id_number' => null,
                ],
            ],
        ];

        $response = $this->postJson('/api/bookings', $payload)
            ->assertStatus(201);

        $bookingId = $response->json('booking.id');

        // Multi-word name remains 'Suharto bin Kromo'
        $this->assertDatabaseHas('booking_passengers', [
            'booking_id' => $bookingId,
            'full_name' => 'Suharto bin Kromo',
            'is_mononym' => 1,
        ]);
    }

    public function test_non_mononym_passenger_name_left_untouched(): void
    {
        Sanctum::actingAs($this->user);

        $payload = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Habibie',
            'contact_email' => 'habibie@example.com',
            'contact_phone' => '081234567890',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Habibie',
                    'is_mononym' => false,
                    'id_number' => '3171010000000001',
                ],
            ],
        ];

        $response = $this->postJson('/api/bookings', $payload)
            ->assertStatus(201);

        $bookingId = $response->json('booking.id');

        $this->assertDatabaseHas('booking_passengers', [
            'booking_id' => $bookingId,
            'full_name' => 'Habibie',
            'is_mononym' => 0,
        ]);
    }

    public function test_payment_grace_period_keeps_booking_active_within_3_minutes_after_expiry(): void
    {
        Sanctum::actingAs($this->user);

        // Created with expires_at 1 minute in the past (within 3-minute grace period)
        $booking = Booking::create([
            'booking_code' => '1T-GRACE01',
            'user_id' => $this->user->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 1240000,
            'contact_name' => 'Budi Santoso',
            'contact_email' => 'budi@example.com',
            'contact_phone' => '081234567890',
            'status' => 'pending_payment',
            'expires_at' => now()->subMinute(),
        ]);

        Payment::create([
            'booking_id' => $booking->id,
            'payment_method_id' => $this->paymentMethod->id,
            'reference_code' => 'PAY-GRACE01',
            'amount' => 1240000,
            'status' => 'pending',
            'expires_at' => now()->subMinute(),
        ]);

        $response = $this->postJson("/api/orders/{$booking->booking_code}/verify-payment")
            ->assertOk();

        // Should return in_grace_period = true and not be expired
        $this->assertTrue($response->json('in_grace_period'));
        $this->assertNotEquals('expired', $response->json('status'));
        $this->assertGreaterThan(0, $response->json('remaining_seconds'));

        $booking->refresh();
        $this->assertNotEquals('expired', $booking->status);
    }

    public function test_payment_can_be_verified_and_tickets_issued_during_grace_period(): void
    {
        Sanctum::actingAs($this->user);

        // Booking 2 minutes past expiration (still in 3-minute grace period)
        $booking = Booking::create([
            'booking_code' => '1T-GRACE02',
            'user_id' => $this->user->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 1240000,
            'contact_name' => 'Budi Santoso',
            'contact_email' => 'budi@example.com',
            'contact_phone' => '081234567890',
            'status' => 'pending_payment',
            'expires_at' => now()->subMinutes(2),
        ]);

        $pax = BookingPassenger::create([
            'booking_id' => $booking->id,
            'title' => 'Tn',
            'full_name' => 'Budi Santoso',
        ]);

        Payment::create([
            'booking_id' => $booking->id,
            'payment_method_id' => $this->paymentMethod->id,
            'reference_code' => 'PAY-GRACE02',
            'amount' => 1240000,
            'status' => 'pending',
            'expires_at' => now()->subMinutes(2),
        ]);

        // Verify with simulate / force flag
        $response = $this->postJson("/api/orders/{$booking->booking_code}/verify-payment", [
            'simulate' => true,
        ])
            ->assertOk();

        $this->assertEquals('paid', $response->json('status'));
        $this->assertTrue($response->json('verified'));

        $booking->refresh();
        $pax->refresh();

        $this->assertEquals('paid', $booking->status);
        $this->assertNotNull($pax->ticket_number);
        $this->assertStringStartsWith('1T-', $pax->ticket_number);
    }

    public function test_booking_expires_after_grace_period_window_elapses(): void
    {
        Sanctum::actingAs($this->user);

        // Booking 4 minutes past expiration (exceeds 3-minute grace window)
        $booking = Booking::create([
            'booking_code' => '1T-GRACE03',
            'user_id' => $this->user->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 1240000,
            'contact_name' => 'Budi Santoso',
            'contact_email' => 'budi@example.com',
            'contact_phone' => '081234567890',
            'status' => 'pending_payment',
            'expires_at' => now()->subMinutes(4),
        ]);

        $response = $this->postJson("/api/orders/{$booking->booking_code}/verify-payment")
            ->assertStatus(400);

        $this->assertEquals('expired', $response->json('status'));

        $booking->refresh();
        $this->assertEquals('expired', $booking->status);
    }

    public function test_flight_seats_remain_reserved_during_grace_period(): void
    {
        // Out of 150 seats, create 1 active booking in grace period (seat 14A)
        $booking = Booking::create([
            'booking_code' => '1T-SEAT-LOCK',
            'user_id' => $this->user->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 1240000,
            'contact_name' => 'Budi Santoso',
            'contact_email' => 'budi@example.com',
            'contact_phone' => '081234567890',
            'status' => 'pending_payment',
            'expires_at' => now()->subMinutes(1), // In grace period
        ]);

        BookingPassenger::create([
            'booking_id' => $booking->id,
            'title' => 'Tn',
            'full_name' => 'Budi Santoso',
            'seat_number' => '14A',
        ]);

        // Seat 14A must still be taken
        $taken = $this->flight->getTakenSeatNumbers('economy');
        $this->assertContains('14A', $taken);

        // Now move expires_at to 5 minutes ago and call checkAndExpire()
        $booking->expires_at = now()->subMinutes(5);
        $booking->save();
        $booking->checkAndExpire();

        // Now seat 14A should be released
        $takenAfterExpire = $this->flight->getTakenSeatNumbers('economy');
        $this->assertNotContains('14A', $takenAfterExpire);
    }
}
