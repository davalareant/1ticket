<?php

namespace Tests\Feature;

use App\Models\Airline;
use App\Models\Airport;
use App\Models\Flight;
use App\Models\FlightFare;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FareRegulationTest extends TestCase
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

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::create([
            'name' => 'Tester User',
            'email' => 'tester@1tiket.test',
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
            'flight_number' => 'GA-100',
            'origin_airport_id' => $this->origin->id,
            'destination_airport_id' => $this->dest->id,
            'departure_at' => now()->addDays(3)->setTime(8, 0),
            'arrival_at' => now()->addDays(3)->setTime(10, 0),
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
            'flight_number' => 'GA-101',
            'origin_airport_id' => $this->dest->id,
            'destination_airport_id' => $this->origin->id,
            'departure_at' => now()->addDays(6)->setTime(14, 0),
            'arrival_at' => now()->addDays(6)->setTime(16, 0),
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
    }

    public function test_pm20_formula_one_passenger_one_way(): void
    {
        Sanctum::actingAs($this->user);

        // 1 Pax, One Way, Base Fare = 1.000.000
        // Expected Formula:
        // base_fare   = 1.000.000
        // pjp2u       = 100.000
        // iwjr        = 5.000
        // ppn_11      = round(1.000.000 * 0.11) = 110.000
        // service_fee = 25.000
        // seat_fees   = 0
        // grand_total = 1.240.000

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
                    'id_number' => '3171012345670001',
                ],
            ],
        ];

        $response = $this->postJson('/api/bookings', $payload)
            ->assertStatus(201);

        $booking = $response->json('booking');
        $this->assertEquals(1240000, $booking['total_amount']);

        $breakdown = $booking['fare_breakdown'];
        $this->assertNotNull($breakdown);
        $this->assertEquals(1000000, $breakdown['base_fare']);
        $this->assertEquals(100000, $breakdown['pjp2u']);
        $this->assertEquals(5000, $breakdown['iwjr']);
        $this->assertEquals(110000, $breakdown['ppn_11']);
        $this->assertEquals(25000, $breakdown['service_fee']);
        $this->assertEquals(0, $breakdown['seat_fees']);
        $this->assertEquals(1240000, $breakdown['grand_total']);
    }

    public function test_pm20_formula_multiple_passengers_and_round_trip(): void
    {
        Sanctum::actingAs($this->user);

        // 2 Pax, Round Trip:
        // Outbound base: 1.000.000 * 2 = 2.000.000
        // Return base:   1.200.000 * 2 = 2.400.000
        // Total base:    4.400.000
        // Legs: 2
        // pjp2u:         100.000 * 2 pax * 2 legs = 400.000
        // iwjr:          5.000 * 2 pax * 2 legs = 20.000
        // ppn_11:        round(4.400.000 * 0.11) = 484.000
        // service_fee:   25.000 (flat per booking)
        // seat_fees:     0
        // grand_total:   4.400.000 + 400.000 + 20.000 + 484.000 + 25.000 = 5.329.000

        $payload = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'round_trip',
            'return_flight_id' => $this->returnFlight->id,
            'return_cabin_class' => 'economy',
            'contact_name' => 'Budi Santoso',
            'contact_email' => 'budi@example.com',
            'contact_phone' => '081234567890',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Budi Santoso',
                    'id_number' => '3171012345670001',
                ],
                [
                    'title' => 'Ny',
                    'full_name' => 'Siti Aminah',
                    'id_number' => '3171012345670002',
                ],
            ],
        ];

        $response = $this->postJson('/api/bookings', $payload)
            ->assertStatus(201);

        $booking = $response->json('booking');
        $this->assertEquals(5329000, $booking['total_amount']);

        $breakdown = $booking['fare_breakdown'];
        $this->assertEquals(4400000, $breakdown['base_fare']);
        $this->assertEquals(400000, $breakdown['pjp2u']);
        $this->assertEquals(20000, $breakdown['iwjr']);
        $this->assertEquals(484000, $breakdown['ppn_11']);
        $this->assertEquals(25000, $breakdown['service_fee']);
        $this->assertEquals(0, $breakdown['seat_fees']);
        $this->assertEquals(5329000, $breakdown['grand_total']);
    }

    public function test_pm20_seat_selection_fees_addition(): void
    {
        Sanctum::actingAs($this->user);

        // 2 Passengers:
        // Pax 1 selects 14A (Exit Row / Premium) -> 35.000
        // Pax 2 selects 6B (Standard Row) -> 0
        // Base = 2.000.000
        // PJP2U = 200.000
        // IWJR = 10.000
        // PPN 11% = 220.000
        // Service fee = 25.000
        // Seat fees = 35.000
        // Grand Total = 2.490.000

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
                    'id_number' => '3171012345670001',
                    'seat_number' => '14A', // Exit row
                ],
                [
                    'title' => 'Ny',
                    'full_name' => 'Siti Aminah',
                    'id_number' => '3171012345670002',
                    'seat_number' => '6B', // Standard row
                ],
            ],
        ];

        $response = $this->postJson('/api/bookings', $payload)
            ->assertStatus(201);

        $booking = $response->json('booking');
        $this->assertEquals(2490000, $booking['total_amount']);

        $breakdown = $booking['fare_breakdown'];
        $this->assertEquals(35000, $breakdown['seat_fees']);
        $this->assertEquals(2490000, $breakdown['grand_total']);

        // Check individual passenger seat fees in database
        $this->assertDatabaseHas('booking_passengers', [
            'booking_id' => $booking['id'],
            'full_name' => 'Budi Santoso',
            'seat_number' => '14A',
            'seat_fee' => 35000,
        ]);

        $this->assertDatabaseHas('booking_passengers', [
            'booking_id' => $booking['id'],
            'full_name' => 'Siti Aminah',
            'seat_number' => '6B',
            'seat_fee' => 0,
        ]);
    }

    public function test_pm20_voucher_discount_applied_without_negative_total(): void
    {
        Sanctum::actingAs($this->user);

        $voucher = Voucher::create([
            'code' => 'PROMO50K',
            'name' => 'Diskon 50K',
            'discount_type' => 'fixed',
            'discount_value' => 50000,
            'min_transaction' => 500000,
            'is_active' => true,
            'valid_from' => now()->subDay(),
            'valid_until' => now()->addDays(10),
            'max_uses' => 100,
            'used_count' => 0,
        ]);

        $payload = [
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'contact_name' => 'Budi Santoso',
            'contact_email' => 'budi@example.com',
            'contact_phone' => '081234567890',
            'voucher_code' => 'PROMO50K',
            'passengers' => [
                [
                    'title' => 'Tn',
                    'full_name' => 'Budi Santoso',
                    'id_number' => '3171012345670001',
                ],
            ],
        ];

        // Normal voucher: 1.240.000 - 50.000 = 1.190.000
        $response = $this->postJson('/api/bookings', $payload)
            ->assertStatus(201);

        $booking = $response->json('booking');
        $this->assertEquals(1190000, $booking['total_amount']);
        $this->assertEquals(50000, $booking['fare_breakdown']['discount_total']);
        $this->assertEquals(1190000, $booking['fare_breakdown']['grand_total']);
    }

    public function test_price_breakdown_endpoint_returns_saved_fare_breakdown(): void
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
                    'id_number' => '3171012345670001',
                ],
            ],
        ];

        $createRes = $this->postJson('/api/bookings', $payload)->assertStatus(201);
        $bookingCode = $createRes->json('booking.booking_code');

        // Check via /api/bookings/{kode}/price-breakdown
        $breakdownRes = $this->getJson("/api/bookings/{$bookingCode}/price-breakdown")
            ->assertOk()
            ->assertJsonStructure([
                'booking_code',
                'base_fare',
                'pjp2u',
                'iwjr',
                'ppn_11',
                'service_fee',
                'seat_fees',
                'grand_total',
            ]);

        $this->assertEquals(1000000, $breakdownRes->json('base_fare'));
        $this->assertEquals(1240000, $breakdownRes->json('grand_total'));
    }

    public function test_flight_search_includes_fare_breakdown_preview(): void
    {
        $depDate = $this->flight->departure_at->format('Y-m-d');

        $response = $this->getJson("/api/flights/search?origin=CGK&destination=DPS&date={$depDate}&passengers=1&cabin=economy")
            ->assertOk();

        $flights = $response->json('flights');
        $this->assertNotEmpty($flights);

        $first = $flights[0];
        $this->assertArrayHasKey('fare_breakdown_preview', $first);

        $preview = $first['fare_breakdown_preview'];
        $this->assertEquals(1000000, $preview['base_fare']);
        $this->assertEquals(100000, $preview['pjp2u']);
        $this->assertEquals(5000, $preview['iwjr']);
        $this->assertEquals(110000, $preview['ppn_11']);
        $this->assertEquals(25000, $preview['service_fee']);
    }

    public function test_calendar_fares_endpoint_returns_monthly_lowest_prices(): void
    {
        $month = $this->flight->departure_at->format('Y-m');

        $response = $this->getJson("/api/fares/calendar?from=CGK&to=DPS&month={$month}&cabin=economy")
            ->assertOk()
            ->assertJsonStructure([
                'from',
                'to',
                'month',
                'cabin',
                'fares',
            ]);

        $this->assertEquals('CGK', $response->json('from'));
        $this->assertEquals('DPS', $response->json('to'));
        $this->assertIsArray($response->json('fares'));
        $this->assertNotEmpty($response->json('fares'));

        // Look for the date of our flight
        $flightDate = $this->flight->departure_at->format('Y-m-d');
        $dayEntry = collect($response->json('fares'))->firstWhere('date', $flightDate);

        $this->assertNotNull($dayEntry);
        $this->assertTrue($dayEntry['has_flights']);
        $this->assertEquals(1000000, $dayEntry['lowest_price']);
    }
}
