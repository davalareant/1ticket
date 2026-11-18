# Skema Database 1Tiket (v2.1)

Skema ini untuk aplikasi pemesanan **tiket pesawat domestik Sky Journey (v2.1)** dengan dukungan penerbangan sekali jalan (*one-way*) dan pulang-pergi (*round-trip*), rincian transparansi tarif sesuai **PM 20/2019**, toleransi identitas penumpang (mononim & NIK opsional), masa tenggang pembayaran (*grace period* 3 menit), serta **Portal Admin** untuk manajemen operasional penerbangan dan data master.

Kode DBML lengkapnya ada di `schema_1tiket.dbml` (tempel ke [dbdiagram.io](https://dbdiagram.io/d) untuk melihat diagram visualnya).

## 1. Diagram Relasi

```mermaid
erDiagram
    users ||--o{ bookings : "membuat"
    airlines ||--o{ flights : "mengoperasikan"
    airports ||--o{ flights : "asal"
    airports ||--o{ flights : "tujuan"
    airports ||--o{ flights : "transit"
    flights ||--|{ flight_fares : "punya tarif"
    flights ||--o{ bookings : "dipesan outbound"
    flights ||--o{ bookings : "dipesan return"
    bookings ||--|{ booking_passengers : "berisi"
    bookings ||--o{ payments : "dibayar dengan"
    payment_methods ||--o{ payments : "dipakai di"
    vouchers ||--o{ bookings : "digunakan di"

    users {
        bigint id PK
        varchar email UK
        varchar name
        varchar role
        int points_balance
    }
    airports {
        bigint id PK
        char iata_code UK
        varchar city
        varchar timezone
        decimal latitude
        decimal longitude
    }
    airlines {
        bigint id PK
        varchar code UK
        varchar name
        varchar brand_color
    }
    flights {
        bigint id PK
        varchar flight_number
        varchar aircraft_type
        boolean is_wide_body
        bigint transit_airport_id FK
        int transit_duration_minutes
        varchar status
        datetime departure_at
        datetime arrival_at
    }
    flight_fares {
        bigint id PK
        enum cabin_class
        int price
        smallint seats_total
        int seat_fee_standard
        int seat_fee_premium
    }
    vouchers {
        bigint id PK
        varchar code UK
        enum discount_type
        int discount_value
        int min_spend
        int max_discount
        boolean is_active
    }
    bookings {
        bigint id PK
        varchar booking_code UK
        varchar trip_type
        bigint return_flight_id FK
        enum status
        int total_amount
        json fare_breakdown
        datetime expires_at
        datetime paid_at
    }
    booking_passengers {
        bigint id PK
        varchar full_name
        boolean is_mononym
        varchar id_number
        varchar seat_number
        int seat_fee
        varchar ticket_number UK
        varchar return_seat_number
        varchar return_ticket_number UK
    }
    payment_methods {
        bigint id PK
        varchar code UK
        enum type
        boolean is_active
    }
    payments {
        bigint id PK
        varchar reference_code UK
        enum status
        int amount
        datetime expires_at
    }
```

Alur bacanya: **pengguna** (`customer` atau `admin`) melakukan transaksi pada sistem. Pelanggan membuat **pesanan** untuk penerbangan (outbound dan opsional return). Pesanan berisi satu atau lebih **penumpang** dengan rincian identitas dan alokasi kursi, serta diverifikasi melalui **pembayaran** (simulasi / verifikasi gateway).

---

## 2. Ringkasan Tabel

| Kelompok | Tabel | Fungsi singkat |
|---|---|---|
| Akun & Akses | `users` | Akun penumpang (`customer`) dan pengelola (`admin`) |
| Data Master | `airports` | Daftar bandara (asal, tujuan, transit, peta rute) |
| | `airlines` | Daftar maskapai penerbangan |
| | `flights` | Jadwal penerbangan, tipe pesawat, transit, dan status operasional |
| | `flight_fares` | Tarif dasar dan biaya pemilihan kursi per kelas kabin |
| Promosi | `vouchers` | Kode kupon diskon tiket |
| Pemesanan | `bookings` | Pesanan tiket, rincian snapshot PM 20/2019, dan siklus grace period |
| | `booking_passengers` | Manifest penumpang, NIK toleran, mononim, kursi, & nomor e-ticket |
| Pembayaran | `payment_methods` | Katalog metode bayar: QRIS, e-wallet, virtual account |
| | `payments` | Catatan transaksi pembayaran pemesanan |

---

## 3. Penjelasan Tiap Tabel

### 3.1 `users`

**Fungsi:** menyimpan akun pengguna yang dapat login, memesan tiket, atau mengelola sistem (admin).

| Kolom | Penjelasan |
|---|---|
| `id` | Primary key |
| `name` | Nama pengguna |
| `email` | Unik, dipakai untuk autentikasi |
| `phone` | Nomor telepon (opsional) |
| `role` | `'customer'` (default) atau `'admin'`. Dilindungi middleware `EnsureUserIsAdmin` |
| `points_balance` | Saldo poin loyalitas |
| `password` | Hash bcrypt, aman dan terenkripsi |

**Relasi:** satu pengguna memiliki banyak `bookings`.

---

### 3.2 `airports`

**Fungsi:** daftar bandara untuk autocomplete pencarian, penentu rute penerbangan, dan bahan animasi rute aviasi.

| Kolom | Penjelasan |
|---|---|
| `iata_code` | Kode IATA 3 huruf unik (CGK, DPS, SUB, YIA, dll.) |
| `name` | Nama bandara lengkap |
| `city` | Kota lokasi bandara |
| `timezone` | Zona waktu IANA (`Asia/Jakarta`, `Asia/Makassar`, `Asia/Jayapura`) |
| `latitude`, `longitude` | Koordinat geografis untuk pemetaan rute |

---

### 3.3 `airlines`

**Fungsi:** daftar maskapai penerbangan mitra.

| Kolom | Penjelasan |
|---|---|
| `code` | Kode maskapai (contoh: GA, JT, ID, QG) |
| `name` | Nama maskapai penerbangan |
| `brand_color` | Kode warna hex maskapai untuk visualisasi kartu penerbangan |

---

### 3.4 `flights`

**Fungsi:** satu baris mewakili **satu jadwal penerbangan pada rute, armada, dan tanggal tertentu**.

| Kolom | Penjelasan |
|---|---|
| `airline_id` | Maskapai pengoperasi |
| `flight_number` | Nomor penerbangan, contoh `GA-404`, `JT-690` |
| `aircraft_type` | Tipe pesawat: `Boeing 737-800`, `Airbus A330-300`, dll. |
| `is_wide_body` | Boolean (`true` untuk lorong ganda 2-4-2, `false` untuk lorong tunggal 3-3) |
| `origin_airport_id` | Bandara asal |
| `destination_airport_id` | Bandara tujuan |
| `transit_airport_id` | Bandara perhentian sementara (transit), `NULL` jika langsung (*direct*) |
| `transit_duration_minutes` | Durasi transit dalam menit |
| `departure_at`, `arrival_at` | Waktu keberangkatan dan kedatangan dalam UTC |
| `status` | Status jadwal: `scheduled`, `delayed`, `departed`, `cancelled` |

---

### 3.5 `flight_fares`

**Fungsi:** menyimpan harga dasar (*base fare*), kapasitas kursi, dan biaya pemilihan kursi per kelas kabin.

| Kolom | Penjelasan |
|---|---|
| `flight_id` | Penerbangan terkait |
| `cabin_class` | `economy` atau `business` |
| `price` | Tarif dasar per penumpang (Rupiah) |
| `seats_total` | Kapasitas kursi total kelas ini |
| `seat_fee_standard` | Biaya kursi reguler (Rp 0) |
| `seat_fee_premium` | Biaya kursi pilihan / exit row / baris depan (Rp 35.000) |

---

### 3.6 `vouchers`

**Fungsi:** katalog kode promo dan kupon diskon pemesanan tiket.

| Kolom | Penjelasan |
|---|---|
| `code` | Kode unik voucher (e.g. `TERBANGHEMAT`) |
| `name` | Judul promo |
| `discount_type` | `percent` (persentase) atau `fixed` (nominal) |
| `discount_value` | Nilai diskon (persen atau Rp) |
| `min_spend` | Minimal transaksi sebelum diskon dapat digunakan |
| `max_discount` | Batas maksimal potongan diskon persen |
| `quota`, `used_count` | Kuota pemakaian voucher |
| `is_active` | Status aktif voucher |

---

### 3.7 `bookings`

**Fungsi:** pesanan tiket penerbangan. Mendukung satu arah atau pulang-pergi, menyimpan snapshot kalkulasi tarif regulasi **PM 20/2019**, dan mengelola siklus **grace period**.

| Kolom | Penjelasan |
|---|---|
| `booking_code` | Kode PNR pesanan unik (contoh `1T8K2QZ`) |
| `user_id` | Akun pemesan |
| `flight_id`, `cabin_class` | Penerbangan pergi (*outbound*) dan kelas kabin |
| `trip_type` | `one_way` atau `round_trip` |
| `return_flight_id` | ID penerbangan pulang jika `round_trip` |
| `passenger_count` | Jumlah penumpang (1–5 orang) |
| `unit_price` | Tarif dasar per orang saat transaksi |
| `admin_fee` | Biaya pemrosesan transaksi / platform fee (Rp 25.000) |
| `total_amount` | Grand total pembayaran |
| `fare_breakdown` | **Snapshot JSON PM 20/2019**: `base_fare`, `pjp2u`, `iwjr`, `ppn_11`, `service_fee`, `seat_fees`, `grand_total` |
| `voucher_code`, `discount_amount` | Kode dan nominal diskon kupon |
| `addons_total`, `addons_data` | Total biaya dan rincian bagasi, makanan, ekstra asuransi |
| `status` | `pending_payment`, `grace_period`, `paid`, `expired`, `cancelled` |
| `expires_at` | Batas waktu bayar awal (15 menit sejak pemesanan) |
| `paid_at` | Waktu pembayaran berhasil diverifikasi |

#### Siklus Status & Grace Period 3 Menit
```
pending_payment ──bayar terkonfirmasi──▶ paid
      │
      ├──lewat 15 menit──▶ grace_period (3 menit) ──bayar terverifikasi──▶ paid
      │                         │
      │                         └──lewat 18 menit──▶ expired (kursi dilepas)
      │
      └──pengguna batalkan────────────────────────▶ cancelled
```
Selama status `grace_period` (waktu sekarang berada di antara `expires_at` dan `expires_at + 3 menit`), alokasi kursi tetap **ditahan** dan tidak dilepas ke pasar bebas.

---

### 3.8 `booking_passengers`

**Fungsi:** manifest penumpang untuk penerbangan pergi dan pulang.

| Kolom | Penjelasan |
|---|---|
| `booking_id` | Pesanan induk |
| `title` | Gelar penumpang: `Tn`, `Ny`, `Nn` |
| `full_name` | Nama lengkap penumpang. Untuk mononim satu kata, diduplikasi otomatis (e.g. "Budi Budi") |
| `is_mononym` | Boolean indikator nama tunggal |
| `id_number` | NIK / nomor identitas (bersifat opsional/nullable pada saat pemesanan awal) |
| `seat_number` | Nomor kursi penerbangan pergi (e.g. `12A`) |
| `seat_fee` | Biaya kursi yang dipilih |
| `ticket_number` | Nomor e-ticket resmi outbound (diterbitkan saat status `paid`) |
| `return_seat_number` | Nomor kursi penerbangan pulang |
| `return_ticket_number` | Nomor e-ticket resmi return |

---

### 3.9 `payment_methods` & `payments`

**Fungsi:** simulasi dan verifikasi multi-metode pembayaran (QRIS seluler dengan batas waktu, e-wallet, dan virtual account perbankan).

---

## 4. Formula Tarif Transparan PM 20/2019

Sesuai Peraturan Menteri Perhubungan No. PM 20 Tahun 2019, harga tiket pesawat di 1Tiket dihitung transparan dengan komponen:

1. **Tarif Dasar (*Base Fare*)**: Ditetapkan maskapai sesuai rute dan kelas.
2. **PJP2U (*Passenger Service Charge*)**: Pajak layanan bandara flat Rp 100.000 per penumpang per leg penerbangan.
3. **IWJR (*Iuran Wajib Jasa Raharja*)**: Asuransi kecelakaan wajib Rp 5.000 per penumpang per leg penerbangan.
4. **PPN 11%**: Pajak Pertambahan Nilai 11% dari Tarif Dasar (`round(base_fare * 0.11)`).
5. **Biaya Layanan Platform (*Service Fee*)**: Biaya administrasi Rp 25.000 per pemesanan.
6. **Biaya Pemilihan Kursi (*Seat Fees*)**: Kursi standar Rp 0, kursi prioritas / pintu darurat Rp 35.000.
7. **Add-ons & Diskon**: Tambahan bagasi / makanan dikurangi diskon voucher.

Seluruh rincian disimpan permanen dalam format JSON pada kolom `bookings.fare_breakdown` sehingga nilai audit tidak berubah di masa depan.
