<?php

namespace Tests\Feature;

use App\Models\Airline;
use App\Models\Airport;
use App\Models\Booking;
use App\Models\Flight;
use App\Models\FlightFare;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminMasterTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected User $customerUser;
    protected Airport $originAirport;
    protected Airport $destAirport;
    protected Airline $airline;

    protected function setUp(): void
    {
        parent::setUp();

        $this->adminUser = User::factory()->create([
            'role' => 'admin',
            'email' => 'admin@1tiket.test',
        ]);

        $this->customerUser = User::factory()->create([
            'role' => 'customer',
            'email' => 'customer@1tiket.test',
        ]);

        $this->originAirport = Airport::create([
            'iata_code' => 'CGK',
            'name' => 'Soekarno Hatta International',
            'city' => 'Jakarta',
            'timezone' => 'Asia/Jakarta',
            'latitude' => -6.1256,
            'longitude' => 106.6559,
        ]);

        $this->destAirport = Airport::create([
            'iata_code' => 'DPS',
            'name' => 'Ngurah Rai International',
            'city' => 'Denpasar',
            'timezone' => 'Asia/Makassar',
            'latitude' => -8.7482,
            'longitude' => 115.1672,
        ]);

        $this->airline = Airline::create([
            'code' => 'GA',
            'name' => 'Garuda Indonesia',
            'brand_color' => '#002561',
        ]);
    }

    public function test_customer_forbidden_from_master_data_and_stats(): void
    {
        $this->actingAs($this->customerUser, 'sanctum');

        $this->getJson('/api/admin/stats')->assertForbidden();
        $this->getJson('/api/admin/airports')->assertForbidden();
        $this->getJson('/api/admin/airlines')->assertForbidden();
        $this->getJson('/api/admin/vouchers')->assertForbidden();
    }

    public function test_admin_can_view_dashboard_stats(): void
    {
        $this->actingAs($this->adminUser, 'sanctum');

        $flight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-101',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => now()->addHours(2),
            'arrival_at' => now()->addHours(4),
            'aircraft_type' => 'Boeing 737-800',
            'status' => 'scheduled',
        ]);

        Booking::create([
            'booking_code' => '1T-STAT01',
            'user_id' => $this->customerUser->id,
            'flight_id' => $flight->id,
            'cabin_class' => 'economy',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'total_amount' => 1240000,
            'contact_name' => 'Stats Customer',
            'contact_email' => 'stats@example.com',
            'contact_phone' => '081234567890',
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        $response = $this->getJson('/api/admin/stats')
            ->assertOk()
            ->assertJsonStructure([
                'stats' => [
                    'active_flights_today',
                    'total_flights',
                    'total_bookings',
                    'pending_bookings',
                    'paid_bookings',
                    'today_revenue',
                    'total_revenue',
                    'bookings_today',
                ],
            ]);

        $stats = $response->json('stats');
        $this->assertEquals(1, $stats['total_flights']);
        $this->assertEquals(1, $stats['total_bookings']);
        $this->assertEquals(1, $stats['paid_bookings']);
        $this->assertEquals(1240000, $stats['today_revenue']);
        $this->assertEquals(1240000, $stats['total_revenue']);
        $this->assertEquals(1, $stats['bookings_today']);
    }

    public function test_dashboard_separates_all_time_revenue_from_todays_bookings(): void
    {
        $this->actingAs($this->adminUser, 'sanctum');
        $this->travelTo(now()->startOfDay()->addHours(12));

        $flight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-STATS',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => now()->addDays(2),
            'arrival_at' => now()->addDays(2)->addHours(2),
            'status' => 'scheduled',
        ]);

        foreach ([
            ['OLDPAID', 'paid', 2000000, now()->subDay(), now()->subDay()],
            ['NEWPAID', 'paid', 1000000, now(), now()],
            ['PENDING', 'pending_payment', 500000, now(), null],
            ['CANCEL', 'cancelled', 700000, now(), null],
        ] as [$code, $status, $amount, $createdAt, $paidAt]) {
            $booking = Booking::create([
                'booking_code' => $code,
                'user_id' => $this->customerUser->id,
                'flight_id' => $flight->id,
                'cabin_class' => 'economy',
                'passenger_count' => 1,
                'unit_price' => $amount,
                'total_amount' => $amount,
                'contact_name' => 'Stats Customer',
                'contact_email' => 'stats@example.com',
                'contact_phone' => '081234567890',
                'status' => $status,
                'paid_at' => $paidAt,
            ]);
            $booking->forceFill(['created_at' => $createdAt])->save();
        }

        $this->getJson('/api/admin/stats')->assertOk()
            ->assertJsonPath('stats.total_bookings', 4)
            ->assertJsonPath('stats.total_revenue', 3000000)
            ->assertJsonPath('stats.today_revenue', 1000000)
            ->assertJsonPath('stats.bookings_today', 3);
    }

    public function test_admin_can_crud_airports(): void
    {
        $this->actingAs($this->adminUser, 'sanctum');

        // Create
        $createRes = $this->postJson('/api/admin/airports', [
            'iata_code' => 'sub',
            'name' => 'Juanda International Airport',
            'city' => 'Surabaya',
            'timezone' => 'Asia/Jakarta',
            'latitude' => -7.3798,
            'longitude' => 112.7876,
        ])->assertCreated();

        $airportId = $createRes->json('airport.id');
        $this->assertEquals('SUB', $createRes->json('airport.iata_code'));

        // Update
        $this->putJson("/api/admin/airports/{$airportId}", [
            'name' => 'Bandar Udara Internasional Juanda',
        ])->assertOk()->assertJsonPath('airport.name', 'Bandar Udara Internasional Juanda');

        // List
        $this->getJson('/api/admin/airports?q=Juanda')
            ->assertOk()
            ->assertJsonCount(1);

        // Delete
        $this->deleteJson("/api/admin/airports/{$airportId}")
            ->assertOk();

        $this->assertDatabaseMissing('airports', ['id' => $airportId]);
    }

    public function test_airport_deletion_prevented_when_flights_connected(): void
    {
        $this->actingAs($this->adminUser, 'sanctum');

        Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-999',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => now()->addDays(1),
            'arrival_at' => now()->addDays(1)->addHours(2),
            'aircraft_type' => 'Boeing 737-800',
            'status' => 'scheduled',
        ]);

        $this->deleteJson("/api/admin/airports/{$this->originAirport->id}")
            ->assertStatus(422)
            ->assertJsonPath('message', 'Bandara tidak dapat dihapus karena masih terhubung dengan rute penerbangan aktif.');
    }

    public function test_admin_can_crud_airlines(): void
    {
        $this->actingAs($this->adminUser, 'sanctum');

        // Create
        $createRes = $this->postJson('/api/admin/airlines', [
            'code' => 'sa',
            'name' => 'Super Air Jet',
            'brand_color' => '#E50914',
        ])->assertCreated();

        $airlineId = $createRes->json('airline.id');
        $this->assertEquals('SA', $createRes->json('airline.code'));

        // Update
        $this->putJson("/api/admin/airlines/{$airlineId}", [
            'name' => 'Super Air Jet Indonesia',
        ])->assertOk()->assertJsonPath('airline.name', 'Super Air Jet Indonesia');

        // Delete
        $this->deleteJson("/api/admin/airlines/{$airlineId}")
            ->assertOk();

        $this->assertDatabaseMissing('airlines', ['id' => $airlineId]);
    }

    public function test_admin_can_crud_vouchers(): void
    {
        $this->actingAs($this->adminUser, 'sanctum');

        // Create
        $createRes = $this->postJson('/api/admin/vouchers', [
            'code' => 'sky2026',
            'name' => 'Promo Sky Journey 2026',
            'description' => 'Diskon 10% untuk semua rute',
            'discount_type' => 'percent',
            'discount_value' => 10,
            'min_spend' => 500000,
            'max_discount' => 150000,
            'quota' => 50,
            'is_active' => true,
        ])->assertCreated();

        $voucherId = $createRes->json('voucher.id');
        $this->assertEquals('SKY2026', $createRes->json('voucher.code'));

        // Update
        $this->putJson("/api/admin/vouchers/{$voucherId}", [
            'discount_value' => 15,
        ])->assertOk()->assertJsonPath('voucher.discount_value', 15);

        // Delete without booking history deletes permanently
        $this->deleteJson("/api/admin/vouchers/{$voucherId}")
            ->assertOk();

        $this->assertDatabaseMissing('vouchers', ['id' => $voucherId]);
    }

    public function test_voucher_archived_when_bookings_exist(): void
    {
        $this->actingAs($this->adminUser, 'sanctum');

        $voucher = Voucher::create([
            'code' => 'USEDVOUCHER',
            'name' => 'Voucher Terpakai',
            'discount_type' => 'fixed',
            'discount_value' => 50000,
            'quota' => 10,
            'is_active' => true,
        ]);

        $flight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-V01',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => now()->addDays(2),
            'arrival_at' => now()->addDays(2)->addHours(2),
            'status' => 'scheduled',
        ]);

        Booking::create([
            'booking_code' => '1T-VOUCH01',
            'user_id' => $this->customerUser->id,
            'flight_id' => $flight->id,
            'cabin_class' => 'economy',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'total_amount' => 1190000,
            'voucher_code' => 'USEDVOUCHER',
            'contact_name' => 'Voucher User',
            'contact_email' => 'vouch@example.com',
            'contact_phone' => '081234567899',
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        // Attempting to delete should deactivate (archive) rather than drop
        $this->deleteJson("/api/admin/vouchers/{$voucher->id}")
            ->assertOk()
            ->assertJsonPath('voucher.is_active', false);

        $this->assertDatabaseHas('vouchers', [
            'id' => $voucher->id,
            'is_active' => false,
        ]);
    }
}
