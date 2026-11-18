<?php

use App\Http\Controllers\Api\Admin\AdminBookingController;
use App\Http\Controllers\Api\Admin\AdminFlightController;
use App\Http\Controllers\Api\Admin\AdminMasterController;
use App\Http\Controllers\Api\AirportController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\FlightController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\VoucherController;
use Illuminate\Support\Facades\Route;

// Public authentication routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public airport, search, calendar, and vouchers routes
Route::get('/airports', [AirportController::class, 'index']);
Route::get('/flights/search', [FlightController::class, 'search']);
Route::get('/flights/{id}/seats', [FlightController::class, 'seats']);
Route::get('/fares/calendar', [FlightController::class, 'calendar']);
Route::get('/aircraft/seatmap', [FlightController::class, 'seats']);
Route::get('/payment-methods', [PaymentController::class, 'methods']);
Route::get('/vouchers/active', [VoucherController::class, 'getActiveVouchers']);
Route::post('/vouchers/validate', [VoucherController::class, 'validateVoucher']);

// Protected customer routes (Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Bookings
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::get('/bookings', [BookingController::class, 'index']);
    Route::get('/bookings/{kode}', [BookingController::class, 'show']);
    Route::post('/bookings/{kode}/cancel', [BookingController::class, 'cancel']);
    Route::post('/bookings/{kode}/check-in', [BookingController::class, 'checkIn']);
    Route::get('/bookings/{kode}/price-breakdown', [BookingController::class, 'priceBreakdown']);
    Route::get('/orders/{kode}/price-breakdown', [BookingController::class, 'priceBreakdown']);

    // Payments & Grace Period
    Route::post('/bookings/{kode}/pay', [PaymentController::class, 'pay']);
    Route::post('/payments/{referensi}/simulate', [PaymentController::class, 'simulate']);
    Route::post('/bookings/{kode}/verify-payment', [PaymentController::class, 'verifyPayment']);
    Route::post('/orders/{kode}/verify-payment', [PaymentController::class, 'verifyPayment']);
});

// Protected admin routes (Sanctum + EnsureUserIsAdmin)
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    // Dashboard Stats
    Route::get('/stats', [AdminMasterController::class, 'stats']);

    // Flight Management CRUD
    Route::get('/flights', [AdminFlightController::class, 'index']);
    Route::post('/flights', [AdminFlightController::class, 'store']);
    Route::get('/flights/{id}', [AdminFlightController::class, 'show']);
    Route::put('/flights/{id}', [AdminFlightController::class, 'update']);
    Route::delete('/flights/{id}', [AdminFlightController::class, 'destroy']);

    // Bookings Monitoring & Manual Verification
    Route::get('/bookings', [AdminBookingController::class, 'index']);
    Route::get('/bookings/{kode}', [AdminBookingController::class, 'show']);
    Route::post('/bookings/{kode}/verify-manual', [AdminBookingController::class, 'verifyManual']);

    // Master Data: Airports
    Route::get('/airports', [AdminMasterController::class, 'airportsIndex']);
    Route::post('/airports', [AdminMasterController::class, 'airportsStore']);
    Route::put('/airports/{id}', [AdminMasterController::class, 'airportsUpdate']);
    Route::delete('/airports/{id}', [AdminMasterController::class, 'airportsDestroy']);

    // Master Data: Airlines
    Route::get('/airlines', [AdminMasterController::class, 'airlinesIndex']);
    Route::post('/airlines', [AdminMasterController::class, 'airlinesStore']);
    Route::put('/airlines/{id}', [AdminMasterController::class, 'airlinesUpdate']);
    Route::delete('/airlines/{id}', [AdminMasterController::class, 'airlinesDestroy']);

    // Master Data: Vouchers
    Route::get('/vouchers', [AdminMasterController::class, 'vouchersIndex']);
    Route::post('/vouchers', [AdminMasterController::class, 'vouchersStore']);
    Route::put('/vouchers/{id}', [AdminMasterController::class, 'vouchersUpdate']);
    Route::delete('/vouchers/{id}', [AdminMasterController::class, 'vouchersDestroy']);
});
