# Dispatch Log

## 2026-10-29T02:33:33Z
Sender: d1e39b9b-a6ff-49c7-8ae8-32e3feea3091
Priority: MESSAGE_PRIORITY_HIGH

Eksekusi menyeluruh implementasi design-v2.md ("Sky Journey v2.1") dan penambahan Modul Admin (CRUD Penerbangan, Pengaturan Tarif & Kapasitas, Monitoring Pemesanan Tiket Pelanggan, dan Master Data) berdasarkan rencana yang telah disetujui di file `implementation_plan_v2_and_admin.md`.

Working directory: d:\1Ticket

Cakupan Tugas Tim (Teamwork):
1. **Track Backend Engineer**:
   - Perbarui skema database: `schema_1tiket.dbml` dan `DB_SCHEMA_1Tiket.md`.
   - Buat migrasi Laravel baru untuk mendukung tipe pesawat (`aircraft_type`, `is_wide_body`), info transit, relaksasi NIK (nullable), nama mononim (`is_mononym`), struktur breakdown tarif PM 20/2019, dan role admin.
   - Siapkan seeder admin default (`admin@1tiket.test` / password).
   - Implementasikan middleware `EnsureUserIsAdmin` untuk proteksi rute `/api/admin/*`.
   - Buat controller Admin: `AdminFlightController` (CRUD flight & fares), `AdminBookingController` (monitoring & verifikasi manual), `AdminMasterController` (airports, airlines, vouchers).
   - Perbarui Customer API: endpoint kalender 30 hari `/api/fares/calendar`, rincian breakdown PM 20/2019 transparan, dan endpoint verifikasi grace period pembayaran.

2. **Track Frontend Engineer**:
   - Perbarui styling Tailwind v4 dan fondasi token warna/font di `resources/css/app.css` (Sky, Cloud, Beacon/Go/Stop, font lokal Display/UI/Mono, zero glassmorphism).
   - Buat `SceneProvider` (Climb, Ground, Cruise) dan integrasikan token motion.
   - Buat komponen aviasi: `RouteMap` (S1), `RunwayStepper` (S3), `HoldingLoader` (S4), `TakeoffSequence` (S5), `TearStub` (S6), `FastCloudPass` (S7). Hapus artefak v1 slop (Leaflet, confetti, sparkles, fake count).
   - Overhaul antarmuka pelanggan: `FlightCard` non-flap, `CabinSeatMap` responsif 360px dengan label harga kursi langsung dan penanganan multi-armada, `PriceBar` PM 20/2019, `PassengerPage` (NIK opsional + mononym), `PaymentPage` (QRIS seluler & grace period 3 menit), dan `DemoPanel` di pojok layar.
   - Bangun antarmuka Admin Portal (`/admin`): Layout admin dengan sidebar, Dashboard, Manajemen Penerbangan (tambah/edit penerbangan & tarif), Monitoring Pesanan pelanggan, dan Master Data.

3. **Track QA & Tester**:
   - Tulis feature tests PHPUnit untuk otorisasi admin & CRUD flight/booking.
   - Tulis feature tests untuk formula breakdown tarif PM 20/2019 dan toleransi input penumpang.
   - Verifikasi build `npm run build` dan `php artisan test` hingga lulus 100%.

Rujukan dokumen lengkap:
- `d:\1Ticket\design-v2.md`
- `d:\1Ticket\UX_AUDIT_REPORT.md`
- `C:\Users\flynx\.gemini\antigravity\brain\aedb13d1-ea71-4339-9dfe-23f05a99b12c\implementation_plan_v2_and_admin.md`
