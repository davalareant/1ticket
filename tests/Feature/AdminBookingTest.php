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

class AdminBookingTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected User $customerUser;
    protected Airport $originAirport;
    protected Airport $destAirport;
    protected Airline $airline;
    protected Flight $flight;
    protected PaymentMethod $paymentMethod;

    protected function setUp(): void
    {
        parent::setUp();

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

        $this->airline = Airline::create([
            'code' => 'GA',
            'name' => 'Garuda Indonesia',
            'brand_color' => '#0E2A47',
        ]);

        $this->flight = Flight::create([
            'airline_id' => $this->airline->id,
            'flight_number' => 'GA-404',
            'origin_airport_id' => $this->originAirport->id,
            'destination_airport_id' => $this->destAirport->id,
            'departure_at' => now()->addDays(2),
            'arrival_at' => now()->addDays(2)->addHours(2),
            'aircraft_type' => 'Boeing 737-800',
            'status' => 'scheduled',
        ]);

        FlightFare::create([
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

    public function test_unauthenticated_user_cannot_access_admin_bookings(): void
    {
        $this->getJson('/api/admin/bookings')->assertUnauthorized();
        $this->getJson('/api/admin/bookings/BOOK123')->assertUnauthorized();
        $this->postJson('/api/admin/bookings/BOOK123/verify-manual')->assertUnauthorized();
    }

    public function test_customer_role_is_forbidden_from_admin_bookings(): void
    {
        Sanctum::actingAs($this->customerUser);

        $expectedMessage = 'Akses ditolak. Rute ini hanya dapat diakses oleh Administrator.';

        $this->getJson('/api/admin/bookings')
            ->assertForbidden()
            ->assertJson(['message' => $expectedMessage]);

        $this->getJson('/api/admin/bookings/BOOK123')
            ->assertForbidden()
            ->assertJson(['message' => $expectedMessage]);

        $this->postJson('/api/admin/bookings/BOOK123/verify-manual')
            ->assertForbidden()
            ->assertJson(['message' => $expectedMessage]);
    }

    public function test_admin_can_list_bookings_with_pagination(): void
    {
        Sanctum::actingAs($this->adminUser);

        Booking::create([
            'booking_code' => '1T-TEST01',
            'user_id' => $this->customerUser->id,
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
            'expires_at' => now()->addMinutes(15),
        ]);

        $response = $this->getJson('/api/admin/bookings')
            ->assertOk()
            ->assertJsonStructure([
                'data',
                'current_page',
                'total',
            ]);

        $this->assertCount(1, $response->json('data'));
        $this->assertEquals('1T-TEST01', $response->json('data.0.booking_code'));
    }

    public function test_admin_can_filter_bookings_by_status(): void
    {
        Sanctum::actingAs($this->adminUser);

        Booking::create([
            'booking_code' => '1T-PENDING',
            'user_id' => $this->customerUser->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 1240000,
            'contact_name' => 'Budi Pending',
            'contact_email' => 'budi.p@example.com',
            'contact_phone' => '081234567890',
            'status' => 'pending_payment',
            'expires_at' => now()->addMinutes(15),
        ]);

        Booking::create([
            'booking_code' => '1T-PAID01',
            'user_id' => $this->customerUser->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 1240000,
            'contact_name' => 'Siti Paid',
            'contact_email' => 'siti.p@example.com',
            'contact_phone' => '081234567891',
            'status' => 'paid',
            'paid_at' => now(),
            'expires_at' => now()->addMinutes(15),
        ]);

        // Filter status=paid
        $paidResponse = $this->getJson('/api/admin/bookings?status=paid')
            ->assertOk();
        $this->assertCount(1, $paidResponse->json('data'));
        $this->assertEquals('1T-PAID01', $paidResponse->json('data.0.booking_code'));

        // Filter status=pending_payment
        $pendingResponse = $this->getJson('/api/admin/bookings?status=pending_payment')
            ->assertOk();
        $this->assertCount(1, $pendingResponse->json('data'));
        $this->assertEquals('1T-PENDING', $pendingResponse->json('data.0.booking_code'));
    }

    public function test_admin_can_search_bookings_by_pnr_code_and_passenger_name(): void
    {
        Sanctum::actingAs($this->adminUser);

        $booking1 = Booking::create([
            'booking_code' => '1T-ALPHA1',
            'user_id' => $this->customerUser->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 1240000,
            'contact_name' => 'Ahmad Dahlan',
            'contact_email' => 'ahmad@example.com',
            'contact_phone' => '08111111111',
            'status' => 'pending_payment',
            'expires_at' => now()->addMinutes(15),
        ]);

        BookingPassenger::create([
            'booking_id' => $booking1->id,
            'title' => 'Tn',
            'full_name' => 'Ahmad Dahlan',
        ]);

        $booking2 = Booking::create([
            'booking_code' => '1T-BETA02',
            'user_id' => $this->customerUser->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 1,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 1240000,
            'contact_name' => 'Kartini Putri',
            'contact_email' => 'kartini@example.com',
            'contact_phone' => '08222222222',
            'status' => 'pending_payment',
            'expires_at' => now()->addMinutes(15),
        ]);

        BookingPassenger::create([
            'booking_id' => $booking2->id,
            'title' => 'Ny',
            'full_name' => 'Kartini Putri',
        ]);

        // Search by PNR code
        $pnrSearch = $this->getJson('/api/admin/bookings?search=ALPHA1')
            ->assertOk();
        $this->assertCount(1, $pnrSearch->json('data'));
        $this->assertEquals('1T-ALPHA1', $pnrSearch->json('data.0.booking_code'));

        // Search by Passenger name
        $nameSearch = $this->getJson('/api/admin/bookings?search=Kartini')
            ->assertOk();
        $this->assertCount(1, $nameSearch->json('data'));
        $this->assertEquals('1T-BETA02', $nameSearch->json('data.0.booking_code'));
    }

    public function test_admin_can_view_booking_detail_with_passenger_manifest(): void
    {
        Sanctum::actingAs($this->adminUser);

        $booking = Booking::create([
            'booking_code' => '1T-DETAIL99',
            'user_id' => $this->customerUser->id,
            'flight_id' => $this->flight->id,
            'cabin_class' => 'economy',
            'trip_type' => 'one_way',
            'passenger_count' => 2,
            'unit_price' => 1000000,
            'admin_fee' => 25000,
            'total_amount' => 2455000,
            'contact_name' => 'Rangga Sasana',
            'contact_email' => 'rangga@example.com',
            'contact_phone' => '081234567899',
            'status' => 'paid',
            'paid_at' => now(),
            'expires_at' => now()->addMinutes(15),
        ]);

        BookingPassenger::create([
            'booking_id' => $booking->id,
            'title' => 'Tn',
            'full_name' => 'Rangga Sasana',
            'seat_number' => '14A',
            'ticket_number' => '1T-' . $booking->id . '1234-1',
        ]);

        BookingPassenger::create([
            'booking_id' => $booking->id,
            'title' => 'Ny',
            'full_name' => 'Cinta Sasana',
            'seat_number' => '14B',
            'ticket_number' => '1T-' . $booking->id . '1234-2',
        ]);

        Payment::create([
            'booking_id' => $booking->id,
            'payment_method_id' => $this->paymentMethod->id,
            'reference_code' => 'PAY-DETAIL99',
            'amount' => 2455000,
            'status' => 'success',
            'paid_at' => now(),
            'expires_at' => now()->addMinutes(15),
        ]);

        $this->getJson("/api/admin/bookings/{$booking->booking_code}")
            ->assertOk()
            ->assertJsonPath('booking_code', '1T-DETAIL99')
            ->assertJsonPath('contact_name', 'Rangga Sasana')
            ->assertJsonPath('flight.flight_number', 'GA-404')
            ->assertJsonCount(2, 'passengers')
            ->assertJsonPath('passengers.0.full_name', 'Rangga Sasana')
            ->assertJsonPath('passengers.1.full_name', 'Cinta Sasana')
            ->assertJsonCount(1, 'payments');
    }

    public function test_admin_can_manually_verify_pending_payment_booking(): void
    {
        Sanctum::actingAs($this->adminUser);

        $booking = Booking::create([
            'booking_code' => '1T-MANUAL01',
            'user_id' => $this->customerUser->id,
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

        $payment = Payment::create([
            'booking_id' => $booking->id,
            'payment_method_id' => $this->paymentMethod->id,
            'reference_code' => 'PAY-MANUAL01',
            'amount' => 2455000,
            'status' => 'pending',
            'expires_at' => now()->addMinutes(15),
        ]);

        $response = $this->postJson("/api/admin/bookings/{$booking->booking_code}/verify-manual")
            ->assertOk();

        // Booking status must transition to paid
        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => 'paid',
        ]);

        // Existing payment record must be updated to success
        $this->assertDatabaseHas('payments', [
            'id' => $payment->id,
            'status' => 'success',
        ]);

        // Passengers must be issued ticket numbers starting with 1T- and allocated seats
        $pax1->refresh();
        $pax2->refresh();

        $this->assertNotNull($pax1->ticket_number);
        $this->assertStringStartsWith('1T-', $pax1->ticket_number);
        $this->assertNotNull($pax1->seat_number);

        $this->assertNotNull($pax2->ticket_number);
        $this->assertStringStartsWith('1T-', $pax2->ticket_number);
        $this->assertNotNull($pax2->seat_number);
        $this->assertNotEquals($pax1->seat_number, $pax2->seat_number);
    }

    public function test_admin_manual_verification_on_already_paid_booking_returns_success(): void
    {
        Sanctum::actingAs($this->adminUser);

        $booking = Booking::create([
            'booking_code' => '1T-ALREADYPAID',
            'user_id' => $this->customerUser->id,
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
            'status' => 'paid',
            'paid_at' => now(),
            'expires_at' => now()->addMinutes(15),
        ]);

        $this->postJson("/api/admin/bookings/{$booking->booking_code}/verify-manual")
            ->assertOk()
            ->assertJson(['message' => 'Pesanan ini sudah berstatus LUNAS.']);
    }

    public function test_admin_manual_verification_on_cancelled_booking_returns_422(): void
    {
        Sanctum::actingAs($this->adminUser);

        $booking = Booking::create([
            'booking_code' => '1T-WAS-CANCELLED',
            'user_id' => $this->customerUser->id,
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
            'status' => 'cancelled',
            'expires_at' => now()->addMinutes(15),
        ]);

        $this->postJson("/api/admin/bookings/{$booking->booking_code}/verify-manual")
            ->assertStatus(422)
            ->assertJson(['message' => 'Pesanan yang telah dibatalkan tidak dapat diverifikasi secara manual.']);
    }
}
