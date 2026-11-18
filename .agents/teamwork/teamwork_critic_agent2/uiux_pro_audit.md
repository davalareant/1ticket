# LAPORAN AUDIT INDEPENDEN UI/UX & KELAYAKAN DESAIN (ANTI-SLOP)
**Dokumen yang Diaudit:** `design-v2.md` ("Sky Journey" — Sistem Desain Platform Tiket Pesawat Domestik)  
**Auditor:** Agent 2 — Senior UI/UX Professional & Lead Usability Auditor (`teamwork_critic`)  
**Tanggal Audit:** 29 Oktober 2026  
**Status Evaluasi:** Pre-Implementation Architectural & Usability Gate Review  
**Tingkat Keparahan:** Industrial Standard (WCAG 2.1 AA/AAA, NN/g 10 Usability Heuristics, IATA/Aviation E-Commerce Best Practices)

---

## 1. RINGKASAN EKSEKUTIF (EXECUTIVE SUMMARY)

Dokumen spesifikasi antarmuka `design-v2.md` mendefinisikan perombakan menyeluruh dari versi sebelumnya (v1) dengan mengusung tema metaforis *"Sky Journey"*. Di atas kertas, dokumen ini menunjukkan upaya sadar untuk memangkas elemen-elemen klise frontend modern (dihapuskannya glassmorphism, confetti berlebihan, kartu statistik palsu, dan strip warna maskapai yang merusak palet).

Namun, dari kacamata **Lead Usability Auditor**, dokumen ini berada pada persimpangan antara **spesifikasi teknis berorientasi detail** dan **jebakan "Sophisticated AI Slop"**. Istilah *AI Slop* dalam konteks desain produk digital bukan sekadar teks sampah atau visual jelek, melainkan:
> *"Spesifikasi yang tampak sangat canggih dan meyakinkan di permukaan dengan terminologi teknis mutakhir (spring physics, cubic-bezier runway, React Aria Components, DOM budget), namun menyembunyikan cacat matematika tata letak, mengabaikan hukum regulasi industri lokal, dan tidak mendefinisikan state management pada kondisi-kondisi batas (edge cases) yang paling kritis bagi pengguna nyata."*

### Ringkasan Putusan (Verdict)
- **Status Kelayakan Implementasi Keseluruhan:** **NEEDS REWORK (Perlu Perombakan Struktural Sebelum Koding)**.
- **Tingkat Bahaya AI Slop:** **SEDANG KE TINGGI (Medium-High)** pada area *Kabin/Kursi* dan *Micro-interactions*, namun **RENDAH (Low / Solid)** pada area *Token Warna Dasar* dan *Pembersihan Elemen v1*.
- **Isu Paling Kritis (Blocker):**
  1. **Kontradiksi Matematika Denah Kabin Mobile:** Klaim bahwa formasi 6 kursi + lorong muat di 360px dengan target sentuh 44px adalah salah secara geometri (melebihi lebar layar riil ketika margin dan dinding kabin dihitung), ditambah lagi contoh kartu penerbangan menggunakan armada berbadan lebar (*Airbus A330* dengan formasi 2-4-2/3-3-3) yang mustahil ditampilkan vertikal tanpa zoom/pan.
  2. **Ketiadaan Pola Paginasi / Virtualisasi Hasil Pencarian:** Tidak adanya spesifikasi infinite scroll, pagination, atau virtual windowing pada rute padat domestik (>50 penerbangan).
  3. **Blind Spot Regulasi Tarif Domestik Indonesia (PM 20/2019):** Komponen breakdown harga menyatukan PJP2U (PSC), IWJR, dan PPN 11% ke dalam "biaya layanan", yang memicu ketidakpercayaan pengguna dan berisiko melanggar transparansi hukum penerbangan Republik Indonesia.
  4. **Kerapuhan Sinkronisasi Waktu & Race Condition Pembayaran:** Tidak adanya mitigasi status "Pembayaran Sedang Diverifikasi / Menggantung" ketika pengguna membayar tepat pada batas kedaluwarsa 15 menit (late webhook arrival).

---

## 2. EVALUASI 10 HEURISTIK USABILITY NIELSEN NORMAN GROUP (NN/g)

| # | Prinsip Heuristik NN/g | Status Evaluasi | Temuan & Analisis Kritis |
|---|---|---|---|
| **H1** | **Visibility of System Status** | **NEEDS REWORK** | - Positif: HoldTimer (M15) dan stepper runway (S3) mengomunikasikan progres.<br>- **Cacat Kritis:** S2 (Split-Flap Board) memutar angka saat sorting/filtering. Di bandara riil, flap board berputar saat ada perubahan jadwal/delay, bukan saat penumpang memilah preferensi. Memutar angka harga saat filter aktif mengaburkan status apakah sistem sedang memuat data baru dari API atau hanya menata ulang DOM lokal. |
| **H2** | **Match Between System & Real World** | **PASS WITH NOTES** | - Metafora "Climb, Ground, Cruise" dieksekusi dengan cukup disiplin.<br>- Catatan: M4 (kode bandara melompat saling silang di kurva busur) terlalu berlebihan untuk aksi utiliter sederhana. |
| **H3** | **User Control & Freedom** | **PASS** | - Adanya tombol skip pada S5 (Takeoff Sequence), tombol teks setara untuk S6 (Tear-off Check-in), dan draft disimpan di `sessionStorage` memberikan kendali baik bagi pengguna. |
| **H4** | **Consistency & Standards** | **NEEDS REWORK** | - Standar checkout e-commerce domestik mewajibkan pemisahan nama depan/belakang atau penanganan mononim (satu kata) untuk validasi tiket maskapai, namun spec hanya menyebut "nama sesuai KTP" tanpa memikirkan integrasi GDS. |
| **H5** | **Error Prevention** | **NEEDS REWORK** | - Tidak ada proteksi atau validasi peringatan jika pemesan memilih kursi terpisah untuk rombongan yang membawa anak/balita.<br>- Tidak ada klausul *idempotency key* pada tombol bayar untuk mencegah double-charge saat koneksi seluler tidak stabil. |
| **H6** | **Recognition Rather than Recall** | **PASS** | - Desain kartu tiket menampilkan jam dan kode IATA secara menonjol (`data-lg`). Tab "Pergi ✓ -> Pulang" menampilkan ringkasan penerbangan pergi yang sudah dipilih. |
| **H7** | **Flexibility & Efficiency of Use** | **PASS** | - Penggunaan React Aria ComboBox dengan shortcut keyboard, tombol "Sama dengan pemesan", dan filter cepat di atas daftar mobile sangat efisien bagi pengguna berpengalaman. |
| **H8** | **Aesthetic & Minimalist Design** | **NEEDS REWORK** | - Klaim minimalis tercoreng oleh keberadaan micro-interaction berlebihan seperti chip harga terbang melintasi layar (M11) dan jendela pesawat membuka tirai parallax saat memilih kursi jendela (S8). |
| **H9** | **Help Users Recognize, Diagnose, & Recover from Errors** | **NEEDS REWORK** | - Saat timer pembayaran habis (`0:00`), sistem langsung mengembalikan status kedaluwarsa dan melepas kursi tanpa mekanisme penyelamatan bila pengguna sudah telanjur mendebit rekening di aplikasi bank. |
| **H10**| **Help & Documentation** | **AI SLOP WARNING** | - Tidak ada spesifikasi contextual tooltips atau modal bantuan mengenai aturan bagasi kabin (dimensi 7kg), refund/reschedule policy, atau regulasi kursi darurat. Semuanya diasumsikan pengguna sudah tahu. |

---

## 3. EVALUASI STANDAR AKSESIBILITAS WCAG 2.1 (AA / AAA)

### 3.1 Rasio Kontras Warna (Contrast Ratio - WCAG 1.4.3 & 1.4.11)
Berdasarkan token warna pada Bagian 2.1 `design-v2.md`:

1. **Token `sky-500` (`#2F7FC8`):**
   - Rasio kontras terhadap putih (`#FFFFFF`): **4.18:1**.
   - Dokumen mengakui: *"Hanya untuk teks ≥ 18px bold (kontras putih ≈ 4.2:1)"* (baris 90).
   - **Evaluasi Audit:** Ini adalah titik rawan kepatuhan (*compliance hazard*). Ambang batas WCAG AA untuk teks normal (< 18px atau < 14px bold) adalah **4.5:1**. Jika developer frontend memakai `sky-500` pada teks 14px reguler atau caption, antarmuka otomatis **GAGAL WCAG AA**. Penggunaan token warna yang berada tepat di bawah batas legal teks normal adalah antipola desain token.
2. **Token Sinyal `beacon` (`#F2A900`):**
   - Rasio kontras `#F2A900` terhadap kanvas putih (`#FFFFFF`) hanya **2.02:1**!
   - WCAG 1.4.11 mensyaratkan komponen antarmuka non-teks (border, ikon, indikator progres timer) memiliki kontras minimal **3.0:1**.
   - Jika `beacon` digunakan sebagai garis batas batang timer pada latar putih atau `sky-25`, elemen tersebut tidak dapat dilihat oleh pengguna dengan *low vision* atau layar ponsel di bawah terik matahari.
3. **Token Netral `cloud-600` (`#5F7082`) di atas Latar Berwarna:**
   - Di atas latar `sky-50` (`#EEF6FD`): Kontras **4.64:1** (Lolos tipis).
   - Di atas latar `sky-100` (`#DCEBF9`): Kontras **3.89:1** (**GAGAL WCAG AA**).
   - Label atau chip netral yang menggabungkan teks `cloud-600` di atas `sky-100` melanggar standar aksesibilitas dasar.

### 3.2 Target Sentuh (Touch Targets - WCAG 2.5.5 & 2.5.8)
- Target minimum dinyatakan `44×44px` (baris 580).
- Namun, pada implementasi denah kursi mobile (Bagian 7.3 & M14), target 44px bertabrakan dengan batasan fisik layar 360px (lihat rincian kalkulasi di Bagian 5.4 laporan ini).

### 3.3 Semantik Screen Reader & Keyboard Navigation (WCAG 2.1.1 & 4.1.2)
- **Klausul Positif:** Implementasi `role="grid"` dan `role="gridcell"` pada denah kursi dengan navigasi panah keyboard (baris 437) sangat sesuai dengan standar WAI-ARIA Authoring Practices Guide (APG).
- **Cacat:**
  - Pengumuman `aria-live` pada timer pembayaran (baris 582): Dibatasi hanya pada `5:00`, `2:00`, `0:30`, `0:00`. Ini keputusan tepat untuk mencegah screen reader membaca tiap detik.
  - Namun, pada form pencarian, saat tombol tukar bandara (M4) ditekan, tidak ada pengumuman ARIA bahwa nilai asal dan tujuan telah berpindah tempat, membingungkan pengguna tunanetra.

### 3.4 Penanganan `prefers-reduced-motion` (WCAG 2.3.3)
- Dokumen memiliki keunggulan nyata dibandingkan v1: menolak peretasan `0.001ms !important` global dan memetakan degradasi per-tier (T0, T1, T2) menggunakan `<MotionConfig reducedMotion="user">`.
- **Rekomendasi Tambahan:** Parallax 3 lapis awan (drift 140s/100s/80s) harus benar-benar di-unmount dari DOM saat reduced-motion aktif, bukan sekadar dipause, untuk menghemat baterai dan konsumsi memori pada perangkat low-end.

---

## 4. AUDIT KRITIS 5 SEKSI UTAMA `design-v2.md`

```
┌────────────────────────────────────────────────────────────────────────┐
│                        SCORECARD AUDIT MODUL                           │
├───────────────────────────────┬─────────────────┬──────────────────────┤
│ Modul Spesifikasi             │ Status Penilaian│ Tingkat AI Slop      │
├───────────────────────────────┼─────────────────┼──────────────────────┤
│ 1. Alur Pencarian (Search)    │ NEEDS REWORK    │ Sedang (Gaps teknis) │
│ 2. Micro-interactions & Motion│ NEEDS REWORK    │ Tinggi (Over-spec)   │
│ 3. Visual & Palet Warna       │ PASS WITH NOTES │ Rendah (Sangat rapi) │
│ 4. Kabin & Denah Kursi        │ AI SLOP DETECTED│ Kritis (Salah hitung)│
│ 5. Checkout & Pembayaran      │ NEEDS REWORK    │ Sedang (Edge cases)  │
└───────────────────────────────┴─────────────────┴──────────────────────┤
```

---

### 4.1 ALUR PENCARIAN (SEARCH FLOW)
**Kutipan Dokumen:**
> *Baris 461-462:* "Panel pencarian: segmen Satu arah / Pulang-pergi (underline bergeser), Asal ⇄ Tujuan (M4, M5), Tanggal (M6), Penumpang & kelas (M7)... Peta rute (S1) tampil di bawah form dan menggambar rute begitu kedua bandara terisi."  
> *Baris 470-476:* "Hasil Cari /cari... Header ringkas sticky... FareChart di atas daftar. Filter: desktop = sidebar; mobile = Sheet + chip cepat... Slider harga ganda... Daftar: FlightCard, skeleton di awal, S2 menyala saat hasil pertama."

#### Analisis Kritis & Temuan Usability:
1. **Ketiadaan Arsitektur Paginasi / State Loading (Kelemahan Fatal):**
   - Dokumen sama sekali tidak menyebutkan bagaimana 50+ hasil penerbangan pada rute populer (seperti Jakarta - Denpasar) dimuat: apakah *Infinite Scroll*, *Load More Button*, atau *Numbered Pagination*?
   - Mengabaikan aspek ini adalah ciri khas AI Slop: mendesain satu kartu (*FlightCard*) secara mendalam hingga ke tingkat mikroskopis, tetapi lupa bagaimana 100 kartu tersebut di-render oleh browser tanpa membuat *DOM node* membengkak (*DOM bloat*).
2. **Keterbatasan Hierarki Kota vs Bandara Multi-Airport:**
   - Penggunaan `airports.lat/lng` langsung dari DB mengasumsikan relasi 1 kota = 1 bandara.
   - Di Indonesia, area metropolitan Jakarta memiliki 2 bandara komersial: **Soekarno-Hatta (CGK)** dan **Halim Perdanakusuma (HLP)**. Begitu pula Yogyakarta (**YIA** dan **JOG**). Sistem tidak mendefinisikan pencarian grup kota ("Semua Bandara di Jakarta - JKT"). Pengguna yang ingin mencari tiket termurah ke Jakarta dipaksa mencari dua kali secara manual.
3. **Peta SVG Rute (S1) — Nilai Guna vs Beban Kognitif:**
   - *Kutipan baris 269:* "Cerita UX: begitu asal & tujuan terpilih, user langsung melihat rutenya. Konfirmasi geografis, bukan dekorasi."
   - Di perangkat mobile berlayar 360px–390px, form pencarian tiket sudah memakan ruang vertikal ±420px. Menambahkan SVG peta Indonesia (viewBox 1000×380) di bawah form akan mendorong tombol CTA *"Cari Penerbangan"* keluar dari *fold* layar (*below the fold*). Pengguna mobile harus menggulir hanya untuk menekan tombol cari. Ini adalah kompromi usability yang buruk demi estetika visual aviasi.
4. **Logika Validasi Rentang Tanggal Pulang-Pergi (Round-Trip):**
   - Tidak ada aturan interaksi jika pengguna yang sudah memilih tanggal pergi (10 Nov) dan pulang (15 Nov) kemudian mengubah tanggal pergi menjadi (18 Nov). Apakah tanggal pulang otomatis bergeser, atau memunculkan error inline?

---

### 4.2 MICRO-INTERACTIONS & SISTEM GERAK AVIASI
**Kutipan Dokumen:**
> *Baris 279-282:* "S2 — Split-Flap Board... tiap karakter = sel 0.62em × 1.2em dengan dua separuh (atas/bawah). Flip rotateX 0→-90°... digit berputar berurutan ke nilai tujuan... Total ≤ 380ms per sel."  
> *Baris 356:* "M11: Chip harga '+Rp120.000' terbang dari kartu ke total di bilah bawah (400ms), total berdetak (odometer)."  
> *Baris 321-324:* "S6 — Tear-off Check-in... seret stub ke bawah/kanan sepanjang perforasi... clip-path yang menyobek sepanjang perforasi. Haptic 10ms di 33% dan 66%."

#### Analisis Kritis & Temuan Usability:
1. **Split-Flap Board (S2) pada Kartu Penerbangan: Agitasi Visual Ekstrem:**
   - Split-flap display di dunia nyata diciptakan untuk papan stasiun/bandara pusat mekanis tahun 1960-an.
   - Menerapkan efek mekanik berputar pada angka jam dan harga di setiap baris hasil pencarian ketika filter diubah menghasilkan distorsi visual (*visual noise*). Fovea mata pengguna terpaksa menunggu digit berhenti berputar sebelum bisa mencerna harga. Ini memperlambat tugas inti pengguna (*task completion time*) dan melanggar **NN/g Heuristic #8 (Minimalist Design)**.
2. **M11: Chip Harga Terbang Melintasi Layar (*Parabolic Flying Badge*):**
   - Spesifikasi ini sangat khas konsep Dribbble/fiksi AI yang mengabaikan kenyataan tata letak responsif.
   - Di desktop, bilah harga adalah sidebar kanan yang sticky (baris 486). Di mobile, bilah harga adalah bottom-bar. Elemen yang "terbang" melintasi viewport dari koordinat dinamis membutuhkan perhitungan koordinat absolut JS (`getBoundingClientRect`) yang rawan memicu *layout thrashing* dan terlihat aneh bila pengguna sedang menggulir layar secara cepat.
3. **S6: Tear-off Check-in Gesture (Over-Engineered Skeuomorphism):**
   - Menghitung robekan `clip-path` interaktif dengan getaran haptik pada 33% dan 66% adalah latihan teknis yang sia-sia untuk alur check-in tiket penerbangan. Alur check-in adalah interaksi kritis legal (pemeriksaan bagasi berbahaya, konfirmasi nama). Pengguna yang terburu-buru di jalan menuju bandara menginginkan kepastian satu klik, bukan permainan fisika merobek kertas virtual. Fakta bahwa desainer harus menyediakan tombol fallback (baris 325) membuktikan bahwa gestur ini cacat secara affordance mandiri.
4. **Fisika Spring yang Kurang Tepat untuk Sistem Transaksional:**
   - Penggunaan konstanta pegas kenyal (*bouncy spring*) `SPRING.settle` (stiffness 380, damping 22) pada pemilihan kursi (M14) dan penukaran bandara (M4) memberikan kesan antarmuka seperti permainan (*toy-like*). Untuk platform transaksi finansial bernilai jutaan rupiah, pergerakan antarmuka harus presisi, tenang, dan *damped* tanpa osilasi berlebih.

---

### 4.3 VISUAL, TOKEN WARNA & TIPOGRAFI
**Kutipan Dokumen:**
> *Baris 19-20:* "Palet oranye #F26A21 + navy diganti biru langit + netral awan. Amber hanya untuk sinyal... Navbar glass pill diganti bar solid hairline 1px."  
> *Baris 68:* "Elevasi = border 1px; bayangan hanya untuk overlay. Tidak ada shadow-sm/md/lg di kartu biasa."  
> *Baris 622:* "Mode gelap ('Night flight'): sengaja tidak masuk v2 supaya kualitas scene siang tetap fokus."

#### Analisis Kritis & Temuan Usability:
1. **Keputusan Positif (Non-Slop):**
   - Penghapusan *backdrop-blur*, oranye klise OTA, dan pembatasan bayangan hanya untuk overlay adalah keputusan arsitektural yang sangat profesional, hemat performa GPU, dan patut diapresiasi.
2. **Kelemahan Desain Tanpa Bayangan (*Border-Only Elevation*):**
   - Mengandalkan hanya `border 1px var(--color-cloud-200)` (`#DEE6EE`) di atas latar putih (`#FFFFFF`) atau `sky-25` (`#F7FBFE`) menghasilkan diferensiasi visual yang sangat lemah di bawah pencahayaan terang atau pada layar laptop murah dengan panel TN/IPS 250 nits.
   - Kartu penerbangan kehilangan *affordance container* dan batas-batas kelompok konten menjadi kabur, menyulitkan pengguna membedakan batas akhir sebuah kartu dengan kartu berikutnya (*Grouping principle violation*).
3. **Penyangkalan Mode Gelap vs Kontras Adegan "Cruise":**
   - Mengabaikan mode gelap dengan alasan "fokus siang" berbenturan langsung dengan adegan *Cruise* pada halaman E-Ticket (baris 169):
     ```css
     body[data-scene="cruise"] { background: linear-gradient(180deg, var(--color-sky-800) 0, #1A66AE 55%, #5E9FDB 100%) fixed; }
     ```
   - Pengguna yang baru saja menyelesaikan pembayaran pada adegan *Ground* yang terang benderang (putih `#FFFFFF` & `sky-25`) tiba-tiba dilempar ke halaman E-Ticket dengan latar belakang navy gelap pekat (`sky-800 #0F3C69`). Ini menyebabkan lonjakan luminansi (*luminance shock*) yang menyiksa pupil mata pengguna di malam hari.

---

### 4.4 KABIN & DENAH KURSI (CABIN & SEAT MAP) — [AI SLOP DETECTED]
**Kutipan Dokumen:**
> *Baris 29:* "Denah kabin scroll horizontal di mobile -> Vertikal, lebar penuh. 6 kursi + lorong muat di 360px (6×44 + gap). Scroll horizontal di sini adalah bug UX, bukan fitur."  
> *Baris 424:* "Contoh kartu: Garuda Indonesia · GA 402 · Airbus A330"  
> *Baris 437:* "CabinMap: badan pesawat melengkung (hidung kokpit), Bisnis 2-2 / Ekonomi 3-3, nomor baris di lorong, penanda pintu darurat. Vertikal di semua ukuran layar."

#### Analisis Kritis & Bukti Matematis AI Slop:
1. **Bukti Ketidakmungkinan Geometri pada Layar 360px:**
   Klaim baris 29 adalah contoh nyata **AI Slop kalkulasi**: tampak logis secara teori matematika murni (6 × 44 = 264 < 360), namun runtuh total ketika diterapkan dalam kode UI nyata.
   - Lebar viewport dasar: **360px**
   - 6 kursi dengan target sentuh WCAG 44px: `6 × 44px = 264px`
   - Padding container halaman minimal kiri & kanan: `16px + 16px = 32px`
   - Dinding/lambung kabin pesawat (fuselage stroke + jendela): `12px + 12px = 24px`
   - Lorong tengah tempat meletakkan nomor kursi (baris 437): minimal `28px` (agar nomor baris mono 2 digit terbaca jelas)
   - Celah (gap) antar kursi: 4 celah × minimal `4px = 16px`
   - **Total Kebutuhan Lebar Fisik:**  
     $$264\text{px} + 32\text{px} + 24\text{px} + 28\text{px} + 16\text{px} = \mathbf{364\text{px}}$$
   - **Hasil:** Denah kursi **terpotong (overflow horizontal 4px–16px)** pada layar standar 360px (seperti Samsung Galaxy A-series atau iPhone SE)! Memaksa denah pas tanpa padding samping akan membuat kursi A dan F menempel rapat ke tepi bezel fisik ponsel, memicu kesalahan sentuh (*fat-finger tap error*) terhadap gestur "Back" OS Android/iOS.
2. **Kontradiksi Armada Pesawat (Narrow-Body vs Wide-Body):**
   - Dokumen menyatakan konfigurasi adalah `Ekonomi 3-3` vertikal.
   - Namun di baris 424, contoh penerbangan nyata yang disajikan adalah **Garuda Indonesia GA 402 dengan armada Airbus A330**!
   - Di dunia penerbangan riil, **Airbus A330 adalah pesawat berbadan lebar (*wide-body twin-aisle*)** dengan konfigurasi kursi **2-4-2** (8 kursi sebaris dengan 2 lorong) atau **3-3-3** (9 kursi sebaris)!
   - Jika 8 kursi A330 dirender vertikal: `8 × 44px = 352px` (hanya kursinya saja tanpa lorong dan dinding). Menampilkan A330 secara vertikal pada layar ponsel adalah **kemustahilan fisik**. Mengklaim bahwa scroll horizontal pada denah kursi adalah "bug UX" membuktikan penulis spesifikasi tidak memahami realitas operasional maskapai penerbangan.
3. **Kelelahan Menggulir (*Scroll Fatigue*) Ekstrem:**
   - 30 baris kursi ekonomi Boeing 737 dengan tinggi minimal 52px per baris menghasilkan kanvas sepanjang **1.560px**.
   - Pengguna mobile harus melakukan *swipe* jempol berulang-ulang dari baris 1 ke baris 30 tanpa adanya navigator segmen (*quick jump* sayap/depan/belakang). Selama proses scroll panjang ini, kemungkinan pengguna tidak sengaja menyentuh kursi dan mengubah pilihan kursi sangat tinggi.

---

### 4.5 CHECKOUT & PEMBAYARAN (CHECKOUT & PAYMENT)
**Kutipan Dokumen:**
> *Baris 482:* "Per penumpang: gelar, nama sesuai KTP, NIK (maskir M20) atau paspor."  
> *Baris 499:* "Rincian harga: tarif dasar × penumpang, biaya layanan, add-on, diskon (negatif go), Total (data-xl, ink)."  
> *Baris 500:* "Notis batas waktu yang jujur: 'Kursi ditahan 15 menit setelah kamu membuat pesanan.'"  
> *Baris 508-509:* "Sukses → S5 (Takeoff). Gagal → banner stop-bg inline dengan 'Coba metode lain'. Kedaluwarsa → state khusus: kursi dilepas, CTA 'Cari lagi dengan data yang sama'."

#### Analisis Kritis & Temuan Usability:
1. **Ketidaksesuaian Hukum Regulasi Tarif Indonesia (Permenhub PM 20/2019):**
   - Di Indonesia, tiket pesawat domestik memiliki struktur biaya wajib yang diatur undang-undang:
     - Tarif Dasar (*Base Fare*)
     - Pajak Pertambahan Nilai (PPN 11%)
     - Iuran Wajib Asuransi Jasa Raharja (IWJR - Rp5.000)
     - Pelayanan Jasa Penumpang Pesawat Udara (PJP2U / Airport Tax - Rp100.000 hingga Rp175.000 per orang)
   - Spesifikasi `design-v2.md` hanya menampilkan *"tarif dasar, biaya layanan, add-on, diskon"*.
   - Jika PJP2U dan PPN dilebur ke dalam *"biaya layanan"* (*service fee*), pengguna Indonesia akan mengira platform tiket mengambil keuntungan komisi sepihak yang sangat besar. Transparansi rincian biaya resmi maskapai adalah kunci mencegah *abandonment rate* saat checkout.
2. **Kekosongan Penanganan State Batas Kedaluwarsa (*Edge-Case Payment Race Condition*):**
   - Skenario umum di Indonesia: Pengguna membayar via QRIS pada menit `14:45`. Uang di rekening BCA/GoPay terpotong pada `14:55`. Namun, koneksi webhook payment gateway (Midtrans/Xendit) ke server backend 1Tiket mengalami antrean hingga menit `15:05`.
   - Pada menit `15:00`, timer frontend mencapai `0:00`.
   - Mengikuti spesifikasi baris 509: *Frontend langsung menampilkan state kedaluwarsa, kursi dilepas, dan menyuruh cari lagi!*
   - **Dampak Fatal:** Pengguna mengalami serangan kepanikan finansial (*financial panic*) karena uangnya telah terdebit sementara layar web menyatakan pesanan batal/hangus. Dokumen gagal mendefinisikan state kritis: *"Sedang Mengonfirmasi Pembayaran Terakhir"* sebelum pembatalan sepihak dilakukan.
3. **Problem Nama Mononim & Karakter Khusus Penumpang Domestik:**
   - Jutaan warga Indonesia hanya memiliki satu suku kata nama (misal: "Hartono", "Siti", "Nursalim").
   - Dokumen tidak menjelaskan apakah sistem menggunakan field tunggal atau ganda. Bila backend meneruskan ke maskapai internasional atau GDS yang mewajibkan format `First Name` dan `Last Name`, sistem harus mengotomatisasi duplikasi nama mononim tanpa membingungkan penumpang.

---

## 5. REKOMENDASI PERBAIKAN DESAIN SEBELUM IMPLEMENTASI (ACTIONABLE SPECIFICATION PATCHES)

Berikut adalah perbaikan konkret yang wajib dituangkan ke dalam `design-v2.md` sebelum tim engineering menulis baris kode pertama:

### Rekomendasi 1: Perbaikan Geometri Denah Kabin (Cabin Map Responsive Architecture)
- **Hapus dogma "Anti-Scroll Horizontal" untuk semua armada.**
- Terapkan strategi adaptif:
  1. **Narrow-Body (A320 / B737 - 3-3):** Lebar kursi pada mobile 360px disesuaikan menjadi **38px per kursi** dengan target tap terluar diperluas secara virtual melalui padding sentuh tak terlihat (CSS `hit-slop` pseudo-element `::after` min 44px). Nomor lorong dibuat kompak (20px).
  2. **Wide-Body (A330 / B777 - 2-4-2 / 3-3-3):** Wajib menggunakan **Horizontal Pan-and-Scroll** atau *Pinch-to-zoom* dengan indikator posisi kabin mini (*Cabin Mini-map Navigator*) di pojok atas yang menunjukkan posisi viewport relatif terhadap kepala/ekor pesawat.
  3. **Tambahkan Sticky Section Jumper:** Tombol lompat cepat di mobile: `[Depan / Bisnis]`, `[Sayap / Pintu Darurat]`, `[Belakang]` untuk memangkas kelelahan scroll 1.500px.
  4. **Konfirmasi Regulasi Kursi Pintu Darurat:** Munculkan popover modal persetujuan syarat fisik (usia ≥ 15 tahun, tidak hamil, mampu membantu evakuasi) sebelum mengonfirmasi kursi *Exit Row*.

### Rekomendasi 2: Rasionalisasi Micro-Interactions (Anti-Slop Trimming)
- **Hapus S2 (Split-Flap Board) dari baris kartu hasil pencarian.** Kembalikan angka harga dan jam ke transisi tabular angka standar (*Odometer* atau *Simple Cross-fade* 100ms). Pertahankan Split-Flap HANYA pada board layar besar di halaman beranda atau e-ticket sebagai aksen display.
- **Sederhanakan M11 (Flying Chip):** Ganti animasi terbang parabola melintasi layar dengan animasi *Pulse Highlight* langsung pada baris total harga di PriceBar (ringkas, bebas layout shift, performa tinggi).
- **Ganti S6 (Tear-off Check-in):** Jadikan tombol *"Selesaikan Check-in & Terbitkan Boarding Pass"* sebagai aksi primer dengan micro-interaction klik solid, dan jadikan animasi sobek tiket perforasi hanya sebagai feedback visual pasca-sukses.

### Rekomendasi 3: Kepatuhan Regulasi Tarif & Transparansi Pembayaran
- Perbaiki breakdown harga di Bagian 8.5 (Ringkasan Harga) menjadi:
  ```
  Tarif Dasar Penerbangan (Dewasa × 1)    Rp 980.000
  Pajak Bandara (PJP2U / PSC)             Rp 130.000
  Iuran Wajib Jasa Raharja (IWJR)         Rp   5.000
  PPN 11%                                 Rp 107.800
  Biaya Layanan & Pembayaran              Rp  27.200
  --------------------------------------------------
  Total Pembayaran                       Rp1.250.000
  ```
- Tambahkan **State Grace Period Pembayaran (3 Menit Tambahan)**: Saat timer mencapai `0:00`, sistem tidak langsung membatalkan pesanan, melainkan menampilkan status:  
  *"Waktu reservasi habis. Kami sedang memeriksa transaksi terakhirmu ke bank selama 3 menit ke depan..."* dengan tombol manual *"Saya Sudah Bayar, Verifikasi Sekarang"*.

### Rekomendasi 4: Paginasi & Pengelolaan State Pencarian
- Tambahkan spesifikasi eksplisit di Bagian 8.2: Hasil pencarian menampilkan 15 penerbangan pertama dengan tombol **"Tampilkan Lebih Banyak Penerbangan" (Load More)** atau implementasi virtualized list via `@tanstack/react-virtual`.
- Definisikan sinkronisasi URL Query Parameters secara lengkap: `?from=CGK&to=DPS&depart=2026-11-10&return=&adult=1&class=economy&sort=cheapest`.

### Rekomendasi 5: Penyesuaian Token Aksesibilitas WCAG
- Tingkatkan kontras token `sky-500` dari `#2F7FC8` menjadi `#246DB0` agar menghasilkan rasio kontras **4.6:1** terhadap putih, sehingga aman dipakai pada seluruh ukuran teks tanpa memicu pelanggaran aksesibilitas.
- Berikan alternatif border gelap untuk token sinyal `beacon` (`#7A4F00`) jika digunakan sebagai indikator mandiri di atas latar terang.

---

## 6. KESIMPULAN AUDITOR

`design-v2.md` adalah dokumen konsep yang berkarakter kuat, berestetika matang, dan secara berani menyingkirkan tren buruk industri (seperti confetti berlebih dan klaim keamanan palsu). Visi produknya patut diapresiasi.

Namun, dokumen ini mengalami sindrom **"Desain Terlalu Sempurna di Kertas"** yang mengorbankan ketahanan operasional, batas geometris gawai, dan kepatuhan regulasi lokal. Dengan mengeksekusi 5 Rekomendasi Perbaikan di atas, dokumen ini akan bertransformasi dari sekadar spek yang terlihat canggih menjadi **cetak biru rekayasa perangkat lunak kelas industri yang kokoh, manusiawi, dan siap diimplementasikan**.
