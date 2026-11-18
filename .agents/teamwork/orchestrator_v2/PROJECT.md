# Project: Sky Journey v2.1 & Admin Portal

## Architecture
- **Framework**: Laravel 12 (API Backend) + React 19 / Vite / Tailwind v4 (Frontend SPA).
- **Authentication**: Laravel Sanctum for API token authentication, `EnsureUserIsAdmin` middleware for `/api/admin/*`.
- **Database**: MySQL, updated schema with DBML documentation, aircraft type, transit details, flexible passengers, PM 20/2019 fare breakdown audit snapshots.
- **Frontend Architecture**:
  - `SceneProvider`: reactive data attribute `<body data-scene="climb|ground|cruise">` with motion tokens.
  - Native aviation components (RouteMap, RunwayStepper, HoldingLoader, TakeoffSequence, TearStub, FastCloudPass).
  - Admin Portal under `/admin` with AdminLayout, Dashboard, Flights CRUD, Bookings Monitoring, and Master Data.
- **Regulatory Compliance**: PM 20/2019 transparent fare breakdown (Base Fare, PJP2U, IWJR, PPN 11%, Service Fee).

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Database Schema & DBML Update | Update schema_1tiket.dbml and DB_SCHEMA_1Tiket.md with aircraft type, transit, flexible NIK, mononym, PM 20/2019 breakdown | M1 | implementation_plan §2 |
| 2 | Laravel Migrations & Seeders | Migration for flights, flight_fares, booking_passengers, bookings, and AdminUserSeeder (admin@1tiket.test) | M1 | implementation_plan §2 |
| 3 | Admin Auth & Middleware | EnsureUserIsAdmin middleware rejecting non-admins with 403 on /api/admin/* | M1 | implementation_plan §3.1 |
| 4 | Admin Flight Controller | CRUD operations for flights and flight fares (/api/admin/flights) | M1 | implementation_plan §3.2 |
| 5 | Admin Booking Controller | List all customer bookings, inspect details, manual payment verification (/api/admin/bookings) | M1 | implementation_plan §3.2 |
| 6 | Admin Master Data Controller | CRUD for airports, airlines, and vouchers (/api/admin/airports, etc.) | M1 | implementation_plan §3.2 |
| 7 | Customer API Enhancements | 30-day fare calendar (/api/fares/calendar), PM 20/2019 transparent breakdown, payment grace period check | M1 | implementation_plan §3.3 |
| 8 | E2E QA Test Suite | Automated PHPUnit feature tests for Admin auth/CRUD, fare calculation PM 20/2019, tolerant passenger input | M2 | implementation_plan §5.1 |
| 9 | Tailwind v4 & Design Tokens | Setup sky-500 (#246DB0), cloud palette, beacon/go/stop signals, local display/UI/mono fonts in app.css | M3 | implementation_plan §4.1 |
| 10 | Aviation Signature Components | RouteMap (S1), RunwayStepper (S3), HoldingLoader (S4), TakeoffSequence (S5), TearStub (S6), FastCloudPass (S7), cleanup v1 slop | M3 | implementation_plan §4.2 |
| 11 | Customer UI Overhaul | FlightCard (clean/non-flap), CabinSeatMap (360px mobile responsive, direct seat price labels), PriceBar (PM 20/2019 sheet), PassengerPage (optional NIK, mononym), PaymentPage (QRIS + 3-min grace period), DemoPanel | M3 | implementation_plan §4.3 |
| 12 | Admin Portal UI | /admin layout with sidebar, AdminDashboardPage, AdminFlightsPage (add/edit modal), AdminBookingsPage (search & verify), AdminMasterDataPage | M4 | implementation_plan §4.4 |
| 13 | Full Build & Verification | npm run build passes without errors, php artisan test passes 100%, E2E and manual verification complete | M5 | implementation_plan §5.2 |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Backend Foundation | DBML, Migrations, Seeders, Admin Controllers, PM 20/2019 API enhancements | none | IN_PROGRESS |
| M2 | QA & Test Suite | Feature tests for Admin, PM 20/2019, and Passenger input flexibility | M1 | PLANNED |
| M3 | Frontend Sky Journey v2.1 | Tailwind v4 tokens, SceneProvider, Aviation components, Customer pages overhaul | M1 | PLANNED |
| M4 | Frontend Admin Portal | /admin route, AdminLayout, Dashboard, Flights CRUD, Bookings Monitoring, Master Data | M1 | PLANNED |
| M5 | E2E Integration & Final Audit | 100% PHPUnit tests, npm run build, responsive 360px check, Forensic Audit | M1, M2, M3, M4 | PLANNED |

## Interface Contracts
### Admin API
- `POST /api/login` -> `{ token, user: { role: 'admin'|'customer', ... } }`
- `GET /api/admin/flights` -> Paginated flights list with fare breakdowns & transit details
- `POST /api/admin/flights` -> Payload: `{ flight_number, airline_id, origin_airport_id, destination_airport_id, departure_time, arrival_time, aircraft_type, is_wide_body, transit_airport_id?, transit_duration_minutes?, economy_fare, business_fare }`
- `PUT /api/admin/flights/{id}` -> Updates flight details and fares
- `DELETE /api/admin/flights/{id}` -> Deletes/cancels flight
- `GET /api/admin/bookings` -> Paginated booking orders with filter & search
- `GET /api/admin/bookings/{code}` -> Detailed booking manifest & payment log
- `POST /api/admin/bookings/{code}/verify-manual` -> Force verifies order to 'paid' status
- `GET /api/fares/calendar?from=...&to=...&month=...` -> Daily lowest fares for 30 days

### Fare Breakdown Structure (PM 20/2019)
```json
{
  "base_fare": 1000000,
  "pjp2u": 100000,
  "iwjr": 5000,
  "ppn_11": 110000,
  "service_fee": 25000,
  "seat_fees": 0,
  "addons_total": 0,
  "discount_total": 0,
  "grand_total": 1240000
}
```

## Code Layout
- Backend Models: `app/Models/Flight.php`, `app/Models/FlightFare.php`, `app/Models/Booking.php`, `app/Models/BookingPassenger.php`, `app/Models/User.php`
- Middleware: `app/Http/Middleware/EnsureUserIsAdmin.php`
- Admin Controllers: `app/Http/Controllers/Api/Admin/AdminFlightController.php`, `AdminBookingController.php`, `AdminMasterController.php`
- Customer Controllers: `app/Http/Controllers/Api/FlightController.php`, `BookingController.php`, `PaymentController.php`
- Migrations: `database/migrations/2026_10_29_000001_enhance_flights_passengers_and_admin_support.php`
- Seeders: `database/seeders/AdminUserSeeder.php`, `database/seeders/DatabaseSeeder.php`
- Tests: `tests/Feature/AdminFlightTest.php`, `tests/Feature/AdminBookingTest.php`, `tests/Feature/FareRegulationTest.php`, `tests/Feature/PassengerFlexibleInputTest.php`
- Frontend Aviation Components: `resources/js/components/aviation/*`
- Frontend Customer Components: `resources/js/components/FlightCard.jsx`, `CabinSeatMap.jsx`, `PriceBar.jsx`, `resources/js/pages/PassengerPage.jsx`, `PaymentPage.jsx`, `resources/js/components/demo/DemoPanel.jsx`
- Frontend Admin Components: `resources/js/components/admin/AdminLayout.jsx`, `resources/js/pages/admin/AdminDashboardPage.jsx`, `AdminFlightsPage.jsx`, `AdminBookingsPage.jsx`, `AdminMasterDataPage.jsx`
- CSS / Motion: `resources/css/app.css`, `resources/js/scenes/SceneProvider.jsx`, `resources/js/design/motion.js`
