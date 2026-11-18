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
use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ChallengerM1StressTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected User $customerUserA;
    protected User $customerUserB;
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

        $this->adminUser = User::create([
            'name' => 'Admin Challenger',
            'email' => 'admin.challenger@1tiket.test',
            'phone' => '081200000001',
            'password' => bcrypt('AdminPass123!'),
            'role' => 'admin',
        ]);

        $this->customerUserA = User::create([
            'name' => 'Customer A',
            'email' => 'customera@1tiket.test',
            'phone' => '081200000002',
            'password' => bcrypt('CustPass123!'),
            'role' => 'customer',
        ]);

        $this->customerUserB = User::create([
            'name' => 'Customer B',
            'email' => 'customerb@1tiket.test',
            'phone' => '081200000003',
            'password' => bcrypt('CustPass123!'),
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
            'flight_number' => 'GA-999',
            'origin_airport_id' => $this->origin->id,
            'destination_airport_id' => $this->dest->id,
            'departure_at' => now()->addDays(5)->setTime(9, 0),
            'arrival_at' => now()->addDays(5)->setTime(11, 30),
            'aircraft_type' => 'Boeing 737-800',
            'status' => 'scheduled',
        ]);

        $this->fare = FlightFare::create([
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'price' => 1000000,
            'seats_total' => 150,
            'seat_fee_standard' => 0,
            'seat_fee_premium' => 35000,
        ]);

        $this->returnFlight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-998',
            'origin_airport_id' => $this->dest->id,
            'destination_airport_id' => $this->origin->id,
            'departure_at' => now()->addDays(8)->setTime(15, 0),
            'arrival_at' => now()->addDays(8)->setTime(17, 30),
            'aircraft_type' => 'Boeing 737-800',
            'status' => 'scheduled',
        ]);

        $this->returnFare = FlightFare::create([
            'flight_id' => $this->returnFlight->id,
            'cabin_class' => 'economy',
            'price' => 1200000,
            'seats_total' => 150,
            'seat_fee_standard' => 0,
            'seat_fee_premium' => 35000,
        ]);

        $this->paymentMethod = PaymentMethod::create([
            'code' => 'qris',
            'name' => 'QRIS',
            'type' => 'qris',
            'is_active' => true,
            'sort_order' => 1,
        ]);
    }

    // ==========================================
    // 1. SECURITY & BOUNDARY ATTACKS
    // ==========================================

    public function test_malformed_and_tampered_bearer_tokens_are_strictly_rejected(): void
    {
        // Malformed token strings
        $malformedHeaders = [
            ['Authorization' => 'Bearer invalid_random_token_123'],
            ['Authorization' => 'Bearer 999999|tampered_hash_string_xyz'],
            ['Authorization' => 'Bearer '],
            ['Authorization' => 'Basic dXNlcjpwYXNzd29yZA=='],
            ['Authorization' => "Bearer ' OR '1'='1"],
        ];

        foreach ($malformedHeaders as $header) {
            // Admin endpoint
            $this->withHeaders($header)
                ->getJson('/api/admin/stats')
                ->assertUnauthorized();

            $this->withHeaders($header)
                ->getJson('/api/admin/flights')
                ->assertUnauthorized();

            $this->withHeaders($header)
                ->getJson('/api/admin/bookings')
                ->assertUnauthorized();

            // Customer protected endpoint
            $this->withHeaders($header)
                ->getJson('/api/me')
                ->assertUnauthorized();

            $this->withHeaders($header)
                ->getJson('/api/bookings')
                ->assertUnauthorized();
        }
    }

    public function test_role_tampering_during_registration_is_blocked(): void
    {
        // Attempt privilege escalation during self-registration
        $payload = [
            'name' => 'Injected Admin',
            'email' => 'attacker@exploit.test',
            'password' => 'attacker_pass',
            'role' => 'admin', // Malicious attempt to escalate role
        ];

        $res = $this->postJson('/api/register', $payload)->assertCreated();
        $token = $res->json('token');
        $user = $res->json('user');

        // Verify the database forcefully stored 'customer'
        $this->assertEquals('customer', $user['role']);
        $this->assertDatabaseHas('users', [
            'email' => 'attacker@exploit.test',
            'role' => 'customer',
        ]);

        // Attempt to access admin routes with this token
        $this->withHeaders(['Authorization' => "Bearer {$token}"])
            ->getJson('/api/admin/stats')
            ->assertForbidden()
            ->assertJson(['message' => 'Akses ditolak. Rute ini hanya dapat diakses oleh Administrator.']);
    }

    public function test_cross_customer_unauthorized_access_is_forbidden(): void
    {
        // Customer A creates a private booking
        Sanctum::actingAs($this->customerUserA);

        $payload = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Customer A',
            'contact_email' => 'customera@1tiket.test',
            'contact_phone' => '081200000002',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Customer A Passenger',
                    'id_number' => '3171000000000001',
                ],
            ],
        ];

        $createRes = $this->postJson('/api/bookings', $payload)->assertCreated();
        $bookingCode = $createRes->json('booking.booking_code');

        // Customer B attempts to access Customer A's price-breakdown
        Sanctum::actingAs($this->customerUserB);

        $this->getJson("/api/bookings/{$bookingCode}/price-breakdown")
            ->assertForbidden()
            ->assertJson(['message' => 'Akses ditolak.']);

        // Customer B attempts to verify payment on Customer A's booking
        $this->postJson("/api/bookings/{$bookingCode}/verify-payment", ['simulate' => true])
            ->assertForbidden()
            ->assertJson(['message' => 'Akses ditolak.']);

        // Customer B attempts to cancel Customer A's booking
        $this->postJson("/api/bookings/{$bookingCode}/cancel")
            ->assertNotFound();

        // But Administrator CAN access Customer A's price-breakdown
        Sanctum::actingAs($this->adminUser);
        $this->getJson("/api/bookings/{$bookingCode}/price-breakdown")
            ->assertOk()
            ->assertJsonPath('booking_code', $bookingCode);
    }

    // ==========================================
    // 2. PM 20/2019 EXTREME VALUE STRESS TESTS
    // ==========================================

    public function test_pm20_extreme_massive_fare_calculation(): void
    {
        Sanctum::actingAs($this->customerUserA);

        // Create high-fare luxury flight
        $luxuryFlight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-VIP1',
            'origin_airport_id' => $this->origin->id,
            'destination_airport_id' => $this->dest->id,
            'departure_at' => now()->addDays(10)->setTime(10, 0),
            'arrival_at' => now()->addDays(10)->setTime(12, 0),
            'aircraft_type' => 'Boeing 777-300ER',
            'status' => 'scheduled',
        ]);

        $luxuryFare = FlightFare::create([
            'flight_id' => $luxuryFlight->id,
            'cabin_class' => 'economy',
            'price' => 100000000, // 100 Million IDR base fare per seat
            'seats_total' => 50,
            'seat_fee_standard' => 0,
            'seat_fee_premium' => 35000,
        ]);

        $luxuryReturnFlight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-VIP2',
            'origin_airport_id' => $this->dest->id,
            'destination_airport_id' => $this->origin->id,
            'departure_at' => now()->addDays(14)->setTime(16, 0),
            'arrival_at' => now()->addDays(14)->setTime(18, 0),
            'aircraft_type' => 'Boeing 777-300ER',
            'status' => 'scheduled',
        ]);

        $luxuryReturnFare = FlightFare::create([
            'flight_id' => $luxuryReturnFlight->id,
            'cabin_class' => 'economy',
            'price' => 100000000, // 100 Million IDR base fare per seat
            'seats_total' => 50,
            'seat_fee_standard' => 0,
            'seat_fee_premium' => 35000,
        ]);

        // 5 Passengers, Round Trip:
        // Outbound base: 100.000.000 * 5 = 500.000.000
        // Return base:   100.000.000 * 5 = 500.000.000
        // Total Base = 1.000.000.000 (1 Milyar Rupiah)
        // Legs: 2
        // PJP2U: 100.000 * 5 pax * 2 legs = 1.000.000
        // IWJR: 5.000 * 5 pax * 2 legs = 50.000
        // PPN 11%: round(1.000.000.000 * 0.11) = 110.000.000
        // Service fee: 25.000
        // All 5 passengers select Exit Row 14 (35.000 * 5 outbound + 35.000 * 5 return = 350.000)
        // Grand Total = 1.000.000.000 + 1.000.000 + 50.000 + 110.000.000 + 25.000 + 350.000 = 1.111.425.000

        $payload = [
            'flight_id' => $luxuryFlight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'round_trip',
            'return_flight_id' => $luxuryReturnFlight->id,
            'return_cabin_class' => 'economy',
            'contact_name' => 'Sultan Andara',
            'contact_email' => 'sultan@andara.test',
            'contact_phone' => '08119999999',
            'passengers' => [
                ['title' => 'Tn', 'full_name' => 'Pax Satu', 'seat_number' => '14A', 'return_seat_number' => '14A'],
                ['title' => 'Ny', 'full_name' => 'Pax Dua', 'seat_number' => '14B', 'return_seat_number' => '14B'],
                ['title' => 'Nn', 'full_name' => 'Pax Tiga', 'seat_number' => '14C', 'return_seat_number' => '14C'],
                ['title' => 'Tn', 'full_name' => 'Pax Empat', 'seat_number' => '14D', 'return_seat_number' => '14D'],
                ['title' => 'Ny', 'full_name' => 'Pax Lima', 'seat_number' => '14E', 'return_seat_number' => '14E'],
            ],
        ];

        $response = $this->postJson('/api/bookings', $payload)->assertCreated();
        $booking = $response->json('booking');

        $this->assertEquals(1111425000, $booking['total_amount']);

        $breakdown = $booking['fare_breakdown'];
        $this->assertEquals(1000000000, $breakdown['base_fare']);
        $this->assertEquals(1000000, $breakdown['pjp2u']);
        $this->assertEquals(50000, $breakdown['iwjr']);
        $this->assertEquals(110000000, $breakdown['ppn_11']);
        $this->assertEquals(25000, $breakdown['service_fee']);
        $this->assertEquals(350000, $breakdown['seat_fees']);
        $this->assertEquals(1111425000, $breakdown['grand_total']);
    }

    public function test_pm20_zero_base_fare_flight(): void
    {
        Sanctum::actingAs($this->customerUserA);

        // Promo Rp 0 Base Fare Flight
        $promoFlight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-FREE',
            'origin_airport_id' => $this->origin->id,
            'destination_airport_id' => $this->dest->id,
            'departure_at' => now()->addDays(3)->setTime(6, 0),
            'arrival_at' => now()->addDays(3)->setTime(8, 0),
            'aircraft_type' => 'Boeing 737-800',
            'status' => 'scheduled',
        ]);

        FlightFare::create([
            'flight_id' => $promoFlight->id,
            'cabin_class' => 'economy',
            'price' => 0, // Rp 0 Base Fare
            'seats_total' => 20,
            'seat_fee_standard' => 0,
            'seat_fee_premium' => 35000,
        ]);

        // Base: 0
        // PJP2U: 100.000
        // IWJR: 5.000
        // PPN 11%: 0
        // Service fee: 25.000
        // Grand total: 130.000

        $payload = [
            'flight_id' => $promoFlight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Budi Promo',
            'contact_email' => 'budi.promo@example.com',
            'contact_phone' => '081234567890',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Budi Promo',
                ],
            ],
        ];

        $response = $this->postJson('/api/bookings', $payload)->assertCreated();
        $booking = $response->json('booking');

        $this->assertEquals(130000, $booking['total_amount']);
        $this->assertEquals(0, $booking['fare_breakdown']['base_fare']);
        $this->assertEquals(100000, $booking['fare_breakdown']['pjp2u']);
        $this->assertEquals(5000, $booking['fare_breakdown']['iwjr']);
        $this->assertEquals(0, $booking['fare_breakdown']['ppn_11']);
        $this->assertEquals(25000, $booking['fare_breakdown']['service_fee']);
        $this->assertEquals(130000, $booking['fare_breakdown']['grand_total']);
    }

    public function test_pm20_voucher_discount_cannot_exceed_base_fare_nor_produce_negative_total(): void
    {
        Sanctum::actingAs($this->customerUserA);

        // Voucher with massive 10.000.000 IDR discount
        Voucher::create([
            'code' => 'SUPER10JT',
            'name' => 'Diskon 10 Juta',
            'discount_type' => 'fixed',
            'discount_value' => 10000000,
            'min_spend' => 100000,
            'is_active' => true,
            'quota' => 50,
            'used_count' => 0,
        ]);

        $payload = [
            'flight_id' => $this->flight->id, // base fare = 1.000.000
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'voucher_code' => 'SUPER10JT',
            'contact_name' => 'Budi Hemat',
            'contact_email' => 'budi.hemat@example.com',
            'contact_phone' => '081234567890',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Budi Hemat',
                ],
            ],
        ];

        $response = $this->postJson('/api/bookings', $payload)->assertCreated();
        $booking = $response->json('booking');

        // Discount must be capped at base_fare (1.000.000)
        $this->assertEquals(1000000, $booking['fare_breakdown']['discount_total']);

        // The user must still pay mandatory fees:
        // PJP2U (100.000) + IWJR (5.000) + PPN 11% of base (110.000) + Service fee (25.000) = 240.000
        $this->assertEquals(240000, $booking['total_amount']);
        $this->assertEquals(240000, $booking['fare_breakdown']['grand_total']);
        $this->assertGreaterThanOrEqual(0, $booking['total_amount']);
    }

    public function test_passenger_array_limits_enforced(): void
    {
        Sanctum::actingAs($this->customerUserA);

        // 6 Passengers attempt (limit is max:5)
        $sixPax = [];
        for ($i = 1; $i <= 6; $i++) {
            $sixPax[] = [
                'title' => 'Tn',
                'full_name' => "Penumpang Ke {$i}",
            ];
        }

        $payload = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Kontak Rombongan',
            'contact_email' => 'rombongan@example.com',
            'contact_phone' => '081234567890',
            'passengers' => $sixPax,
        ];

        $this->postJson('/api/bookings', $payload)
            ->assertStatus(422)
            ->assertJsonValidationErrors(['passengers']);
    }

    // ==========================================
    // 3. CONCURRENCY & IDEMPOTENCY HARNESS
    // ==========================================

    public function test_admin_manual_verification_triple_repeat_is_strictly_idempotent(): void
    {
        Sanctum::actingAs($this->adminUser);

        // Create booking in pending_payment status
        $booking = Booking::create([
            'booking_code' => '1T-IDEMP01',
            'user_id' => $this->customerUserA->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 2,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 2455000,
            'contact_name' => 'Hendro Broto',
            'contact_email' => 'hendro@example.com',
            'contact_phone' => '081234567888',
            'status' => 'pending_payment',
            'expires_at' => now()->addMinutes(15),
        ]);

        $pax1 = BookingPassenger::create([
            'booking_id' => $booking->id,
            'title' => 'Tn',
            'full_name' => 'Hendro Broto',
            'seat_number' => null,
            'ticket_number' => null,
        ]);

        $pax2 = BookingPassenger::create([
            'booking_id' => $booking->id,
            'title' => 'Ny',
            'full_name' => 'Dewi Broto',
            'seat_number' => null,
            'ticket_number' => null,
        ]);

        Payment::create([
            'booking_id' => $booking->id,
            'payment_method_id' => $this->paymentMethod->id,
            'reference_code' => 'PAY-IDEMP01',
            'amount' => 2455000,
            'status' => 'pending',
            'expires_at' => now()->addMinutes(15),
        ]);

        // --- Call 1: First Verification ---
        $res1 = $this->postJson("/api/admin/bookings/{$booking->booking_code}/verify-manual")
            ->assertOk();

        $booking->refresh();
        $pax1->refresh();
        $pax2->refresh();

        $this->assertEquals('paid', $booking->status);
        $assignedSeat1 = $pax1->seat_number;
        $assignedSeat2 = $pax2->seat_number;
        $ticket1 = $pax1->ticket_number;
        $ticket2 = $pax2->ticket_number;

        $this->assertNotNull($assignedSeat1);
        $this->assertNotNull($ticket1);
        $this->assertStringStartsWith('1T-', $ticket1);

        // --- Call 2: Second Verification (Immediate Repeat) ---
        $res2 = $this->postJson("/api/admin/bookings/{$booking->booking_code}/verify-manual")
            ->assertOk()
            ->assertJson(['message' => 'Pesanan ini sudah berstatus LUNAS.']);

        $booking->refresh();
        $pax1->refresh();
        $pax2->refresh();

        // Must remain exactly identical
        $this->assertEquals('paid', $booking->status);
        $this->assertEquals($assignedSeat1, $pax1->seat_number, 'Seat 1 must not mutate on repeat verification');
        $this->assertEquals($assignedSeat2, $pax2->seat_number, 'Seat 2 must not mutate on repeat verification');
        $this->assertEquals($ticket1, $pax1->ticket_number, 'Ticket 1 must not mutate on repeat verification');
        $this->assertEquals($ticket2, $pax2->ticket_number, 'Ticket 2 must not mutate on repeat verification');

        // --- Call 3: Third Verification ---
        $res3 = $this->postJson("/api/admin/bookings/{$booking->booking_code}/verify-manual")
            ->assertOk()
            ->assertJson(['message' => 'Pesanan ini sudah berstatus LUNAS.']);

        $booking->refresh();
        $pax1->refresh();
        $pax2->refresh();

        $this->assertEquals($assignedSeat1, $pax1->seat_number);
        $this->assertEquals($ticket1, $pax1->ticket_number);

        // Verify no duplicate payment records were generated
        $this->assertEquals(1, Payment::where('booking_id', $booking->id)->count());
    }

    public function test_concurrent_seat_collision_rejection(): void
    {
        // Customer A books seat 14A
        Sanctum::actingAs($this->customerUserA);

        $payloadA = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Customer A',
            'contact_email' => 'customera@1tiket.test',
            'contact_phone' => '081200000002',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Passenger A',
                    'seat_number' => '14A',
                ],
            ],
        ];

        $this->postJson('/api/bookings', $payloadA)->assertCreated();

        // Customer B tries to book the same seat 14A while Customer A's booking is active
        Sanctum::actingAs($this->customerUserB);

        $payloadB = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Customer B',
            'contact_email' => 'customerb@1tiket.test',
            'contact_phone' => '081200000003',
            'passengers' => [
                [
                    'title' => 'Ny',
                    'full_name' => 'Passenger B',
                    'seat_number' => '14A', // Conflict!
                ],
            ],
        ];

        $resB = $this->postJson('/api/bookings', $payloadB)
            ->assertStatus(422)
            ->assertJsonValidationErrors(['seat_number']);

        $this->assertStringContainsString('sudah dipilih', $resB->json('errors.seat_number.0'));
    }

    public function test_customer_verify_payment_idempotency_during_grace_period_and_after(): void
    {
        Sanctum::actingAs($this->customerUserA);

        $booking = Booking::create([
            'booking_code' => '1T-CUSTVERIF',
            'user_id' => $this->customerUserA->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 1240000,
            'contact_name' => 'Customer A',
            'contact_email' => 'customera@1tiket.test',
            'contact_phone' => '081200000002',
            'status' => 'pending_payment',
            'expires_at' => now()->addMinutes(1),
        ]);

        $pax = BookingPassenger::create([
            'booking_id' => $booking->id,
            'title' => 'Tn',
            'full_name' => 'Customer A',
        ]);

        $payment = Payment::create([
            'booking_id' => $booking->id,
            'payment_method_id' => $this->paymentMethod->id,
            'reference_code' => 'PAY-CUSTVERIF',
            'amount' => 1240000,
            'status' => 'pending',
            'expires_at' => now()->addMinutes(1),
        ]);

        // First verification with force/simulate = true
        $res1 = $this->postJson("/api/bookings/{$booking->booking_code}/verify-payment", ['force' => true])
            ->assertOk()
            ->assertJsonPath('status', 'paid')
            ->assertJsonPath('verified', true);

        $pax->refresh();
        $ticket = $pax->ticket_number;
        $seat = $pax->seat_number;

        $this->assertNotNull($ticket);
        $this->assertNotNull($seat);

        // Second verification call (idempotent poll)
        $res2 = $this->postJson("/api/bookings/{$booking->booking_code}/verify-payment")
            ->assertOk()
            ->assertJsonPath('status', 'paid')
            ->assertJsonPath('verified', true);

        $pax->refresh();
        $this->assertEquals($ticket, $pax->ticket_number);
        $this->assertEquals($seat, $pax->seat_number);
    }

    // ==========================================
    // 4. EMPIRICALLY CONFIRMED VULNERABILITIES
    // ==========================================

    public function test_vulnerability_proof_return_flight_seat_not_locked_leading_to_double_booking(): void
    {
        // User A reserves seat 14A on outbound and 14C on returnFlight
        Sanctum::actingAs($this->customerUserA);

        $payloadA = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'round_trip',
            'return_flight_id' => $this->returnFlight->id,
            'return_cabin_class' => 'economy',
            'contact_name' => 'Customer A',
            'contact_email' => 'customera@1tiket.test',
            'contact_phone' => '081200000002',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Passenger A',
                    'seat_number' => '14A',
                    'return_seat_number' => '14C',
                ],
            ],
        ];

        $this->postJson('/api/bookings', $payloadA)->assertCreated();

        // Check if returnFlight recognizes seat 14C as taken:
        $takenReturnSeats = $this->returnFlight->getTakenSeatNumbers('economy');

        // This assertion will FAIL if the bug exists:
        $this->assertContains('14C', $takenReturnSeats, 'Return flight must recognize return_seat_number as taken!');
    }

    public function test_vulnerability_proof_cancelled_booking_can_be_resurrected_via_payment_simulate(): void
    {
        Sanctum::actingAs($this->customerUserA);

        $booking = Booking::create([
            'booking_code' => '1T-CANCELX',
            'user_id' => $this->customerUserA->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'total_amount' => 1240000,
            'contact_name' => 'Cancel User',
            'contact_email' => 'cancel@example.com',
            'contact_phone' => '081200000002',
            'status' => 'cancelled', // Explicitly CANCELLED
            'expires_at' => now()->addMinutes(15),
        ]);

        $payment = Payment::create([
            'booking_id' => $booking->id,
            'payment_method_id' => $this->paymentMethod->id,
            'reference_code' => 'PAY-CANCELX',
            'amount' => 1240000,
            'status' => 'failed',
            'expires_at' => now()->addMinutes(15),
        ]);

        // Attempting to simulate success on a CANCELLED booking
        $resp = $this->postJson("/api/payments/{$payment->reference_code}/simulate", [
            'action' => 'success',
        ]);

        // In a bug-free system, simulating payment on a cancelled booking MUST return 400
        $resp->assertStatus(400);
    }
}

