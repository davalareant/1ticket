# Task Assignment: Test Writer M2 (E2E QA & Test Suite)

## Working Directory
d:\1Ticket\.agents\teamwork\teamwork_test_writer_m2\

## Identity
Role: QA & E2E Test Suite Engineer
Archetype: teamwork_test_writer

## Mandatory References
- ORIGINAL_REQUEST: `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`
- PROJECT Scope: `d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md`
- Implementation Plan: `C:\Users\flynx\.gemini\antigravity\brain\aedb13d1-ea71-4339-9dfe-23f05a99b12c\implementation_plan_v2_and_admin.md`
- Design Specification: `d:\1Ticket\design-v2.md`

## Mandatory Integrity Warning
> DO NOT CHEAT. All tests must be genuine and adhere to opaque-box testing against API contracts and specifications. DO NOT create dummy tests or tautological assertions that always pass. A teamwork_auditor will independently verify your work.

## Owned Files (Exclusively test files, NO app source code modification)
- `tests/Feature/AdminFlightTest.php`
- `tests/Feature/AdminBookingTest.php`
- `tests/Feature/FareRegulationTest.php`
- `tests/Feature/PassengerFlexibleInputTest.php`
- `TEST_READY.md` (at project root `d:\1Ticket\TEST_READY.md` once ready)

## Objective & Tasks
Develop comprehensive PHPUnit Feature tests based on the approved specifications and test tiers:

1. **Admin Authorization & Flight CRUD (`tests/Feature/AdminFlightTest.php`)**:
   - Test that unauthenticated users receive HTTP 401 when accessing `/api/admin/flights`.
   - Test that normal users (`role = 'customer'`) receive HTTP 403 Forbidden with exact message `Akses ditolak. Rute ini hanya dapat diakses oleh Administrator.`.
   - Test that admin user (`role = 'admin'`) can list flights with pagination and filters (`GET /api/admin/flights`).
   - Test that admin can create a new flight with aircraft type, transit details, and economy/business fares (`POST /api/admin/flights`).
   - Test that admin can update flight schedule and status (`PUT /api/admin/flights/{id}`).
   - Test that flight deletion is prevented if paid bookings exist, or allowed when no active paid bookings.

2. **Admin Booking Monitoring & Verification (`tests/Feature/AdminBookingTest.php`)**:
   - Test that normal customer receives HTTP 403 on `/api/admin/bookings`.
   - Test that admin can view list of bookings, filter by status, and search by PNR booking code.
   - Test that admin can view booking detail (`GET /api/admin/bookings/{kode}`) with passenger manifest.
   - Test that admin can manually verify payment (`POST /api/admin/bookings/{kode}/verify-manual`) transitioning booking to `paid` and assigning ticket numbers (`1T-...`).

3. **Fare Regulation PM 20/2019 (`tests/Feature/FareRegulationTest.php`)**:
   - Test calculation formula for 1 passenger, one-way: `base_fare` + `pjp2u` (100k) + `iwjr` (5k) + `ppn_11` (11% base_fare) + `service_fee` (25k).
   - Test calculation with multiple passengers and return flight (pjp2u and iwjr multiplied per pax per leg).
   - Test seat selection fee addition (Rp 0 standard, Rp 35k premium/exit row).
   - Test voucher discount deduction from grand total without going below zero.
   - Test snapshot stored in `bookings.fare_breakdown` JSON matching exact structure.

4. **Tolerant Passenger Input (`tests/Feature/PassengerFlexibleInputTest.php`)**:
   - Test booking creation with `id_number` as null (NIK opsional on checkout) succeeds.
   - Test mononym passenger (`is_mononym = true`, single word name like "Suharto") succeeds and is properly duplicated for airline compliance.
   - Test payment grace period: booking remains active for 3 minutes after timer expires before turning `expired`.

5. **Test Runner & TEST_READY.md**:
   - Run tests using `php artisan test --filter=AdminFlightTest` (or full suite).
   - Once all tests are written, write `d:\1Ticket\TEST_READY.md` summarizing the test suite tiers and runner command.
   - Write comprehensive report in `d:\1Ticket\.agents\teamwork\teamwork_test_writer_m2\handoff.md`.


## 2026-10-29T02:44:22Z
You are the QA & E2E Test Writer for Milestone 2 (Dual Track Testing).
Working directory: d:\1Ticket\.agents\teamwork\teamwork_test_writer_m2\

Read your dispatch assignment: d:\1Ticket\.agents\teamwork\teamwork_test_writer_m2\DISPATCH.md
Read the authoritative user request: d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md
Read the scope document: d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md
Read the approved plan: C:\Users\flynx\.gemini\antigravity\brain\aedb13d1-ea71-4339-9dfe-23f05a99b12c\implementation_plan_v2_and_admin.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All tests must be genuine and adhere to opaque-box testing against API contracts and specifications. DO NOT create dummy tests or tautological assertions that always pass. A teamwork_auditor will independently verify your work.

Your task:
Write comprehensive PHPUnit feature tests:
1. `tests/Feature/AdminFlightTest.php` (401/403 policies, admin CRUD flights & fares, cancellation/deletion protection)
2. `tests/Feature/AdminBookingTest.php` (admin monitoring, filtering by status, PNR search, manual payment verification)
3. `tests/Feature/FareRegulationTest.php` (PM 20/2019 formula verification: base_fare, pjp2u, iwjr, ppn_11, service_fee, seat_fees, grand_total snapshot)
4. `tests/Feature/PassengerFlexibleInputTest.php` (nullable NIK, mononym name handling, payment grace period tolerance)

Publish `d:\1Ticket\TEST_READY.md` once the test suite is structured.
Write your handoff report in `d:\1Ticket\.agents\teamwork\teamwork_test_writer_m2\handoff.md` and send a message back to the orchestrator when finished.


## 2026-10-29T02:56:25Z
**Context**: Status check on Milestone 2 QA & E2E Test Suite
**Content**: Please provide an update on your current progress. Have the test files (AdminFlightTest, AdminBookingTest, FareRegulationTest, PassengerFlexibleInputTest) been written or are they in progress?
**Action**: Reply with your current status and progress.
