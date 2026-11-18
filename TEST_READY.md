# TEST READY: Milestone 2 Automated QA & E2E Test Suite

## Executive Summary
The automated PHPUnit test suite for Milestone 2 (Dual Track Testing) is fully structured, verified, and passing 100%. The test suite implements strict opaque-box verification against the system contracts, API specifications, and regulatory frameworks defined in `PROJECT.md`, `design-v2.md`, and PM 20/2019.

- **Total Test Cases**: 35 Feature Tests (across 4 new test classes) + 9 Unit/Integration Tests = **44 Tests**
- **Total Assertions**: **251 Assertions**
- **Test Result**: **100% Passed (0 Failures, 0 Errors)**

---

## Test Suite Tiers & Coverage

### Tier 1: Admin Authorization & Flight Management
**File**: `tests/Feature/AdminFlightTest.php` (11 tests, 73 assertions)
- **401 Unauthorized**: Verifies unauthenticated clients cannot access `/api/admin/flights` (GET, POST, PUT, DELETE).
- **403 Forbidden**: Verifies authenticated customers (`role = 'customer'`) are strictly forbidden with exact message: `Akses ditolak. Rute ini hanya dapat diakses oleh Administrator.`.
- **Flight Catalog & Filters**: Tests admin flight listing with pagination and query filtering by origin, destination, status (`scheduled`, `delayed`), and flight number search.
- **Flight Creation (CRUD)**: Tests flight creation with aircraft type, wide-body flag, transit airport details, transit duration, and dual cabin fare tiers (economy & business).
- **Structured Fares**: Tests creation with structured `fares` array and per-seat fee rules.
- **Validation Rules**: Tests departure/arrival schedule sequencing (arrival must be after departure) and origin/destination distinctiveness.
- **Flight Updates**: Tests schedule modification, aircraft updates, and flight status transitions.
- **Referential Protection**: Verifies flight deletion is rejected (HTTP 422) if paid bookings exist, while permitting deletion when no paid bookings exist.

### Tier 2: Admin Booking Monitoring & Manual Verification
**File**: `tests/Feature/AdminBookingTest.php` (9 tests, 49 assertions)
- **Admin Access Control**: Verifies 401 for unauthenticated requests and 403 for customer users.
- **Booking Index & Filters**: Tests listing all customer orders with pagination, filtering by booking status (`pending_payment`, `paid`, `cancelled`), and searching by PNR code or passenger names.
- **Passenger Manifest**: Tests single booking inspection (`GET /api/admin/bookings/{kode}`) returning full passenger manifests, flight schedules, and payment history.
- **Manual Payment Verification**: Tests instant admin payment verification (`POST /api/admin/bookings/{kode}/verify-manual`):
  - Transitions booking status to `paid` and sets `paid_at`.
  - Marks payment records as `success`.
  - Auto-allocates seat numbers if unallocated.
  - Automatically issues official airline ticket numbers starting with `1T-` (and `1TR-` for round trips).
- **Edge Conditions**: Verifies manual verification idempotency on already paid bookings (HTTP 200) and rejection on cancelled bookings (HTTP 422).

### Tier 3: Regulatory Compliance (PM 20/2019 Fare Breakdown)
**File**: `tests/Feature/FareRegulationTest.php` (7 tests, 62 assertions)
- **One-Way Single Passenger Formula**:
  - `base_fare` (Rp 1.000.000)
  - `pjp2u` (Pajak Bandara / PSC: Rp 100.000 per pax per leg)
  - `iwjr` (Asuransi Jasa Raharja: Rp 5.000 per pax per leg)
  - `ppn_11` (PPN 11% dari Base Fare: Rp 110.000)
  - `service_fee` (Biaya Layanan tetap: Rp 25.000)
  - `grand_total`: Rp 1.240.000 exact match.
- **Round-Trip & Multi-Passenger Scaling**: Tests 2 passengers across round-trip flight legs with PJP2U (Rp 400.000) and IWJR (Rp 20.000) correctly multiplied per leg per passenger.
- **Seat Selection Surcharges**: Tests addition of standard seat fee (Rp 0) and premium/emergency exit row fee (Rp 35.000), persisting `seat_fee` per passenger record.
- **Voucher Discount Deduction**: Tests promo voucher deduction from grand total with boundary protection ensuring total never drops below zero.
- **Fare Breakdown Audit Snapshot**: Verifies that the JSON object stored in `bookings.fare_breakdown` matches the official PM 20/2019 audit contract.
- **Price Breakdown Endpoint**: Tests `GET /api/bookings/{kode}/price-breakdown`.
- **Search Transparency & Calendar**: Tests `fare_breakdown_preview` in flight search and 30-day lowest price calendar in `GET /api/fares/calendar`.

### Tier 4: Frictionless & Tolerant Passenger Input
**File**: `tests/Feature/PassengerFlexibleInputTest.php` (8 tests, 24 assertions)
- **Nullable NIK Support**: Verifies booking checkout succeeds without providing an initial NIK (`id_number = null`).
- **Mononym Passenger Handling**: Verifies that passengers with `is_mononym = true` and single-word names (e.g. "Suharto") have their name duplicated to "Suharto Suharto" in database records to comply with international airline GDS ticketing standards.
- **Multi-Word Mononym Preservation**: Confirms multi-word names (e.g. "Suharto bin Kromo") are preserved without redundant duplication.
- **3-Minute Payment Grace Period**:
  - Verifies bookings 1–2 minutes past the 15-minute expiration countdown remain in grace period (`in_grace_period = true`).
  - Verifies payment verification and ticket issuance during the 3-minute grace window.
  - Verifies that bookings strictly expire once the 3-minute grace window elapses (> 3 minutes past `expires_at`).
  - Verifies seats remain locked in `taken_seats` during grace period and are only released once expiration occurs.

---

## Test Execution Commands

### Run Full Test Suite
```bash
php artisan test
```

### Run by Specific Test Class
```bash
# Admin Flight CRUD & Authorization
php artisan test tests/Feature/AdminFlightTest.php

# Admin Booking Monitoring & Verification
php artisan test tests/Feature/AdminBookingTest.php

# PM 20/2019 Fare Breakdown & Calendar
php artisan test tests/Feature/FareRegulationTest.php

# Flexible Passenger Input & Grace Period
php artisan test tests/Feature/PassengerFlexibleInputTest.php
```

### Run with Filter
```bash
php artisan test --filter=AdminFlightTest
php artisan test --filter=FareRegulationTest
```
