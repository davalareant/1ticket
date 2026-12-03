<?php

namespace Tests\Feature;

use App\Models\Airline;
use App\Models\Airport;
use App\Models\Booking;
use App\Models\Flight;
use App\Models\PaymentMethod;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FlightInventoryTest extends TestCase
{
    use RefreshDatabase;

    private Flight $flight;
    private User $customer;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo(now()->startOfDay()->addHours(3));
        $this->customer = User::factory()->create();
        $admin = User::factory()->create(['role' => 'admin']);
        $airline = Airline::create(['code' => 'GA', 'name' => 'Garuda Indonesia']);
        $origin = Airport::create([
            'iata_code' => 'CGK', 'name' => 'Soekarno Hatta',
            'city' => 'Jakarta', 'timezone' => 'Asia/Jakarta',
            'latitude' => -6.1256, 'longitude' => 106.6559,
        ]);
        $destination = Airport::create([
            'iata_code' => 'DPS', 'name' => 'Ngurah Rai',
            'city' => 'Denpasar', 'timezone' => 'Asia/Makassar',
            'latitude' => -8.7482, 'longitude' => 115.1672,
        ]);

        $response = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/flights', [
            'airline_id' => $airline->id,
            'flight_number' => 'GA-INV',
            'origin_airport_id' => $origin->id,
            'destination_airport_id' => $destination->id,
            'departure_at' => now()->addDays(2)->toDateTimeString(),
            'arrival_at' => now()->addDays(2)->addHours(2)->toDateTimeString(),
            'fares' => [
                ['cabin_class' => 'economy', 'price' => 1000000, 'seats_total' => 10],
                ['cabin_class' => 'business', 'price' => 2000000, 'seats_total' => 5],
            ],
        ])->assertCreated();

        $this->flight = Flight::findOrFail($response->json('flight.id'));
        $this->actingAs($this->customer, 'sanctum');
    }

    public function test_five_paid_business_passengers_exhaust_only_business_inventory(): void
    {
        $search = $this->search('business', 5)->assertOk()->assertJsonCount(1, 'flights');
        $selectedFlight = $search->json('flights.0');
        $this->assertSame('business', $selectedFlight['cabin'] ?? null);

        $booking = $this->postJson('/api/bookings', $this->bookingPayload($selectedFlight['cabin']))
            ->assertCreated()->assertJsonPath('booking.cabin_class', 'business');
        $code = $booking->json('booking.booking_code');
        $method = PaymentMethod::create([
            'code' => 'qris', 'name' => 'QRIS', 'type' => 'qris', 'is_active' => true,
        ]);
        $payment = $this->postJson("/api/bookings/{$code}/pay", [
            'payment_method_id' => $method->id,
        ])->assertCreated();
        $reference = $payment->json('payment.reference_code');
        $this->postJson("/api/payments/{$reference}/simulate", ['action' => 'success'])
            ->assertOk()->assertJsonPath('booking.status', 'paid');

        $this->search('business', 1)->assertOk()->assertJsonCount(0, 'flights');
        $this->search('business', 5)->assertOk()->assertJsonCount(0, 'flights');
        $this->search('economy', 5)->assertOk()->assertJsonPath('flights.0.seats_left', 10);
        $this->getJson("/api/flights/{$this->flight->id}/seats?cabin=business")
            ->assertOk()->assertJsonPath('seats_left', 0);
        $this->postJson('/api/bookings', $this->bookingPayload('business'))
            ->assertUnprocessable()->assertJsonValidationErrors('flight_id');
        $this->assertDatabaseCount('bookings', 1);
    }

    public function test_pending_passengers_without_seat_numbers_still_consume_capacity(): void
    {
        $booking = $this->postJson('/api/bookings', $this->bookingPayload('business'))
            ->assertCreated();

        $this->getJson("/api/flights/{$this->flight->id}/seats?cabin=business")
            ->assertOk()->assertJsonPath('seats_left', 0)->assertJsonCount(0, 'taken_seats');
        $this->search('business', 1)->assertOk()->assertJsonCount(0, 'flights');

        $code = $booking->json('booking.booking_code');
        $this->postJson("/api/bookings/{$code}/cancel")->assertOk();
        $this->search('business', 5)->assertOk()->assertJsonPath('flights.0.seats_left', 5);
    }

    public function test_search_counts_business_passengers_booked_on_the_return_leg(): void
    {
        $outbound = Flight::create([
            'airline_id' => $this->flight->airline_id,
            'flight_number' => 'GA-RETURN',
            'origin_airport_id' => $this->flight->destination_airport_id,
            'destination_airport_id' => $this->flight->origin_airport_id,
            'departure_at' => now()->addDay(),
            'arrival_at' => now()->addDay()->addHours(2),
        ]);
        $outbound->fares()->create([
            'cabin_class' => 'economy', 'price' => 1000000, 'seats_total' => 10,
        ]);
        $payload = $this->bookingPayload('economy');
        $payload['flight_id'] = $outbound->id;
        $payload['trip_type'] = 'round_trip';
        $payload['return_flight_id'] = $this->flight->id;
        $payload['return_cabin_class'] = 'business';
        $booking = $this->postJson('/api/bookings', $payload)->assertCreated();
        Booking::where('booking_code', $booking->json('booking.booking_code'))
            ->update(['status' => 'paid', 'paid_at' => now()]);

        $this->search('business', 1)->assertOk()->assertJsonCount(0, 'flights');
        $this->search('economy', 5)->assertOk()->assertJsonPath('flights.0.seats_left', 10);
        $this->postJson('/api/bookings', $this->bookingPayload('business'))
            ->assertUnprocessable()->assertJsonValidationErrors('flight_id');
    }

    private function search(string $cabin, int $passengers)
    {
        return $this->getJson('/api/flights/search?' . http_build_query([
            'origin' => 'CGK', 'destination' => 'DPS',
            'date' => $this->flight->departure_at->setTimezone('Asia/Jakarta')->format('Y-m-d'),
            'cabin' => $cabin, 'passengers' => $passengers,
        ]));
    }

    private function bookingPayload(string $cabin): array
    {
        return [
            'flight_id' => $this->flight->id,
            'cabin_class' => $cabin,
            'passengers' => array_map(fn ($i) => [
                'title' => 'Tn', 'full_name' => "Inventory Passenger {$i}",
            ], range(1, 5)),
            'contact_name' => 'Inventory Customer',
            'contact_email' => 'inventory@example.com',
            'contact_phone' => '081234567890',
        ];
    }
}
