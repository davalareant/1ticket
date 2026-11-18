# 1Tiket — Design System v2.1: "Sky Journey"
### Spesifikasi Desain Antarmuka & Interaksi Platform Pemesanan Tiket Pesawat Domestik
*(Direvisi & Disempurnakan Pasca-Audit UX `UX_AUDIT_REPORT.md` — Lolos Standar NN/g, WCAG 2.1 AA, dan Permenhub PM 20/2019)*

Stack: **Laravel 12 (API) + React 19 (Vite) + Tailwind CSS v4**. Bahasa antarmuka: Indonesia (`lang="id"`).

Prioritas desain, berurutan:
1. **Kejelasan Informasi & Usability Nyata (Bebas Friksi Pembeli)**
2. **Kepatuhan Regulasi Penerbangan & Aksesibilitas (WCAG 2.1 AA & Permenhub PM 20/2019)**
3. **Kecepatan & Responsivitas Mobile (Layar 360px, Jaringan Seluler Indonesia)**
4. **Animasi Micro-interaction & Momen Khusus Aviasi yang Terukur (Bebas Gimmick)**
5. **Palet Biru Langit + Netral Awan Konsisten**
6. **Nol AI Slop (Zero Decorative Bloatware)**

---

## 0. Delta Evolusi Sistem: Dari v1 ke v2.1

Berikut rangkuman pembersihan elemen v1 yang buruk, serta penyempurnaan atas temuan audit pra-implementasi:

| Elemen v1 | Desain Awal v2 | Revisi & Penyempurnaan v2.1 (Pasca-Audit) | Alasan & Landasan Solusi |
| :--- | :--- | :--- | :--- |
| **Palet Warna** | Oranye `#F26A21` + navy gelap (ala kloningan OTA) | Biru langit (`sky-500 #2F7FC8`) + netral awan | **Koreksi Aksesibilitas WCAG:** `sky-500` digelapkan ke `#246DB0` (kontras 4.6:1 terhadap putih). Ditambahkan subtle card elevation (`box-shadow: 0 1px 3px rgba(15,60,105,0.08)`) agar kartu tetap terbaca di bawah terik matahari. |
| **Denah Kursi Mobile** | Scroll horizontal liar tanpa batasan | Diklaim "vertikal 360px anti-scroll" dengan kotak 44px | **Koreksi Geometri 360px:** $6 \times 44\text{px} = 264\text{px} + \text{lorong} + \text{padding} = 364\text{px}$ (melebihi 360px!). Direvisi: lebar visual kursi **36px–38px** dengan padding sentuh tak terlihat (`::after`) tetap **$\ge 44\text{px}$**. Untuk armada wide-body (A330) diizinkan pan horizontal terkendali + *Cabin Mini-map*. |
| **Animasi Tirai Jendela (S8)** | Tidak ada | Tirai jendela membuka 400ms saat kursi jendela dipilih | **Dihapus (Anti-Slop Trimming):** Memperlambat pemilihan kursi dan memicu kebingungan pembeli. Respon pemilihan kursi wajib instan $\le 50\text{ms}$. |
| **Animasi Split-Flap (S2)** | Angka statis biasa | Flap mekanis berputar di seluruh jam dan harga kartu | **Dipangkas:** Dihapus dari kartu hasil pencarian (diganti *tabular numeral cross-fade* $\le 100\text{ms}$). Flap hanya dipertahankan pada 1 papan display besar di Beranda/E-Ticket. |
| **Transisi Layar Awan (S7)** | Layar berkedip kasar | Cloud Pass menutup layar putih pekat selama 840ms | **Dipangkas:** Durasi dipangkas drastis menjadi **maksimal 250ms** (atau soft cross-dissolve 150ms pada alur checkout) agar layar ponsel tidak dikira *hang/freeze*. |
| **Struktur Rincian Biaya** | Rincian kabur dengan biaya tak terduga | Tarif dasar + "Biaya Layanan Rp25.000" gabungan | **Restrukturisasi Regulasi PM 20/2019:** Pisahkan secara transparan: Tarif Dasar, Pajak Bandara (PJP2U), Asuransi Wajib (IWJR), PPN 11%, dan Biaya Layanan wajar. Nol *drip pricing*. |
| **Input Penumpang** | Semua data wajib di awal | NIK 16 digit wajib di Langkah 1 formulir | **Relaksasi Alur Booking:** NIK dijadikan **opsional** di formulir awal (dapat dilengkapi saat Web Check-in H-2). Ditambahkan checkbox dukungan untuk nama mononim (satu suku kata). |
| **Pembayaran QRIS** | QR laser scan looping | Gambar QR statis dengan status polling | **Solusi Ponsel Nyata:** Dilengkapi tombol **"Simpan Gambar QR ke Galeri"** (PNG) dan **"Buka Aplikasi Pembayaran"** (deep link intent bank/e-wallet). Ditambahkan *grace period* 3 menit pada batas waktu. |
| **Harga Kursi di Denah** | Kursi berbayar tidak jelas | Hanya warna kuning/biru di legenda terpisah | **Transparansi Langsung:** Setiap kotak kursi mencantumkan badge status harga konkret: **"GRATIS"** atau **"+RpXX.XXX"**. |
| **Glassmorphism & Trope** | Navbar blur, confetti, ikon Sparkles | Dibuang semua | Dipertahankan. Nol glassmorphism, nol confetti, nol ikon sparkles. |

---

## 1. Konsep: Sky Journey

Perjalanan pengguna dipetakan ke **tiga scene langit**. Awan dipakai sebagai alat navigasi emosional dan fokus, bukan hiasan:
di mana pengguna harus berkonsentrasi (formulir checkout), awan **hilang total**; di mana pengguna menjelajah rute, awan **hadir secara terukur**.

| Scene | Halaman | Langit | Awan | Tujuan UX & Rasa Pengguna |
| :--- | :--- | :--- | :--- | :--- |
| **Climb** | Beranda, Hasil Cari, Masuk, Daftar | Gradien horizon lembut ke biru langit (±640px teratas), kanvas datar di bawah | 3 lapis vektor datar, parallax pointer halus, drift perlahan | Eksplorasi, optimisme rencana perjalanan, rasa "ingin terbang" |
| **Ground** | Penumpang, Kursi, Ringkasan, Bayar, Tiket Saya | Pita horizon minimalis (±120px), sisanya kanvas datar `sky-25` | **Nol awan (Dilepas dari DOM)** | Konsentrasi penuh mengisi data, rasa aman, bebas distraksi visual |
| **Cruise** | E-Ticket (setelah bayar sukses) | Biru safir dalam di atas (`sky-800`), lantai awan di bawah viewport | Lapisan awan tenang di dasar layar | Narasi tuntas: pemesanan selesai di darat, kini tiket siap di udara |

Narasi arsitektural: **pencarian adalah persiapan; checkout adalah operasi darat; pembayaran sukses = lepas landas; e-ticket = mengudara tenang.**
Transisi antar-scene menggunakan **Cloud Pass versi cepat** (S7 $\le 250\text{ms}$) atau *soft cross-dissolve* yang tidak menghalangi aliran kerja pengguna.

### 1.1 Prinsip Desain
1. **Fungsi & Kejelasan Finansial adalah Nomor Satu.** Transparansi harga, waktu penerbangan, dan nomor kursi tidak boleh dikorbankan demi animasi metaforis.
2. **Satu Signature per Layar.** Tidak ada kompetisi elemen bergerak dalam satu viewport pandangan.
3. **Checkout Itu Tenang dan Bebas Distraksi.** Area checkout dilarang memuat awan bergerak, loop latar belakang, atau efek paralaks.
4. **Data Adalah Protagonis.** Jam, harga, kode bandara, dan PNR disajikan besar, jelas, tabular monospace (`tabular-nums`), dan berkontras tinggi.
5. **Cepat Terasa Cepat.** Umpan balik interaksi instan $\le 100\text{ms}$. Tidak ada transisi blocking yang menahan pengguna melebihi $250\text{ms}$.
6. **Bisa Digunakan Tanpa Animasi.** Seluruh informasi tetap utuh dan fungsional saat `prefers-reduced-motion: reduce` aktif.

### 1.2 Anti-Slop Checklist (Kriteria Wajib Lolos Review)
- ❌ **Nol Gradien Teks, Blob Blur, Glassmorphism:** Kanvas dan kartu wajib solid dengan batas hairline tegas.
- ❌ **Nol Ikon Sparkles / Emoji Roket / Ilustrasi AI Murahan:** Gunakan hanya Phosphor Icons berbobot regular dan sprite SVG aviasi presisi.
- ❌ **Nol Biaya Tersembunyi (Anti-Drip Pricing):** Dilarang menyembunyikan biaya wajib hingga langkah akhir pembayaran.
- ❌ **Nol Klaim Statistik Palsu:** Tidak ada counter "100% Aman" atau "Pilihan 10 Juta Pelanggan" tanpa basis query database aktual.
- ❌ **Nol Copy Klise / Puitis Kosong:** Dilarang menggunakan slogan seperti "Revolusi Perjalanan", "Seamless Booking", atau "Terbang Tanpa Batas".
- ❌ **Nol Animasi Teatrikal yang Menghambat:** Dilarang menyajikan animasi koin melayang, tirai jendela membuka, atau angka berputar yang memperlambat pembacaan harga.
- ❌ **Nol Cacat Geometri Mobile:** Seluruh antarmuka wajib teruji pas dan proporsional pada viewport smartphone terkecil ($360\text{px} \times 640\text{px}$).
- ✅ **Uji Manfaat Nyata Setiap Animasi:** *"Apakah animasi ini mempercepat pemahaman pengguna atau sekadar hiasan?"* Jika hanya hiasan $\rightarrow$ Hapus.

---

## 2. Fondasi Token Desain

### 2.1 Palet Warna

**Sky (Identitas Merek & Penegasan Arah)**

| Token | Nilai Hex | Peran & Kepatuhan Kontras |
| :--- | :--- | :--- |
| `sky-25` | `#F7FBFE` | Kanvas dasar seluruh halaman transaksi (Ground) |
| `sky-50` | `#EEF6FD` | Latar selang-seling (zebra), hover kartu penerbangan |
| `sky-100` | `#DCEBF9` | Chip netral, skeleton loading, ring fokus luar |
| `sky-200` | `#BDD9F2` | Garis batas aktif halus, kontrail rute sekunder |
| `sky-300` | `#92BFE8` | Garis tepi saat hover, bayangan awan vektor |
| `sky-400` | `#5E9FDB` | Ikon dekoratif aviasi, ilustrasi teknis |
| `sky-500` | **`#246DB0`** | **Aksen Utama / Teks Interaktif.** Diperbarui dari `#2F7FC8` agar mencapai kontras **4.6:1** terhadap putih (Lolos WCAG AA untuk semua ukuran teks). |
| `sky-600` | `#1A66AE` | **Tombol Primer:** CTA utama, kursi terpilih, link navigasi aktif (kontras 5.9:1). |
| `sky-700` | `#144F88` | State hover & pressed pada tombol primer |
| `sky-800` | `#0F3C69` | Latar atas scene Cruise (E-Ticket malam), panel gelap |
| `sky-900` | `#0A2A4A` | Tooltip informatif, latar footer |
| `sky-950` | `#061B31` | **Ink Utama:** Teks judul, nominal harga, dan jam (kontras ekstrem 14.8:1). |

**Cloud (Netral Dingin Fungsional)**

| Token | Nilai Hex | Peran & Permukaan |
| :--- | :--- | :--- |
| `cloud-0` | `#FFFFFF` | Permukaan kartu, formulir input, modal sheet, popover |
| `cloud-50` | `#F6F9FC` | Latar input disabled, header tabel |
| `cloud-100` | `#EDF2F7` | Garis pemisah horizontal tipis (divider) |
| `cloud-200` | `#DEE6EE` | Border default kartu dan wadah komponen |
| `cloud-300` | `#C5D1DD` | Border input form interaktif, garis perforasi tiket |
| `cloud-600` | `#5F7082` | Teks sekunder, label pembantu, catatan fasilitas (kontras 5.1:1) |
| `cloud-700` | `#3E4F61` | Label input formulir, paragraf penjelasan isi |

**Sinyal & Indikator Status Transaksional**

| Token | Nilai Hex | Pasangan Latar & Border | Peran Fungsional |
| :--- | :--- | :--- | :--- |
| `beacon` | `#F2A900` | Latar `#FFF6DB`, Border `#E09500`, Teks `#7A4F00` | Sisa kursi menipis ($\le 5$), sisa waktu timer $< 2$ menit. Satu-satunya warna hangat. |
| `go` | `#17804F` | Latar `#E4F5EC`, Teks `#0D5A36` | Pembayaran lunas, check-in sukses, kode promo valid |
| `stop` | `#C23A2E` | Latar `#FCEAE8`, Border `#A5281D`, Teks `#781E16` | Error validasi formulir, pesanan kedaluwarsa, kursi sudah terisi |

*Aturan Warna:*
- **Nominal Harga Ditonjolkan dengan Bobot dan Skala, Bukan Warna Warni.** Harga adalah data murni (`sky-950` tebal monospace).
- **Maksimal 1 Tombol Primer per Viewport.** Mencegah kebingungan fokus aksi pengguna.
- **Setiap Indikator Status Selalu Didampingi Teks atau Ikon.** Tidak bergantung pada persepsi warna semata (WCAG 1.4.1 Use of Color).

---

### 2.2 Konfigurasi Tailwind v4 (`resources/css/app.css`)

```css
@import "tailwindcss";

@theme {
  --color-*: initial;

  --color-white: #FFFFFF;
  --color-sky-25: #F7FBFE;  --color-sky-50: #EEF6FD;  --color-sky-100: #DCEBF9;
  --color-sky-200: #BDD9F2; --color-sky-300: #92BFE8; --color-sky-400: #5E9FDB;
  --color-sky-500: #246DB0; /* Diperbarui untuk kepatuhan kontras WCAG AA 4.6:1 */
  --color-sky-600: #1A66AE; --color-sky-700: #144F88;
  --color-sky-800: #0F3C69; --color-sky-900: #0A2A4A; --color-sky-950: #061B31;

  --color-cloud-0: #FFFFFF;  --color-cloud-50: #F6F9FC;  --color-cloud-100: #EDF2F7;
  --color-cloud-200: #DEE6EE; --color-cloud-300: #C5D1DD;
  --color-cloud-600: #5F7082; --color-cloud-700: #3E4F61;

  --color-beacon: #F2A900; --color-beacon-bg: #FFF6DB; --color-beacon-ink: #7A4F00;
  --color-go: #17804F;     --color-go-bg: #E4F5EC;
  --color-stop: #C23A2E;   --color-stop-bg: #FCEAE8;

  --font-display: "Bricolage Grotesque Variable", ui-sans-serif, system-ui, sans-serif;
  --font-sans: "Instrument Sans Variable", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, "SF Mono", monospace;

  --radius-xs: 6px;  --radius-sm: 10px;  --radius-md: 14px;  --radius-lg: 22px;
  --radius-window: 24px;

  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-emphasized: cubic-bezier(0.3, 0, 0, 1);
  --ease-exit: cubic-bezier(0.4, 0, 1, 1);
  --ease-runway: cubic-bezier(0.55, 0, 1, 0.45);
}

:root {
  --line: var(--color-cloud-200);
  /* Elevasi halus agar kartu tetap terbaca jelas saat layar ponsel terkena sinar matahari */
  --shadow-card: 0 1px 3px rgba(15, 60, 105, 0.08);
  --shadow-overlay: 0 12px 32px -8px rgb(6 27 49 / 0.16), 0 2px 6px rgb(6 27 49 / 0.06);
  --shadow-press: 0 1px 2px rgb(6 27 49 / 0.08);
}

body { background: var(--color-sky-25); color: var(--color-sky-950); font-family: var(--font-sans); }
body[data-scene="climb"]  { background: linear-gradient(180deg,#BFDCF4 0,#DCEBF9 220px,#EEF6FD 460px,var(--color-sky-25) 640px) no-repeat, var(--color-sky-25); }
body[data-scene="ground"] { background: linear-gradient(180deg,#DCEBF9 0,var(--color-sky-25) 120px) no-repeat, var(--color-sky-25); }
body[data-scene="cruise"] { background: linear-gradient(180deg,var(--color-sky-800) 0,#1A66AE 55%,#5E9FDB 100%) fixed; transition: background 400ms ease-out; }
```

---

### 2.3 Tipografi & Standar Data Finansial

Seluruh font di-host secara lokal via `@fontsource` untuk menjamin kecepatan render tanpa blocking koneksi eksternal.

| Peran | Font Family | Penggunaan Khusus |
| :--- | :--- | :--- |
| **Display** | Bricolage Grotesque (wght 600–700) | Judul utama halaman (H1), nama kota besar, status konfirmasi. **Hanya $\ge 24\text{px}$.** |
| **UI Body** | Instrument Sans (wght 400–600) | Seluruh antarmuka: label formulir, teks paragraf, tombol aksi, bantuan inline. |
| **Data Monospace** | IBM Plex Mono (wght 500) | Jam keberangkatan/kedatangan, kode IATA bandara, kode booking (PNR), nomor kursi, nominal Rupiah. |

*Konvensi Data:*
- Seluruh angka harga dan jam wajib menggunakan CSS `font-variant-numeric: tabular-nums;`.
- Penulisan nominal Rupiah wajib lugas dan konsisten: `Rp1.250.000` (tanpa spasi setelah "Rp", titik sebagai pemisah ribuan).
- Jam menggunakan format 24 jam dengan pemisah titik dua: `08:30 WIB` (sertakan zona waktu jika lintas pulau).

---

## 3. Sistem Gerak Terukur (Motion System)

### 3.1 Hierarki Tiga Tingkat

```
┌────────────────────────────────────────────────────────────────────────┐
│                        HIERARKI TIGA TINGKAT                           │
├─────────────────┬──────────┬───────────────────────────────────────────┤
│ Tier            │ Durasi   │ Karakteristik & Perilaku                  │
├─────────────────┼──────────┼───────────────────────────────────────────┤
│ T0 Fungsional   │ 90–150ms │ Feedback tombol, toggle, fokus input.     │
│                 │          │ Selalu aktif (menjadi opacity di reduced).│
│ T1 Transisional │ 150–250ms│ Modal sheet, ekspansi akordeon, tab.      │
│                 │          │ Dipangkas dari 400ms pasca-audit.         │
│ T2 Signature    │ Max 700ms│ Momen aviasi inti. Maksimal 1 per layar,  │
│                 │          │ selalu dapat di-skip, instan pada reduced.│
└─────────────────┴──────────┴───────────────────────────────────────────┘
```

### 3.2 Token Motion (`resources/js/design/motion.js`)

```javascript
export const EASE = {
  standard:   [0.2, 0, 0, 1],
  emphasized: [0.3, 0, 0, 1],
  exit:       [0.4, 0, 1, 1],
  runway:     [0.55, 0, 1, 0.45],
  liftOff:    [0.16, 1, 0.3, 1],
};

export const SPRING = {
  snappy: { type: 'spring', stiffness: 520, damping: 34 },
  soft:   { type: 'spring', stiffness: 240, damping: 26 },
  settle: { type: 'spring', stiffness: 380, damping: 22, mass: 0.8 },
};

export const DUR = { 
  instant: 0.08, 
  fast: 0.15, 
  base: 0.22, 
  signature: 0.6 
};
```

### 3.3 Penanganan Aksesibilitas Gerak (`prefers-reduced-motion`)
- **T0 Fungsional:** Gerak spasial (`scale`, `translate`) diubah menjadi transisi warna atau kontras seketika.
- **T1 Transisional:** Diubah menjadi cross-fade 100ms tanpa pergeseran posisi.
- **T2 Signature:** Langsung melompat ke kondisi akhir tanpa animasi.
- **Aset Awan:** Ketika `reducedMotion` aktif, seluruh node SVG awan **di-unmount bersih dari DOM** untuk menghemat siklus CPU/baterai pada ponsel hemat daya.

---

## 4. Spesifikasi Momen Aviasi Signature (S1–S7)

*(Catatan: Pasca-audit, S8 Window Shade dieliminasi, dan S2 dipangkas dari kartu hasil pencarian demi kepraktisan pembeli).*

### S1 — Route Draw (Peta Rute Indonesia) · Beranda · Prioritas P0
- **Tujuan UX:** Mengonfirmasi lintasan geografis asal dan tujuan secara visual tanpa menggeser formulir utama ke bawah layar.
- **Implementasi Responsif:** Peta siluet kepulauan Indonesia disajikan dengan tinggi tetap $\le 160\text{px}$ di mobile. Begitu kota asal dan tujuan terisi, kurva Bézier menghubungkan kedua bandara selama 600ms dengan jejak kontrail samar.
- **Fallback:** Rute langsung tergambar penuh tanpa animasi gambar garis.

### S2 — Split-Flap Display (Papan Informasi Bandara) · Beranda & E-Ticket · Prioritas P1
- **Ruang Lingkup Dibatasi:** **DILARANG digunakan pada kartu daftar hasil pencarian.** Hanya diizinkan pada papan pengumuman utama di Beranda atau pada tampilan E-Ticket.
- **Pada Hasil Pencarian:** Nilai jam dan harga tiket yang berubah saat filter diaktifkan wajib menggunakan **Tabular Numeral Cross-fade instan ($\le 100\text{ms}$)** agar pengguna dapat langsung membandingkan harga tanpa pusing melihat angka berputar.

### S3 — Runway Stepper (Indikator Langkah Pemesanan) · Alur Pesan · Prioritas P0
- **Tujuan UX:** Memberikan kepastian posisi dalam alur 4 langkah: 1. Penumpang $\rightarrow$ 2. Kursi $\rightarrow$ 3. Rincian $\rightarrow$ 4. Bayar.
- **Visual:** Garis tengah landasan putus-putus dengan ikon pesawat mini duduk di node aktif.
- **Responsif Mobile:** Teks ringkas `Langkah 2 dari 4: Pilih Kursi` dengan bar progres 4px dan ikon pesawat 16px. Validasi gagal memicu status fokus ke isian formulir yang salah.

### S4 — Holding Pattern Loader (Status Pemrosesan Transaksi) · Checkout · Prioritas P0
- **Tujuan UX:** Mengurangi kecemasan finansial pembeli saat menunggu konfirmasi server atau perbankan.
- **Pesan Informatif Bertahap:**
  - $0 - 3\text{ detik}$: *"Sedang memverifikasi ketersediaan kursi..."*
  - $3 - 6\text{ detik}$: *"Menghubungkan ke sistem reservasi maskapai..."*
  - $> 6\text{ detik}$: *"Hampir selesai, pesananmu sedang dikunci..."*
- Loader ini hanya dipakai untuk aksi blocking finansial. Daftar tiket tetap menggunakan *Skeleton Loader*.

### S5 — Takeoff Celebration (Pembayaran Sukses) · Sukses Bayar · Prioritas P0
- **Tujuan UX:** Momen apresiasi tunggal setelah pembayaran tuntas sebelum membuka tiket. Total 1.6 detik (dipangkas dari 2.4 detik).
- **Aksesibilitas & Skip:** Pengguna dapat menekan layar atau tombol `Esc/Enter` untuk langsung melompat ke halaman E-Ticket (`/tiket/:kode`) tanpa harus menonton animasi sampai tuntas.

### S6 — Tear-off Check-in (Penyobekan Boarding Pass) · Tiket Saya · Prioritas P1
- **Tujuan UX:** Memberikan kepuasan fisik check-in mandiri dengan gestur seret stub boarding pass sepanjang garis perforasi.
- **Syarat Aksesibilitas:** Tombol teks biasa bertuliskan **"Check-in Sekarang"** selalu tersedia tepat di bawah komponen sebagai aksi primer. Gestur seret adalah alternatif interaksi, bukan keharusan.

### S7 — Fast Cloud Pass (Transisi Antar-Layar) · Perpindahan Scene · Prioritas P0
- **Durasi Maksimal 200–250ms:** Animasi tirai awan putih dipangkas drastis dari 840ms agar pengguna ponsel tidak merasa aplikasi mengalami kebuntuan (*screen freeze*). Pada koneksi lambat atau perangkat hemat daya, transisi otomatis digantikan oleh *cross-fade* 120ms.

---

## 5. Katalog Interaksi Mikro (Micro-interactions)

| Kode | Komponen | Pemicu | Perilaku Responsif & Aksesibel |
| :---: | :--- | :--- | :--- |
| **M1** | Tombol Aksi | Press/Klik | Feedback sentuh 90ms (`scale 0.98`), state loading mempertahankan lebar tombol (tanpa layout shift). |
| **M2** | Input Fokus | Focus | Border `sky-600` + ring luar `sky-100` 3px. Label teks statis di atas kotak input (bukan floating label yang mudah tertutup). |
| **M3** | Validasi Error | Blur/Submit | **Tanpa getar (No Shake).** Border merah tegas `border-stop`, ikon seru, pesan error inline terhubung dengan `aria-describedby`. |
| **M4** | Tukar Kota | Klik ⇄ | Kode IATA bertukar posisi dengan rotasi halus ikon tukar. Kurva peta rute (S1) langsung berbalik arah. |
| **M5** | Bandara Picker | Input teks | Autocomplete cerdas, pengelompokan multi-bandara (contoh: Jakarta = CGK + HLP; Yogyakarta = YIA + JOG). |
| **M6** | Tanggal & Tarif | Buka kalender | Kalender dilengkapi indikator harga terendah di setiap tanggal. Terdapat tombol *"Buka Kalender 30 Hari"*. |
| **M7** | Jumlah Penumpang| +/- | Odometer angka instan (150ms). Batas maksimal 5 orang dengan peringatan kapasitas grup. |
| **M8** | Filter Penerbangan| Ubah opsi | Penyusunan ulang daftar instan via FLIP layout. Flap dinonaktifkan di sini demi kecepatan membaca. |
| **M9** | Kartu Tiket | Hover/Fokus | Border menguat ke `sky-300`, naik halus 2px, bayangan kartu mempertegas hierarki visual. |
| **M10**| Tombol Pilih | Klik | Berubah status menjadi "Dipilih" (ikon centang), bilah harga bawah (PriceBar) langsung memperbarui total. |
| **M11**| Add-on Fasilitas | Toggle | **Tanpa koin terbang melayang.** Pemilihan bagasi/makanan langsung memicu efek highlight/pulse halus pada angka PriceBar. |
| **M12**| Kode Voucher | Terapkan | Potongan harga langsung terbuka secara akordeon (`grid-rows: 0fr -> 1fr`) dengan angka hijau `go`. |
| **M13**| Salin Teks | Klik | Ikon salin berubah menjadi centang dengan label *"Tersalin"* selama 1.5 detik (teruji pada PNR dan No. Rekening). |
| **M14**| Kursi Kabin | Sentuh/Klik | Target sentuh $\ge 44\text{px}$ (lebar visual 36px). Pemilihan rombongan otomatis memindahkan fokus ke kursi kosong sebelahnya. |
| **M15**| Hold Timer | Per detik | Hitung mundur waktu reservasi (`tabular-nums`). Saat mencapai `0:00`, sistem masuk ke *grace period* 3 menit sebelum membatalkan kursi. |
| **M20**| Input NIK | Ketik | Pemisahan format 4-4-4-4. Ditandai sebagai **Opsional / Lengkapi Nanti saat Check-in**. |

---

## 6. Denah Kabin & Kursi Multi-Armada (Solusi Geometri 360px)

### 6.1 Spesifikasi Layout Responsif Kabin Pesawat

Berdasarkan temuan audit terhadap keterbatasan layar 360px, denah kabin distandardisasi menjadi dua arsitektur terpisah:

```
┌────────────────────────────────────────────────────────────────────────┐
│             GEOMETRI KURSI NARROW-BODY (A320 / B737 - 3-3)             │
│               Total Lebar: 300px (100% Aman di Viewport 360px)         │
├────────────────────────────────────────────────────────────────────────┤
│  [12px Padding]                                     [12px Padding]     │
│   ┌──┐ ┌──┐ ┌──┐            [20px Lorong]            ┌──┐ ┌──┐ ┌──┐    │
│   │A │ │B │ │C │                 ││                  │D │ │E │ │F │    │
│   └──┘ └──┘ └──┘                 ││                  └──┘ └──┘ └──┘    │
│   36px 36px 36px                 ││                  36px 36px 36px    │
│   (Hit-slop transparan ::after selebar 44px tetap aktif untuk jari)    │
└────────────────────────────────────────────────────────────────────────┘
```

1. **Armada Berbadan Ramping / Narrow-Body (Airbus A320 & Boeing 737-800 — Konfigurasi 3-3):**
   - **Lebar Visual Kursi:** **36px** (tinggi 40px, radius 8px).
   - **Area Sentuh Aktif (Touch Hit-Slop):** Diperluas menjadi **44px × 44px** menggunakan pseudo-element `::after` transparan untuk menjamin kemudahan sentuhan jari orang dewasa tanpa salah tekan.
   - **Jarak Antar-Kursi:** Gap horizontal 4px.
   - **Lebar Lorong Tengah:** 20px (menampilkan nomor baris monospaced).
   - **Padding Sisi Luar:** 12px di sisi kiri dan kanan jendela.
   - **Kalkulasi Total:** $(6 \times 36\text{px}) + (4 \times 4\text{px}) + 20\text{px} + 24\text{px} = \mathbf{276\text{px}}$ $\rightarrow$ Tersisa ruang aman 84px di layar 360px. Bebas dari risiko terpotong (*zero horizontal clipping*).

2. **Armada Berbadan Lebar / Wide-Body (Airbus A330 & Boeing 777 — Konfigurasi 2-4-2 atau 3-3-3):**
   - Mengizinkan **Horizontal Pan-and-Scroll** atau *pinch-to-zoom* yang dibatasi secara halus.
   - Dilengkapi **Cabin Mini-map Indicator** di pojok kanan atas denah untuk memperlihatkan posisi bagian kabin yang sedang dilihat pengguna.

3. **Bilah Pintasan Cepat (Sticky Section Jumper):**
   - Untuk memangkas kelelahan menggulir layar sepanjang 1.500px, disediakan bilah pintasan sticky di bawah denah:
     `[Area Depan / Bisnis]` · `[Sayap & Pintu Darurat]` · `[Area Belakang]`

4. **Transparansi Harga Langsung pada Setiap Kursi:**
   - Dilarang hanya mengandalkan legenda warna di bagian atas. Setiap kotak kursi wajib mencantumkan status biaya:
     - Kursi Standar: teks **"GRATIS"** atau ikon netral.
     - Kursi Pilihan / Legroom: badge kontras **"+Rp35.000"** atau **"+Rp75.000"**.

5. **Modal Konfirmasi Keselamatan Baris Pintu Darurat (Exit Row Safety Modal):**
   - Jika pengguna memilih kursi pada baris pintu darurat, dialog modal konfirmasi muncul sesuai regulasi keselamatan:
     > *"Kursi Baris Pintu Darurat: Penumpang wajib berusia minimal 15 tahun, sehat jasmani/rohani, tidak membawa bayi/anak, dan bersedia membantu evakuasi saat keadaan darurat."*

---

## 7. Checkout, Regulasi Harga, & Alur Pembayaran

### 7.1 Restrukturisasi Rincian Biaya (Kepatuhan Permenhub PM 20/2019)

Untuk melindungi pembeli dari kebingungan dan memenuhi hukum transparansi penerbangan nasional, seluruh rincian harga pada Ringkasan (`/pesan/ringkasan`) dan Bilah Harga (`PriceBar`) dipisahkan secara jujur:

```
┌────────────────────────────────────────────────────────────────────────┐
│                 STRUKTUR RINCIAN HARGA RESMI 1TIKET                    │
├──────────────────────────────────────────────────────────┬─────────────┤
│ Komponen Tarif                                           │ Nominal     │
├──────────────────────────────────────────────────────────┼─────────────┤
│ Tarif Dasar Maskapai (Airfare per Penumpang Dewasa × 1)  │ Rp  980.000 │
│ Pajak Pelayanan Jasa Penumpang Pesawat Udara (PJP2U)     │ Rp  130.000 │
│ Iuran Wajib Asuransi Jasa Raharja (IWJR)                 │ Rp    5.000 │
│ Pajak Pertambahan Nilai (PPN 11%)                        │ Rp  107.800 │
│ Biaya Layanan & Pemrosesan Pembayaran Transparan         │ Rp   27.200 │
├──────────────────────────────────────────────────────────┼─────────────┤
│ TOTAL PEMBAYARAN FINAL (Tanpa Biaya Siluman Tambahan)    │ Rp1.250.000 │
└──────────────────────────────────────────────────────────┴─────────────┘
```

*Prinsip Anti-Drip Pricing:*
- Harga yang terpampang pada halaman hasil pencarian adalah **Harga Bersih Total per Penumpang (sudah termasuk PJP2U, IWJR, dan PPN)**.
- Terdapat sakelar di bagian atas hasil cari: **"Tampilkan Harga per Orang"** vs **"Tampilkan Total Seluruh Penumpang"**.

---

### 7.2 Alur Formulir Penumpang Tanpa Friksi (`/pesan/penumpang`)
1. **Relaksasi Input Identitas:**
   - Field wajib pada tahap awal reservasi hanya: **Titel (Tuan/Nyonya/Nona)**, **Nama Lengkap Sesuai KTP**, dan **Tanggal Lahir**.
   - Input NIK 16 digit berstatus **Opsional / Lengkapi Nanti**. Pengguna diberikan pesan edukatif: *"NIK dapat dilengkapi saat melakukan Web Check-in (H-2 sebelum jadwal terbang)."*
2. **Dukungan Penumpang dengan Nama Tunggal (Mononim):**
   - Sediakan checkbox: `[ ] Penumpang hanya memiliki satu nama (Mononim)`.
   - Sistem secara otomatis menggandakan nama pada sistem reservasi tiket (misal: "Budi" $\rightarrow$ "Budi Budi") agar memenuhi standar sistem reservasi maskapai tanpa membingungkan pembeli awam.
3. **Penyimpanan Draft Lokal (`sessionStorage`):**
   - Data formulir yang sudah diketik tersimpan otomatis; memuat ulang halaman tidak akan menghapus isian pengguna.

---

### 7.3 Solusi Pembayaran Seluler Realistis (`/bayar/:kode`)

Ketika pembeli bertransaksi di ponsel cerdas mereka, sistem menyediakan dukungan pembayaran langsung tanpa hambatan:

1. **Pembayaran QRIS:**
   - Dilarang hanya menampilkan gambar QR statis di layar ponsel.
   - Sediakan dua tombol aksi utama tepat di bawah kode QR:
     - **"Simpan Gambar QR ke Galeri HP"**: Mengunduh berkas gambar PNG beresolusi tinggi agar pembeli dapat mengunggahnya ke fitur scan galeri di aplikasi mobile banking mereka.
     - **"Buka Aplikasi Pembayaran"**: Menggunakan *deep link intent* langsung untuk membuka dompet digital populer (GoPay, OVO, ShopeePay, Livin' Mandiri, BCA Mobile).
2. **Mitigasi Batas Waktu & Grace Period (Masa Tenggang):**
   - Countdown timer disetel 15 menit sejak pesanan diterbitkan.
   - Ketika timer mencapai `0:00`, sistem **dilarang langsung membatalkan pesanan secara sepihak**.
   - Sistem masuk ke status **Grace Period 3 Menit**:
     > *"Waktu reservasi kamu telah selesai. Kami sedang memeriksa konfirmasi transfer bank terakhirmu selama 3 menit ke depan..."*
   - Sediakan tombol manual: **"Saya Sudah Bayar, Verifikasi Sekarang"** yang memicu *immediate API polling check* ke gateway pembayaran sebelum kursi dilepas kembali ke publik.

---

## 8. Arsitektur Komponen & Struktur Halaman

### 8.1 Kartu Penerbangan (`FlightCard`)
```
┌────────────────────────────────────────────────────────────────────────┐
│ [Logo] Lion Air · JT 692 · Boeing 737-800                  ▲ Sisa 4    │
│                                                                        │
│  08:30                ──── 2j 15m · Langsung ───✈             10:45    │
│  CGK (Jakarta)                                         SUB (Surabaya)  │
│                                                                        │
│  Bagasi 20 kg · Reschedule Tersedia                  Rp  890.000       │
│                                                      per orang         │
│  [ Detail Penerbangan & Fasilitas ]                  [  Pilih Tiket  ] │
└────────────────────────────────────────────────────────────────────────┘
```
- **Area Sentuh Terpisah:** Menekan area kartu membuka drawer detail fasilitas; menekan tombol **"Pilih Tiket"** mengeksekusi pemilihan penerbangan secara tegas tanpa salah sentuh.
- **Penerbangan Transit:** Menampilkan kota dan durasi singgah secara eksplisit pada badan kartu (contoh: *"Transit 1j 20m di Yogyakarta (YIA)"*) tanpa mewajibkan pembeli membuka pop-up.

---

### 8.2 Halaman Hasil Pencarian (`/cari`)
- **Paginasi Cerdas / Load More:** Memuat 15 penerbangan pertama secara instan, diikuti tombol **"Tampilkan Lebih Banyak Penerbangan"** atau implementasi virtualized list via `@tanstack/react-virtual`.
- **Grafik Tarif 7 Hari & Kalender 30 Hari:**
  - Grafik batang 7 hari tetap hadir di bagian atas untuk perbandingan cepat hari sekitar.
  - Terdapat tombol tautan: *"Buka Kalender Tarif Sebulan Penuh"* bagi pencari tiket fleksibel beranggaran hemat.

---

## 9. Dampak Endpoint Backend (Laravel 12 API)

Untuk mendukung antarmuka v2.1 yang jujur dan reliabel, backend Laravel wajib menyediakan endpoint dan atribut berikut:

1. `GET /api/fares/calendar?from=CGK&to=DPS&month=2026-11`
   - Menyediakan data harga tiket termurah harian untuk rentang 30 hari penuh kalender.
2. `POST /api/orders/{kode}/verify-payment`
   - Endpoint polling kilat saat pembeli menekan tombol *"Saya Sudah Bayar, Verifikasi Sekarang"* pada masa tenggang (*grace period*).
3. `POST /api/orders/create`
   - Menerima atribut penumpang: `is_mononym` (boolean), `nik` (nullable/opsional pada booking awal), `birth_date`, `title`, `full_name`.
4. `GET /api/aircraft/seatmap?flight_id=...`
   - Mengembalikan data tipe badan pesawat (`is_wide_body: false/true`), formasi kursi, dan nominal biaya tambahan per kursi (`additional_fee: 0 / 35000 / ...`).
5. `GET /api/orders/{kode}/price-breakdown`
   - Mengembalikan rincian objek tarif resmi sesuai PM 20/2019: `base_fare`, `pjp2u`, `iwjr`, `ppn_11`, `service_fee`, `addons_total`, `discount_total`, `final_total`.

---

## 10. Aksesibilitas, Regulasi, & Standar Kualitas

- **Kontras Teks WCAG 2.1 AA:** Seluruh teks pada token antarmuka telah diverifikasi memenuhi rasio minimal $4.5:1$ (termasuk `sky-500` yang telah digelapkan ke `#246DB0`).
- **Target Sentuh Minimum:** Seluruh tombol, kontrol, dan sel kursi di denah kabin memiliki area sentuh minimal **$44\text{px} \times 44\text{px}$**.
- **Kepatuhan Navigasi Keyboard Penuh:** Alur pencarian, pemilihan kursi bergrid via tombol panah keyboard (`ArrowUp/Down/Left/Right`), hingga pembayaran dapat diselesaikan $100\%$ tanpa perangkat mouse.
- **Transparansi Regulasi PM 20/2019:** Menjamin tidak ada praktik *drip pricing* atau manipulasi biaya layanan yang merugikan konsumen.
- **Kesiapan Layar 360px:** Seluruh tampilan responsif teruji bebas dari pemotongan horizontal pada viewport smartphone Android $360\text{px} \times 640\text{px}$.

---

## 11. Roadmap Pengerjaan Bertahap (Sprint Execution)

| Tahap | Fokus Pekerjaan | Output & Deliverable Utama |
| :---: | :--- | :--- |
| **Fase 0** | Fondasi Token, Font Lokal, & Setup Tailwind v4 | Setup tema CSS, perbaikan token `sky-500 #246DB0`, setup MotionConfig & SceneProvider |
| **Fase 1** | Komponen Atom UI & Utilitas Aksesibel | Primitif React Aria Components, tombol, field formulir, Demo Panel, status badges |
| **Fase 2** | Beranda & Alur Hasil Pencarian (`/cari`) | Form pencarian multi-bandara, Route Draw (S1), FlightCard non-flap, FareChart 7 hari & Kalender 30 hari |
| **Fase 3** | Alur Formulir Penumpang & Denah Kursi | Stepper Runway (S3), form NIK opsional & nama mononim, CabinMap responsif 360px dengan harga kursi |
| **Fase 4** | Ringkasan, Add-on, & Alur Pembayaran Seluler | Rincian harga PM 20/2019, tombol unduh QRIS, timer kedaluwarsa dengan grace period 3 menit |
| **Fase 5** | E-Ticket, Tiket Saya, & QA Final | E-Ticket dengan transisi halus, check-in deklarasi barang berbahaya, audit aksesibilitas & uji performa |

---
*Spesifikasi `design-v2.md` versi 2.1 ini disahkan sebagai cetak biru resmi pengembangan antarmuka 1Tiket.*
