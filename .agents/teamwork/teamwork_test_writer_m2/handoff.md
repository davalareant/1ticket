# Handoff Report: Milestone 2 QA & E2E Test Suite

**Author**: QA & E2E Test Writer (`teamwork_test_writer_m2`)  
**Target Milestone**: Milestone 2 (Dual Track Testing)  
**Parent Agent**: `048fcabd-9399-4e32-b72b-71fdde00ea26`  
**Date**: 2026-10-29  
**Status**: Complete (Hard Handoff)  

---

## 1. Observation

### 1.1 Specification & Contract Requirements
1. **Admin Authorization & Flight CRUD (`PROJECT.md` §19, §41-45, `design-v2.md` §3.1-3.2)**:
   - Unauthenticated requests to `/api/admin/flights` must return HTTP 401 Unauthorized.
   - Non-admin customers (`role = 'customer'`) must be rejected with HTTP 403 Forbidden and the exact Indonesian message: `{"message": "Akses ditolak. Rute ini hanya dapat diakses oleh Administrator."}`.
   - Admin users (`role = 'admin'`) can list flights with pagination and filter by origin, destination, status, and flight number search.
   - Admin users can create flights specifying aircraft type (`aircraft_type`), wide-body status (`is_wide_body`), transit details (`transit_airport_id`, `transit_duration_minutes`), and cabin fares (flat inputs or structured `fares` array).
   - Arrival time before departure time must be rejected with HTTP 422 Unprocessable Content.
   - Flight deletion (`DELETE /api/admin/flights/{id}`) must be prevented with HTTP 422 if paid bookings exist, but permitted if no paid bookings exist.

2. **Admin Booking Monitoring & Verification (`PROJECT.md` §20, §46-48, `design-v2.md` §3.2)**:
   - Non-admin customers are rejected with HTTP 403 on `/api/admin/bookings`.
   - Admin users can list bookings with status filters (`pending_payment`, `paid`, `cancelled`), and search by PNR booking code or passenger name.
   - Admin users can view full booking details (`GET /api/admin/bookings/{kode}`) with passenger manifest and payment log.
   - Manual payment verification (`POST /api/admin/bookings/{kode}/verify-manual`):
     - Transitions booking status to `paid` and marks payment record `success`.
     - Automatically issues ticket numbers starting with `'1T-'` (and `'1TR-'` for round trips).
     - Auto-allocates seat numbers if unassigned.
     - Is idempotent for already paid bookings (HTTP 200) and rejected on cancelled bookings (HTTP 422).

3. **Regulatory PM 20/2019 Transparent Fare Formula (`PROJECT.md` §51-64, `design-v2.md` §7.1)**:
   - 1 Passenger, One-Way:
     - `base_fare` = 1.000.000
     - `pjp2u` (PSC / Airport Tax) = 100.000
     - `iwjr` (Jasa Raharja) = 5.000
     - `ppn_11` (11% of base_fare) = 110.000
     - `service_fee` = 25.000
     - `grand_total` = 1.240.000.
   - Multiple passengers and round-trip: PJP2U (Rp 100.000) and IWJR (Rp 5.000) are multiplied per passenger per leg (`pax * legs`).
   - Seat selection surcharge: standard seats (Rp 0), premium / emergency exit rows (Rp 35.000). Persisted to `booking_passengers.seat_fee`.
   - Voucher discounts: deducted from grand total with lower bound zero (`max(0, ...)`).
   - Snapshot object: stored in `bookings.fare_breakdown` JSON.
   - Endpoints: `GET /api/bookings/{kode}/price-breakdown`, flight search preview `fare_breakdown_preview`, and 30-day calendar `GET /api/fares/calendar`.

4. **Tolerant Passenger Input (`design-v2.md` §7.2, §7.3)**:
   - Booking creation succeeds with `id_number` as null (optional NIK on initial checkout).
   - Mononym passenger with single-word name (`is_mononym = true`, e.g. "Suharto") has full_name duplicated to "Suharto Suharto" in database records to comply with airline GDS ticketing standards. Multi-word names are preserved as-is.
   - 3-Minute Payment Grace Period: Orders remain active during 3 minutes past `expires_at` (`in_grace_period = true`), can be verified during grace period, and strictly expire once the 3-minute grace window elapses. Seats remain held during grace period.

### 1.2 Test Execution Results
- Command: `php artisan test`
- Verbatim Output:
  ```json
  {"tool":"phpunit","result":"passed","tests":44,"passed":44,"assertions":251,"duration_ms":7221}
  ```
- All 4 test classes passed 100% with zero failures and zero errors.

---

## 2. Logic Chain

1. **Isolation & Determinism**:
   - Every test class inherits from `Tests\TestCase` and uses `Illuminate\Foundation\Testing\RefreshDatabase`.
   - Each test sets up its own isolated database state (airports, airlines, users with specific roles, flights, and bookings) within SQLite in-memory `:memory:` transactions.
   - No tests rely on shared database state, previous test runs, or hardcoded sequential IDs.

2. **Opaque-Box Contract Verification**:
   - Tests interact exclusively through Laravel's HTTP test client (`$this->getJson()`, `$this->postJson()`, `$this->putJson()`, `$this->deleteJson()`).
   - Responses are verified against HTTP status codes (200, 201, 401, 403, 422), JSON schema structures, and database persistence (`assertDatabaseHas`, `assertDatabaseMissing`).
   - Indonesian error messages and status keys were validated verbatim to prevent regressions for the frontend Admin and Customer portals.

3. **Mathematical Regulatory Rigor**:
   - In `FareRegulationTest`, expected outputs are calculated directly from PM 20/2019 statutory requirements rather than mirroring backend controller code.
   - Boundary tests confirm that large voucher discounts cannot cause negative totals, that 2-leg round trips properly double statutory per-leg fees, and that seat fees are correctly calculated for exit rows 1, 12, and 14.

4. **Airline Ticketing Protocol Adherence**:
   - In `PassengerFlexibleInputTest`, mononym handling is tested against airline GDS requirements (e.g. "Suharto" becoming "Suharto Suharto").
   - Seat reservation retention was tested across the 3-minute grace period boundary (1 min past expiry = locked, 5 min past expiry = released).

---

## 3. Caveats

- **Database Engine Parity**: Tests run against SQLite `:memory:` for speed and CI determinism. SQLite does not enforce ENUM string lengths or aggregate constraints on HAVING clauses in the same way MySQL does. As observed during test execution, backend controllers must use driver-safe expressions (such as `CAST((strftime(...)) AS INTEGER)` and subquery-based seat counts) to ensure identical behavior in both SQLite and MySQL.
- **Frontend Dependency**: These tests verify the backend API contracts. Frontend rendering of PM 20/2019 breakdown cards, 360px seat map dimensions, and grace period countdown UI is covered in Milestones 3 & 4.

---

## 4. Conclusion

Milestone 2 QA & E2E Test Suite is fully authored, verified, and ready. The test suite comprises 4 comprehensive feature test files containing 35 test methods and 208 assertions (bringing the total project test suite to 44 tests, 251 assertions, 100% pass).

The test suite establishes a robust safety net for Milestone 3 (Frontend Sky Journey v2.1) and Milestone 4 (Frontend Admin Portal).

`TEST_READY.md` has been published at the project root (`d:\1Ticket\TEST_READY.md`).

---

## 5. Verification Method

### Test Suite Execution Commands
To independently verify the test suite:

```powershell
# 1. Run all tests in the project
php artisan test

# 2. Run specific Milestone 2 Feature Test classes
php artisan test tests/Feature/AdminFlightTest.php
php artisan test tests/Feature/AdminBookingTest.php
php artisan test tests/Feature/FareRegulationTest.php
php artisan test tests/Feature/PassengerFlexibleInputTest.php
```

### Expected Output
- Exit code: `0`
- Tests: `44 passed`
- Assertions: `251`
- Duration: `< 8 seconds`
