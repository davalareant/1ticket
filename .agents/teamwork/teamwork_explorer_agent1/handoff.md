# Handoff Report — Agent 1: Pembeli Tiket Pesawat Domestik (Buyer Persona UX Reviewer)

Working Directory: `d:\1Ticket\.agents\teamwork\teamwork_explorer_agent1\`  
Laporan Lengkap: `d:\1Ticket\.agents\teamwork\teamwork_explorer_agent1\buyer_ux_review.md`  
Dokumen Target Evaluasi: `d:\1Ticket\design-v2.md` & `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`

---

## 1. Observation

Berdasarkan pemeriksaan langsung terhadap `d:\1Ticket\design-v2.md`:

1. **Alur Pencarian & Peta (S1, S2, FareChart, FlightCard)**:
   - Baris 268–276 (S1 Route Draw): Peta titik Indonesia 15 bandara siluet pulau samar tanpa Leaflet, busur quadratic Bézier digambar 700ms, pesawat gerak via motion path.
   - Baris 279–286 (S2 Split-Flap Board): Jam dan harga berputar flip per karakter 70ms per langkah, digit berputar berurutan hingga 380ms per sel.
   - Baris 432–434 (FlightCard): Hierarki jam & kode IATA > harga > fasilitas > maskapai. Klik area kartu membuka `FlightDetail` (Sheet), tombol "Pilih" aksi utama terpisah. Label "per orang" selalu ada, "total sudah termasuk pajak" di detail.
   - Baris 435: `FareChart` 7 batang (±3 hari).
2. **Micro-interactions & Animasi Transisi (S4, S7, M3, M11)**:
   - Baris 295–304 (S4 Holding Pattern): Pesawat 18px mengitari oval racetrack 3.2 detik linear infinite. Teks berubah setelah 4 detik.
   - Baris 327–331 (S7 Cloud Pass): 3 bank awan WebP 1600×800 menutup layar 420ms lalu membuka 420ms (total 840ms blocking cover).
   - Baris 348 (M3): Validasi invalid = pesan turun 160ms + field bergetar 2px × 2.
   - Baris 356 (M11): Add-on toggle memicu chip harga "+Rp120.000" terbang dari kartu ke total bilah bawah (400ms).
3. **Visual & Palet Warna (Bagian 2.1, Baris 80–122, 178–198)**:
   - Baris 82–96: Kanvas `sky-25` (#F7FBFE), kartu putih, border hairline `cloud-200` (#DEE6EE), tanpa bayangan kartu (elevasi hanya border).
   - Baris 118: Aturan tegas: *"Harga ditonjolkan lewat ukuran dan bobot, bukan warna. Harga = ink (sky-950 #061B31)."*
   - Baris 180, 197–198: Font IBM Plex Mono untuk jam, kode IATA, dan harga Rupiah.
4. **Kabin & Kursi (Bagian 4 S8, Bagian 7.3, Bagian 8.4 Baris 488–494)**:
   - Baris 437: `CabinMap` vertikal melengkung, Bisnis 2-2 / Ekonomi 3-3, nomor baris di lorong, penanda pintu darurat.
   - Baris 490: Chip penumpang aktif di atas denah (yang sedang dipilihkan kursinya). Legenda: tersedia / terisi / dipilih / jendela / lorong / pintu darurat. **Tidak ada legenda atau penanda harga kursi berbayar.**
   - Baris 333–335 (S8 Window Shade): Memilih kursi jendela (A/F) memicu animasi tirai naik 400ms dengan 2 awan parallax.
5. **Checkout & Pembayaran (Bagian 8.3–8.6, Baris 480–510, S5 Baris 306–320)**:
   - Baris 483, 365 (M20): Wajib nama sesuai KTP dan NIK maskir 4-4-4-4 atau paspor.
   - Baris 499: Rincian harga memuat tarif dasar × penumpang, **biaya layanan**, add-on, diskon, Total.
   - Baris 500: *"Kursi ditahan 15 menit setelah kamu membuat pesanan (di halaman bayar)."*
   - Baris 506: Metode QRIS (QR statis + status polling), VA, E-Wallet. Tidak ada fitur simpan gambar QR / deep link mobile banking.
   - Baris 306–316 (S5 Takeoff Sequence): Animasi 2,4 detik kartu pembayaran menyusut jadi strip landasan, 12 lampu menyala, pesawat akselerasi, lift off, dan Cloud Pass menutup layar sebelum ke e-tiket.

---

## 2. Logic Chain

1. **Dari Observasi 1 (S1, S2, FlightCard, FareChart)**:
   - Pengguna mobile di Indonesia berhadapan dengan layar 6 inci dan koneksi fluktuatif. Menampilkan animasi peta (S1) dan angka flip (S2) menunda pembacaan informasi inti (harga dan jam).
   - Menaruh aksi buka detail di badan kartu dan tombol "Pilih" yang kecil di sudut kartu menimbulkan salah klik (*fat finger issue*).
   - Hanya menampilkan harga "per orang" tanpa total akumulasi rombongan membingungkan pembeli keluarga.

2. **Dari Observasi 2 (S7, S4, M11)**:
   - Menutup layar dengan awan putih selama 840ms (S7) saat berganti tahap pemesanan menimbulkan efek *perceived latency* tinggi; pengguna mengira browser freeze/hang dan memicu refresh yang merusak alur checkout.
   - Animasi chip harga terbang (M11) dan pesawat berputar tanpa indikator progres persentase (S4) menambah distraksi kognitif di fase transaksi berisiko tinggi.

3. **Dari Observasi 3 (Palet Warna & Tipografi Monospace)**:
   - Kanvas pucat tanpa bayangan elevasi menyulitkan pembedaan batas interaktif (mana yang tombol vs teks) saat layar terpapar sinar luar ruangan (*glare*).
   - Menghilangkan warna pembeda pada harga (memaksa harga berwarna gelap pekat sama seperti teks bacaan) bertentangan dengan pola perilaku pemindaian (*skimming*) pembeli tiket yang mencari harga termurah melalui kontras visual.

4. **Dari Observasi 4 (Kabin & Kursi Tanpa Label Harga + Gimmick Window Shade)**:
   - Karena legenda kursi tidak memuat diferensiasi harga (kursi gratis vs kursi berbayar/hot seat), pengguna berisiko mengalami *price shock* di halaman pembayaran.
   - Interaksi pemilihan kursi multi-penumpang yang mengharuskan perpindahan fokus antara chip nama di atas dan denah di bawah menimbulkan beban memori kerja dan kram navigasi layar.
   - Animasi tirai jendela pesawat (S8) 400ms setiap memilih kursi jendela memperlambat eksplorasi kursi.

5. **Dari Observasi 5 (Form NIK Kaku, Biaya Layanan Muncul Tiba-tiba, QRIS Buntung, Selebrasi S5)**:
   - Kewajiban memasukkan NIK 16 digit untuk seluruh penumpang di tahap awal mengakibatkan *immediate drop-off* bagi pembeli yang memesan untuk keluarga/kolega saat tidak memegang dokumen fisik.
   - Munculnya "biaya layanan" yang tidak transparan sejak awal memicu rasa tertipu (*drip pricing abandonment*).
   - Penyediaan QRIS statis di web browser ponsel tanpa mekanisme simpan gambar / salin tautan pembayaran membuat pembeli tidak dapat memindai kode QR dari perangkat yang sama.
   - Selebrasi animasi pesawat 2,4 detik setelah bayar menghalangi konfirmasi status pelunasan transaksi di saat pengguna berada pada puncak kecemasan finansial.

---

## 3. Caveats

1. **Skop Investigasi**: Ulasan ini murni difokuskan pada pengalaman subjektif dan psikologi perilaku pembeli domestik tiket pesawat di Indonesia. Ulasan tidak menguji performa kode React/Tailwind secara teknis di perangkat riil.
2. **Konteks Dummy**: Dokumen `design-v2.md` menyatakan platform ini adalah proyek simulasi/dummy, namun evaluasi ini sengaja memperlakukannya dengan standar ketat platform komersial nyata (seperti Traveloka, Tiket.com, AirAsia) untuk menjamin validitas UX sebelum tahap koding dimulai.
3. **Asumsi Segmentasi**: Ulasan mengasumsikan mayoritas pembeli tiket domestik mengakses melalui peramban ponsel pintar (*mobile browser*) dengan jaringan seluler publik.

---

## 4. Conclusion

Spesifikasi `design-v2.md` memiliki arah konsep visual yang tematik, namun **gagal menyeimbangkan metafora aviasi dengan kebutuhan pragmatis pembeli tiket nyata**. Terdapat 6 titik friksi kritis yang berpotensi memicu *cart abandonment* massal:
1. Pemaksaan NIK 16 digit di awal pemesanan.
2. Ketidakjelasan tarif kursi berbayar pada denah kabin.
3. Biaya layanan siluman (*hidden fee*) di ringkasan pembayaran.
4. Transisi awan *Cloud Pass* yang terasa seperti layar *freeze*.
5. Ketiadaan solusi bayar QRIS pada perangkat tunggal (ponsel).
6. Penahanan kursi (*hold timer*) yang terlambat aktif (baru aktif di halaman bayar, bukan saat mengisi form).

Rekomendasi utama: Sederhanakan alur transaksi, hapus gimmick animasi yang menghambat (tirai jendela, flip papan berputar, chip terbang), tonjolkan harga dengan warna kontras, sediakan total harga rombongan di depan, dan prioritaskan kepastian status pembayaran daripada selebrasi visual.

---

## 5. Verification Method

Untuk memverifikasi temuan dan kutipan dokumen:
1. Periksa file `d:\1Ticket\design-v2.md` pada nomor baris yang dirujuk dalam seksi Observasi menggunakan `view_file`.
2. Baca file laporan lengkap pembeli di:  
   `d:\1Ticket\.agents\teamwork\teamwork_explorer_agent1\buyer_ux_review.md`
3. Bandingkan temuan titik friksi dengan kebutuhan pada `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`.
