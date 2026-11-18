# Handoff Report — UI/UX Professional Usability & Anti-Slop Audit (Agent 2)

## 1. Observation
- **Target Document**: `d:\1Ticket\design-v2.md` (623 baris, 42.920 bytes), didampingi acuan kebutuhan `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`.
- **Kutipan Kunci yang Diaudit**:
  - *Baris 29*: `"Denah kabin scroll horizontal di mobile -> Vertikal, lebar penuh. 6 kursi + lorong muat di 360px (6×44 + gap). Scroll horizontal di sini adalah bug UX, bukan fitur."`
  - *Baris 424*: `"Contoh kartu: Garuda Indonesia · GA 402 · Airbus A330"`
  - *Baris 90*: `"--color-sky-500: #2F7FC8 ... Hanya untuk teks ≥ 18px bold (kontras putih ≈ 4.2:1)"`
  - *Baris 113*: `"--color-beacon: #F2A900 ... Satu-satunya warna hangat."`
  - *Baris 279-286*: `S2 Split-Flap Board` diterapkan pada kartu penerbangan dengan rotasi `rotateX 0→-90°` per karakter dengan durasi ≤ 380ms per sel.
  - *Baris 356*: `M11` chip harga melayang melintasi layar dari kartu ke total harga bilah bawah (400ms).
  - *Baris 499*: Rincian harga hanya mencantumkan `"tarif dasar × penumpang, biaya layanan, add-on, diskon"`.
  - *Baris 508-509*: Pembayaran gagal/kedaluwarsa langsung melepas kursi dan memerintahkan cari ulang tanpa mekanisme penanganan keterlambatan notifikasi pembayaran (late webhook race conditions).
  - *Baris 470-478*: Alur hasil pencarian tidak mendefinisikan batasan paginasi, load more, maupun virtualisasi daftar.

## 2. Logic Chain
1. **Verifikasi Geometri Tata Letak Layar 360px**:
   - Target sentuh minimum aksesibel WCAG 2.5.5 / 2.5.8 adalah 44×44px.
   - Enam kursi membutuhkan $6 \times 44 = 264\text{ px}$.
   - Ditambah padding container ($32\text{ px}$), dinding kabin/jendela pesawat ($24\text{ px}$), lorong bernomor ($28\text{ px}$), dan 4 gap kursi ($16\text{ px}$), total kebutuhan riil adalah $364\text{ px}$.
   - Layar dasar 360px (Android standar kelas menengah) akan mengalami *overflow* horizontal dan memicu pemotongan visual atau konflik gestur sistem.
   - Kontradiksi teknis: armada yang dicontohkan adalah *Airbus A330* (baris 424) yang merupakan pesawat *wide-body* berkonfigurasi 8–9 kursi sebaris ($8 \times 44 = 352\text{ px}$ hanya untuk kursi), sehingga secara komputasi mustahil dirender vertikal penuh pada layar ponsel tanpa interaksi zoom/pan atau scroll horizontal.
2. **Verifikasi Kontras Aksesibilitas WCAG 2.1**:
   - Token `sky-500` (`#2F7FC8`) pada putih memiliki rasio kontras 4.18:1 (gagal batas teks normal 4.5:1).
   - Token `beacon` (`#F2A900`) pada kanvas putih memiliki kontras 2.02:1 (gagal batas komponen UI non-teks WCAG 1.4.11 yaitu 3.0:1).
   - Penggunaan token ini berisiko meloloskan kode yang tidak lolos audit kepatuhan aksesibilitas formal.
3. **Verifikasi Beban Kognitif & Heuristik NN/g**:
   - Penggunaan Split-Flap board (S2) pada setiap kartu saat pengguna memfilter tiket menciptakan agitasi visual berlebih dan bertentangan dengan NN/g H8 (Aesthetic & Minimalist Design) serta H1 (mengaburkan apakah sistem memuat data baru atau menata ulang data lokal).
   - Ketiadaan mitigasi state pembayaran menggantung saat timer 15 menit habis berisiko memicu kepanikan finansial (*financial panic*) bagi pengguna jika uang telah terpotong di m-banking namun layar web menampilkan pesanan dibatalkan (pelanggaran NN/g H9).
4. **Verifikasi Regulasi Penerbangan Domestik Indonesia**:
   - Sesuai PM 20/2019, komponen tarif tiket pesawat di Indonesia mencakup PJP2U (PSC), IWJR, dan PPN 11%. Menyembunyikan komponen ini di balik label "biaya layanan" menimbulkan resistensi dan prasangka *hidden fee* bagi pembeli lokal.

## 3. Caveats
- Audit ini berfokus pada analisis spesifikasi arsitektur antarmuka tingkat desain pra-implementasi (*pre-implementation specification review*).
- Kode implementasi aktual (`resources/js/...`) belum ditulis, sehingga audit ini bertujuan sebagai *preventive quality gate* untuk mencegah terbuangnya waktu engineering pada fitur-fitur yang cacat konsep atau over-engineered.
- Desain v2 dinilai berhasil membuang sebagian besar *AI slop visual* tingkat permukaan dari v1 (seperti glassmorphism dan confetti), namun audit mendeteksi adanya *AI slop struktural* pada bagian kalkulasi teknis dan edge cases sistem.

## 4. Conclusion
- **Status Akhir**: **NEEDS REWORK** sebelum implementasi dimulai.
- **Scorecard Ringkas**:
  - 1. Alur Pencarian (Search Flow): `NEEDS REWORK` (Kurang pola paginasi/virtualisasi dan grup multi-airport).
  - 2. Micro-interactions: `NEEDS REWORK` (S2 Split-Flap dan M11 flying chip over-engineered).
  - 3. Visual & Palet Warna: `PASS WITH NOTES` (Fondasi kuat, perlu perbaikan kontras token sky-500 & beacon).
  - 4. Kabin & Kursi: `AI SLOP DETECTED` (Kalkulasi lebar 360px salah dan kontradiksi armada Airbus A330).
  - 5. Checkout & Pembayaran: `NEEDS REWORK` (Transparansi PJP2U/PPN PM 20/2019 dan mitigasi race condition timer).
- Dokumen audit komprehensif telah diterbitkan di `d:\1Ticket\.agents\teamwork\teamwork_critic_agent2\uiux_pro_audit.md`.

## 5. Verification Method
- **Verifikasi Kontras**: Uji rasio kontras hex via WebAIM Contrast Checker atau formula WCAG 2.1:
  - `#2F7FC8` vs `#FFFFFF` = 4.18:1 (< 4.5:1)
  - `#F2A900` vs `#FFFFFF` = 2.02:1 (< 3.0:1)
- **Verifikasi Geometri**: Periksa kalkulasi CSS Flexbox/Grid di viewport 360px:
  - $(6 \times 44\text{px}) + 32\text{px padding} + 24\text{px fuselage} + 28\text{px aisle} + 16\text{px gaps} = 364\text{px} > 360\text{px}$.
- **Verifikasi Regulasi**: Rujuk Peraturan Menteri Perhubungan Republik Indonesia No. PM 20 Tahun 2019 tentang Tata Cara dan Formulasi Perhitungan Tarif Batas Atas dan Batas Bawah Penumpang Pelayanan Kelas Ekonomi Angkutan Udara Niaga Berjadwal Dalam Negeri.
