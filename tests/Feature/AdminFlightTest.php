<?php

namespace Tests\Feature;

use App\Models\Airline;
use App\Models\Airport;
use App\Models\Booking;
use App\Models\Flight;
use App\Models\FlightFare;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminFlightTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected User $customerUser;
    protected Airport $originAirport;
    protected Airport $destAirport;
    protected Airport $transitAirport;
    protected Airline $airline;

    protected function setUp(): void
    {
        parent::setUp();

        // Create standard test entities
        $this->adminUser = User::create([
            'name' => 'Admin User',
            'email' => 'admin@1tiket.test',
            'phone' => '081234567890',
            'password' => bcrypt('password'),
            'role' => 'admin',
        ]);

        $this->customerUser = User::create([
            'name' => 'Customer User',
            'email' => 'customer@1tiket.test',
            'phone' => '081234567891',
            'password' => bcrypt('password'),
            'role' => 'customer',
        ]);

        $this->originAirport = Airport::create([
            'iata_code' => 'CGK',
            'name' => 'Soekarno-Hatta',
            'city' => 'Jakarta',
            'timezone' => 'Asia/Jakarta',
            'latitude' => -6.1275,
            'longitude' => 106.6537,
        ]);

        $this->destAirport = Airport::create([
            'iata_code' => 'DPS',
            'name' => 'Ngurah Rai',
            'city' => 'Denpasar',
            'timezone' => 'Asia/Makassar',
            'latitude' => -8.7482,
            'longitude' => 115.1672,
        ]);

        $this->transitAirport = Airport::create([
            'iata_code' => 'SUB',
            'name' => 'Juanda',
            'city' => 'Surabaya',
            'timezone' => 'Asia/Jakarta',
            'latitude' => -7.3798,
            'longitude' => 112.7875,
        ]);

        $this->airline = Airline::create([
            'code' => 'GA',
            'name' => 'Garuda Indonesia',
            'brand_color' => '#0E2A47',
        ]);
    }

    public function test_unauthenticated_user_cannot_access_admin_flights(): void
    {
        $this->getJson('/api/admin/flights')->assertUnauthorized();
        $this->postJson('/api/admin/flights', [])->assertUnauthorized();
        $this->getJson('/api/admin/flights/1')->assertUnauthorized();
        $this->putJson('/api/admin/flights/1', [])->assertUnauthorized();
        $this->deleteJson('/api/admin/flights/1')->assertUnauthorized();
    }

    public function test_customer_role_is_forbidden_from_admin_flights(): void
    {
        Sanctum::actingAs($this->customerUser);

        $expectedMessage = 'Akses ditolak. Rute ini hanya dapat diakses oleh Administrator.';

        $this->getJson('/api/admin/flights')
            ->assertForbidden()
            ->assertJson(['message' => $expectedMessage]);

        $this->postJson('/api/admin/flights', [
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-999',
        ])
            ->assertForbidden()
            ->assertJson(['message' => $expectedMessage]);

        $this->getJson('/api/admin/flights/1')
            ->assertForbidden()
            ->assertJson(['message' => $expectedMessage]);

        $this->putJson('/api/admin/flights/1', ['flight_number' => 'GA-999'])
            ->assertForbidden()
            ->assertJson(['message' => $expectedMessage]);

        $this->deleteJson('/api/admin/flights/1')
            ->assertForbidden()
            ->assertJson(['message' => $expectedMessage]);
    }

    public function test_admin_can_list_flights_with_pagination_and_filters(): void
    {
        Sanctum::actingAs($this->adminUser);

        $flight1 = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-101',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => now()->addDays(2),
            'arrival_at' => now()->addDays(2)->addHours(2),
            'aircraft_type' => 'Boeing 737-800',
            'status' => 'scheduled',
        ]);

        $flight2 = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-102',
            'origin_airport_id' => $this->transitAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => now()->addDays(3),
            'arrival_at' => now()->addDays(3)->addHours(1),
            'aircraft_type' => 'Airbus A320',
            'status' => 'delayed',
        ]);

        // List all flights
        $response = $this->getJson('/api/admin/flights')
            ->assertOk()
            ->assertJsonStructure([
                'data',
                'current_page',
                'total',
            ]);

        $this->assertCount(2, $response->json('data'));

        // Filter by origin airport
        $filtered = $this->getJson('/api/admin/flights?origin_airport_id=' . $this->originAirport->id)
            ->assertOk();
        $this->assertCount(1, $filtered->json('data'));
        $this->assertEquals('GA-101', $filtered->json('data.0.flight_number'));

        // Filter by status
        $statusFiltered = $this->getJson('/api/admin/flights?status=delayed')
            ->assertOk();
        $this->assertCount(1, $statusFiltered->json('data'));
        $this->assertEquals('GA-102', $statusFiltered->json('data.0.flight_number'));

        // Search by flight number
        $searchFiltered = $this->getJson('/api/admin/flights?search=102')
            ->assertOk();
        $this->assertCount(1, $searchFiltered->json('data'));
        $this->assertEquals('GA-102', $searchFiltered->json('data.0.flight_number'));
    }

    public function test_admin_can_create_new_flight_with_transit_and_flat_fares(): void
    {
        Sanctum::actingAs($this->adminUser);

        $payload = [
            'airline_id' => $this->airline->id,
            'flight_number' => 'ga-500',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => '2026-11-15 08:00:00',
            'arrival_at' => '2026-11-15 11:30:00',
            'aircraft_type' => 'Boeing 777-300ER',
            'is_wide_body' => true,
            'transit_airport_id' => $this->transitAirport->id,
            'transit_duration_minutes' => 60,
            'economy_fare' => 1250000,
            'economy_seats' => 200,
            'business_fare' => 3500000,
            'business_seats' => 24,
        ];

        $response = $this->postJson('/api/admin/flights', $payload)
            ->assertStatus(201)
            ->assertJsonPath('flight.flight_number', 'GA-500')
            ->assertJsonPath('flight.aircraft_type', 'Boeing 777-300ER')
            ->assertJsonPath('flight.is_wide_body', true)
            ->assertJsonPath('flight.transit_airport_id', $this->transitAirport->id);

        $flightId = $response->json('flight.id');

        $this->assertDatabaseHas('flights', [
            'id' => $flightId,
            'flight_number' => 'GA-500',
            'aircraft_type' => 'Boeing 777-300ER',
            'is_wide_body' => 1,
            'transit_airport_id' => $this->transitAirport->id,
            'transit_duration_minutes' => 60,
        ]);

        $this->assertDatabaseHas('flight_fares', [
            'flight_id' => $flightId,
            'cabin_class' => 'economy',
            'price' => 1250000,
            'seats_total' => 200,
        ]);

        $this->assertDatabaseHas('flight_fares', [
            'flight_id' => $flightId,
            'cabin_class' => 'business',
            'price' => 3500000,
            'seats_total' => 24,
        ]);
    }

    public function test_admin_can_create_flight_with_structured_fares_array(): void
    {
        Sanctum::actingAs($this->adminUser);

        $payload = [
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-600',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => '2026-11-20 09:00:00',
            'arrival_at' => '2026-11-20 11:00:00',
            'aircraft_type' => 'Airbus A330-900neo',
            'is_wide_body' => true,
            'fares' => [
                [
                    'cabin_class' => 'economy',
                    'price' => 1400000,
                    'seats_total' => 180,
                    'seat_fee_standard' => 0,
                    'seat_fee_premium' => 35000,
                ],
                [
                    'cabin_class' => 'business',
                    'price' => 4000000,
                    'seats_total' => 30,
                    'seat_fee_standard' => 0,
                    'seat_fee_premium' => 0,
                ],
            ],
        ];

        $response = $this->postJson('/api/admin/flights', $payload)
            ->assertStatus(201);

        $flightId = $response->json('flight.id');

        $this->assertDatabaseHas('flight_fares', [
            'flight_id' => $flightId,
            'cabin_class' => 'economy',
            'price' => 1400000,
            'seat_fee_premium' => 35000,
        ]);

        $this->assertDatabaseHas('flight_fares', [
            'flight_id' => $flightId,
            'cabin_class' => 'business',
            'price' => 4000000,
        ]);
    }

    public function test_admin_create_flight_validates_arrival_time_after_departure(): void
    {
        Sanctum::actingAs($this->adminUser);

        $payload = [
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-700',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => '2026-11-20 15:00:00',
            'arrival_at' => '2026-11-20 14:00:00', // Arrival before departure
        ];

        $this->postJson('/api/admin/flights', $payload)
            ->assertStatus(422)
            ->assertJsonValidationErrors(['arrival_at']);
    }

    public function test_admin_create_flight_validates_required_fields_and_different_airports(): void
    {
        Sanctum::actingAs($this->adminUser);

        // Missing all required fields
        $this->postJson('/api/admin/flights', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'airline_id',
                'flight_number',
                'origin_airport_id',
                'destination_airport_id',
            ]);

        // Same origin and destination
        $this->postJson('/api/admin/flights', [
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-701',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->originAirport->id,
            'departure_at' => '2026-11-20 08:00:00',
            'arrival_at' => '2026-11-20 10:00:00',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['destination_airport_id']);
    }

    public function test_admin_can_view_single_flight_detail(): void
    {
        Sanctum::actingAs($this->adminUser);

        $flight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-800',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => now()->addDays(1),
            'arrival_at' => now()->addDays(1)->addHours(2),
            'aircraft_type' => 'Boeing 737-800',
            'status' => 'scheduled',
        ]);

        FlightFare::create([
            'flight_id' => $flight->id,
            'cabin_class' => 'economy',
            'price' => 1000000,
            'seats_total' => 150,
        ]);

        $this->getJson("/api/admin/flights/{$flight->id}")
            ->assertOk()
            ->assertJsonPath('flight_number', 'GA-800')
            ->assertJsonPath('airline.code', 'GA')
            ->assertJsonStructure([
                'id',
                'flight_number',
                'airline',
                'origin_airport',
                'destination_airport',
                'fares',
            ]);
    }

    public function test_admin_can_update_flight_schedule_aircraft_and_fares(): void
    {
        Sanctum::actingAs($this->adminUser);

        $flight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-900',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => now()->addDays(1),
            'arrival_at' => now()->addDays(1)->addHours(2),
            'aircraft_type' => 'Boeing 737-800',
            'status' => 'scheduled',
        ]);

        FlightFare::create([
            'flight_id' => $flight->id,
            'cabin_class' => 'economy',
            'price' => 1000000,
            'seats_total' => 150,
        ]);

        $updatePayload = [
            'flight_number' => 'GA-901',
            'status' => 'delayed',
            'aircraft_type' => 'Boeing 737 MAX 8',
            'economy_fare' => 1350000,
        ];

        $this->putJson("/api/admin/flights/{$flight->id}", $updatePayload)
            ->assertOk()
            ->assertJsonPath('flight.flight_number', 'GA-901')
            ->assertJsonPath('flight.status', 'delayed');

        $this->assertDatabaseHas('flights', [
            'id' => $flight->id,
            'flight_number' => 'GA-901',
            'status' => 'delayed',
            'aircraft_type' => 'Boeing 737 MAX 8',
        ]);

        $this->assertDatabaseHas('flight_fares', [
            'flight_id' => $flight->id,
            'cabin_class' => 'economy',
            'price' => 1350000,
        ]);
    }

    public function test_flight_deletion_prevented_when_paid_bookings_exist(): void
    {
        Sanctum::actingAs($this->adminUser);

        $flight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-990',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => now()->addDays(2),
            'arrival_at' => now()->addDays(2)->addHours(2),
        ]);

        FlightFare::create([
            'flight_id' => $flight->id,
            'cabin_class' => 'economy',
            'price' => 1000000,
            'seats_total' => 150,
        ]);

        Booking::create([
            'booking_code' => '1T-PAID99',
            'user_id' => $this->customerUser->id,
            'flight_id' => $flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 1240000,
            'contact_name' => 'Budi Santoso',
            'contact_email' => 'budi@example.com',
            'contact_phone' => '081234567890',
            'status' => 'paid',
            'expires_at' => now()->addMinutes(15),
        ]);

        $response = $this->deleteJson("/api/admin/flights/{$flight->id}")
            ->assertStatus(422);

        $this->assertStringContainsString('Penerbangan tidak dapat dihapus', $response->json('message'));
        $this->assertDatabaseHas('flights', ['id' => $flight->id]);
    }

    public function test_flight_deletion_allowed_when_no_paid_bookings_exist(): void
    {
        Sanctum::actingAs($this->adminUser);

        $flight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-991',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => now()->addDays(2),
            'arrival_at' => now()->addDays(2)->addHours(2),
        ]);

        FlightFare::create([
            'flight_id' => $flight->id,
            'cabin_class' => 'economy',
            'price' => 1000000,
            'seats_total' => 150,
        ]);

        // Optional cancelled booking does not block deletion
        Booking::create([
            'booking_code' => '1T-CANCEL99',
            'user_id' => $this->customerUser->id,
            'flight_id' => $flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 1240000,
            'contact_name' => 'Budi Santoso',
            'contact_email' => 'budi@example.com',
            'contact_phone' => '081234567890',
            'status' => 'cancelled',
            'expires_at' => now()->addMinutes(15),
        ]);

        $this->deleteJson("/api/admin/flights/{$flight->id}")
            ->assertOk()
            ->assertJson(['message' => 'Jadwal penerbangan berhasil dihapus.']);

        $this->assertDatabaseMissing('flights', ['id' => $flight->id]);
        $this->assertDatabaseMissing('flight_fares', ['flight_id' => $flight->id]);
    }
}
