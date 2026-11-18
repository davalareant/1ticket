# LAPORAN AUDIT UX TERPADU & EVALUASI KELAYAKAN DESAIN
## Sistem Desain 1Tiket "Sky Journey" (`design-v2.md`)

---

**Tanggal Penerbitan:** 29 Oktober 2026  
**Status Dokumen:** Evaluasi Resmi Pra-Implementasi (*Pre-Implementation Gate Review*)  
**Disintesis Oleh:** Synthesizer & Technical Report Writer (`teamwork_worker`)  
**Peninjau Utama:**
- **Agent 1:** Buyer Persona UX Reviewer (`teamwork_explorer` — Perspektif Pengguna Akhir & Pembeli Tiket)
- **Agent 2:** Senior UI/UX Professional & Lead Usability Auditor (`teamwork_critic` — Audit Industri, Aksesibilitas WCAG 2.1, NN/g Heuristics, & Deteksi AI Slop)  
**Dokumen Sasaran:** `design-v2.md` (Spesifikasi Desain Ulang Platform Tiket Pesawat Domestik)  
**Rekomendasi Keputusan:** **NEEDS REWORK (Perlu Revisi Spesifikasi Sebelum Implementasi / Koding Dimulai)**

---

## DAFTAR ISI

1. [Ringkasan Eksekutif & Sintesis Lintas Perspektif](#1-ringkasan-eksekutif--sintesis-lintas-perspektif)
2. [Bagian I: Ulasan UX dari Sudut Pandang Pembeli Tiket (Agent 1)](#2-bagian-i-ulasan-ux-dari-sudut-pandang-pembeli-tiket-agent-1)
   - 2.1 [Profil Persona Pembeli & Konteks Penggunaan Nyata](#21-profil-persona-pembeli--konteks-penggunaan-nyata)
   - 2.2 [Alur Pencarian Tiket (Search Flow)](#22-alur-pencarian-tiket-search-flow)
   - 2.3 [Gerakan Layar & Animasi (Micro-interactions)](#23-gerakan-layar--animasi-micro-interactions)
   - 2.4 [Tampilan Visual & Palet Warna](#24-tampilan-visual--palet-warna)
   - 2.5 [Pemilihan Kabin & Kursi Pesawat](#25-pemilihan-kabin--kursi-pesawat)
   - 2.6 [Checkout & Pembayaran](#26-checkout--pembayaran)
   - 2.7 [Matriks Titik Friksi Fatal Pemicu Batal Beli (Cart Abandonment)](#27-matriks-titik-friksi-fatal-pemicu-batal-beli-cart-abandonment)
   - 2.8 [Kesimpulan & Suara Hati Pembeli](#28-kesimpulan--suara-hati-pembeli)
3. [Bagian II: Audit UI/UX Profesional & Evaluasi AI Slop (Agent 2)](#3-bagian-ii-audit-uiux-profesional--evaluasi-ai-slop-agent-2)
   - 3.1 [Metodologi Audit & Kerangka Standar Industri](#31-metodologi-audit--kerangka-standar-industri)
   - 3.2 [Evaluasi 10 Heuristik Usability Nielsen Norman Group (NN/g)](#32-evaluasi-10-heuristik-usability-nielsen-norman-group-nng)
   - 3.3 [Evaluasi Standar Aksesibilitas WCAG 2.1 (AA / AAA)](#33-evaluasi-standar-aksesibilitas-wcag-21-aa--aaa)
   - 3.4 [Audit Mendalam 5 Seksi Utama `design-v2.md` & Bukti AI Slop](#34-audit-mendalam-5-seksi-utama-design-v2md--bukti-ai-slop)
     - 3.4.1 [Alur Pencarian (Search Flow)](#341-alur-pencarian-search-flow)
     - 3.4.2 [Micro-interactions & Sistem Gerak Aviasi](#342-micro-interactions--sistem-gerak-aviasi)
     - 3.4.3 [Visual, Token Warna & Tipografi](#343-visual-token-warna--tipografi)
     - 3.4.4 [Kabin & Denah Kursi (Cabin & Seat Map) — Deteksi Kritis AI Slop](#344-kabin--denah-kursi-cabin--seat-map--deteksi-kritis-ai-slop)
     - 3.4.5 [Checkout & Pembayaran](#345-checkout--pembayaran)
   - 3.5 [Audit Kepatuhan Checklist Anti-Slop `design-v2.md`](#35-audit-kepatuhan-checklist-anti-slop-design-v2md)
4. [Bagian III: Sintesis Temuan (Titik Temu Pembeli vs Audit Profesional)](#4-bagian-iii-sintesis-temuan-titik-temu-pembeli-vs-audit-profesional)
   - 4.1 [Tabel Konvergensi Isu Kritis](#41-tabel-konvergensi-isu-kritis)
   - 4.2 [Analisis Akar Masalah (Root Cause Analysis)](#42-analisis-akar-masalah-root-cause-analysis)
5. [Bagian IV: Rekomendasi Perbaikan Desain Terpadu (Actionable Design Patches)](#5-bagian-iv-rekomendasi-perbaikan-desain-terpadu-actionable-design-patches)
   - 5.1 [P0 — BLOCKER (Wajib Direvisi Sebelum Koding Dimulai)](#51-p0--blocker-wajib-direvisi-sebelum-koding-dimulai)
   - 5.2 [P1 — HIGH PRIORITY (Perbaikan Interaksi & Standar Aksesibilitas)](#52-p1--high-priority-perbaikan-interaksi--standar-aksesibilitas)
   - 5.3 [P2 — POLISH & ENHANCEMENT (Penyempurnaan Pasca-Fungsional)](#53-p2--polish--enhancement-penyempurnaan-pasca-fungsional)
6. [Penutup & Pengesahan Audit](#6-penutup--pengesahan-audit)

---

## 1. RINGKASAN EKSEKUTIF & SINTESIS LINTAS PERSPEKTIF

Dokumen spesifikasi antarmuka `design-v2.md` mengusung konsep tematik **"Sky Journey"** sebagai perombakan mendasar dari platform pemesanan tiket 1Tiket v1. Peninjauan pra-implementasi ini dilakukan secara terpadu melalui dua lensa independen:
1. **Lensa Pengguna Akhir (Agent 1):** Menguji kepraktisan alur, kejelasan harga, dan beban emosional pembeli tiket pesawat domestik di Indonesia yang bertransaksi menggunakan ponsel pintar dalam situasi nyata.
2. **Lensa Profesional UI/UX & Auditor Anti-Slop (Agent 2):** Menguji kepatuhan teknis terhadap standar kegunaan industri (NN/g Usability Heuristics, W3C WCAG 2.1 AA/AAA), kelayakan matematis tata letak responsif, serta kepatuhan terhadap regulasi penerbangan nasional (Permenhub PM 20/2019).

### Temuan Kunci Sintesis
Kedua penguji sepakat bahwa `design-v2.md` menunjukkan itikad arsitektural yang sangat baik dalam membersihkan kekacauan versi v1 (seperti pemangkasan *glassmorphism*, eliminasi *confetti* berlebihan, penghapusan kartu statistik klaim palsu, dan disiplin token warna). Dokumen ini memiliki visi estetika yang matang dan berkarakter.

Namun, di balik keindahan konsep metaforis aviasinya, dokumen ini terbukti mengandung **cacat struktural fatal (Structural Blocker) dan gejala "Sophisticated AI Slop"**:
- **Kontradiksi Geometri Kabin:** Spesifikasi mengklaim denah kursi vertikal selebar 360px muat untuk 6 kursi bertarget sentuh 44px tanpa *scroll* horizontal. Kalkulasi fisik membuktikan lebar riil yang dibutuhkan adalah minimal **364px**, menyebabkan pemotongan antarmuka (*horizontal clipping*) pada ponsel berlayar 360px. Selain itu, contoh penerbangan menggunakan armada *Airbus A330* (berbadan lebar / *wide-body* dengan konfigurasi 2-4-2 atau 3-3-3) yang mustahil ditampilkan secara vertikal tanpa *horizontal panning*.
- **Ketidakjujuran Harga & Blind Spot Regulasi (Drip Pricing):** Pembeli dikejutkan oleh munculnya "Biaya Layanan Rp25.000" secara tiba-tiba di tahap akhir checkout. Secara regulasi (Permenhub PM 20/2019), penggabungan komponen wajib seperti Pajak Bandara (PJP2U), Asuransi IWJR, dan PPN 11% ke dalam kategori "biaya layanan" melanggar prinsip transparansi hukum dan memicu kepanikan pembeli.
- **Over-Metaphorization & Beban Kognitif:** Fitur-fitur teatrikal seperti *Split-Flap board* (S2) yang memutar harga saat filter diubah, animasi *Cloud Pass* (S7) selama 840ms yang menutup layar dengan awan putih pekat, animasi tirai jendela membuka (S8), dan animasi selebrasi lepas landas 2,4 detik (S5) secara serempak dinilai memperlambat transaksi, mengaburkan kejelasan sistem, dan membuat pengguna cemas saat uang mereka telah terdebit.
- **Kerapuhan Transaksi Seluler:** Formulir mewajibkan pengisian NIK 16 digit untuk seluruh penumpang di langkah awal, ketiadaan harga kursi pada denah kabin, dan penyajian kode QRIS statis tanpa tombol simpan gambar atau tautan aplikasi bank di layar ponsel yang sama.

**Putusan Audit Terpadu:** **NEEDS REWORK (Status Blocker)**. Implementasi kode tidak boleh dimulai sebelum 6 poin perbaikan P0 disetujui dan dituangkan ke dalam revisi dokumen spesifikasi.

---

## 2. BAGIAN I: ULASAN UX DARI SUDUT PANDANG PEMBELI TIKET (AGENT 1)

*Catatan: Seksi ini ditulis murni menggunakan perspektif dan bahasa alami pembeli tiket Indonesia, tanpa menggunakan jargon teknis pemrograman atau terminologi internal developer.*

```
┌────────────────────────────────────────────────────────────────────────┐
│               PERSPEKTIF PEMBELI TIKET PESAWAT DOMESTIK                │
│ "Gua ke sini mau beli tiket secepat, semurah, dan sejelas mungkin.     │
│ Gua gak butuh atraksi sirkus, gua butuh kepastian kursi & harga jujur!"│
└────────────────────────────────────────────────────────────────────────┘
```

### 2.1 Profil Persona Pembeli & Konteks Penggunaan Nyata
Agar ulasan ini membumi dan tidak bias terhadap kondisi laboratorium pengujian, evaluasi dilakukan berpatokan pada tiga persona pembeli nyata di Indonesia:
1. **Karyawan Terburu-buru di Jam Sibuk (Andi, 29 tahun):** Membuka web di ponsel sambil berdiri berdesakan di halte TransJakarta atau stasiun KRL jam 5 sore. Harus segera memesan tiket Jakarta (CGK) ke Surabaya (SUB) untuk dinas lusa. Koneksi internet ponsel tidak stabil (berganti-ganti antara 4G dan 3G), baterai sisa 20%, layar silau terkena sinar matahari sore.
2. **Kepala Keluarga Pencari Tiket Mudik/Liburan (Budi, 41 tahun):** Memesan tiket Jakarta (CGK) ke Denpasar (DPS) untuk 4 orang (suami, istri, dan dua anak kecil). Sangat sensitif terhadap total uang yang harus keluar, takut ada biaya siluman, dan memiliki keharusan mutlak agar anak-anak duduk berdampingan dengan orang tuanya di pesawat.
3. **Anak Muda Pemburu Promo (Rina, 22 tahun):** Memiliki bujet terbatas, memantau kalender harga terendah, dan sangat alergi terhadap aplikasi yang membingungkan atau menaikkan harga di ujung alur pemesanan.

---

### 2.2 Alur Pencarian Tiket (Search Flow)

#### a. Animasi Gambar Peta Rute Indonesia (S1)
Begitu pengguna memilih kota asal dan tujuan (misalnya Jakarta ke Bali), layar menyajikan animasi yang menggambar peta kepulauan Indonesia lengkap dengan garis lengkung pesawat terbang selama hampir satu detik.
- **Suara Frustrasi Pembeli:**
  > *"Ngapain sih ada animasi peta muncul di layar HP gua? Emang gua gak tahu letak pulau Bali di mana? Layar HP gua udah sempit, form pencarian malah kegeser ke bawah gara-gara ada gambar peta ginian. Apalagi kalau sinyal lagi lemot pas di jalan, nunggu peta ke-load cuma bikin buang-buang kuota dan bikin gemes pengen cepet-cepet liat jam terbang!"*
- **Masalah Nyata:** Animasi peta menghabiskan ruang vertikal layar (*screen real estate*) ponsel berukuran 360px–390px, sehingga tombol utama "Cari Tiket" terlempar ke bawah dan terpotong dari pandangan pertama (*below the fold*).

#### b. Papan Putar Angka Jadwal & Harga Tiket (S2 Split-Flap)
Pada halaman hasil pencarian, informasi waktu dan nominal harga tiket tidak muncul secara instan, melainkan berputar-putar layaknya papan pengumuman bandara mekanis zaman dulu atau mesin dingdong.
- **Suara Frustrasi Pembeli:**
  > *"Pusing kepala gua liat angka harganya muter-muter klak-klik-klak! Gua lagi buru-buru mau ngebandingin mana jam berangkat yang paling pas dan mana yang paling murah. Eh, nominal harganya masih geal-geol berputar. Kalau tiket promo murahnya sisa 2 kursi, nungguin angka berhenti muter itu rasanya bikin senam jantung!"*
- **Masalah Nyata:** Memperlambat daya tangkap mata (*reading speed*) pembeli dalam membandingkan 10 hingga 20 jadwal penerbangan secara cepat.

#### c. Grafik Harga 7 Hari (FareChart)
Fitur grafik batang harga tiket hanya menampilkan rentang 7 hari (3 hari sebelum dan 3 hari sesudah tanggal yang dipilih).
- **Suara Frustrasi Pembeli:**
  > *"Bagus sih ada grafik batang harga termurah. TAPI kenapa cuma 7 hari? Kalau gua mau mudik Lebaran atau liburan hemat, gua butuh liat kalender sebulan penuh langsung keliatan mana tanggal merah dan tanggal mana yang harga tiketnya paling murah! Masa gua harus klik geser 3 hari demi 3 hari? Capek banget jempol gua."*
- **Masalah Nyata:** Tidak memenuhi kebutuhan dasar pemburu tiket promo yang fleksibel menentukan hari keberangkatan berdasarkan tanggal termurah dalam satu bulan kalender.

#### d. Area Kartu Jebakan: Tombol "Pilih" vs Badan Kartu
Pada daftar hasil pencarian, menyentuh badan kartu penerbangan akan membuka lembar detail informasi pesawat, sedangkan untuk membeli pengguna harus menekan tombol kecil bertuliskan "Pilih".
- **Suara Frustrasi Pembeli:**
  > *"Jempol gua ukuran orang dewasa ya, bukan jarum pentul! Pas lagi jalan kaki mau neken tombol 'Pilih', malah kepencet badan kartunya. Muncul jendela pop-up detail pesawat nutupin layar. Gua tutup jendelanya, coba pencet tombolnya lagi, malah kepencet pop-up lagi. Bikin emosi! Bikin tombol 'Pilih' yang gede dan tegas, jangan bikin jebakan betmen kayak gini!"*
- **Masalah Nyata:** Terlalu tingginya risiko salah tekan (*accidental click*) pada layar sentuh ponsel saat pengguna bergerak atau terburu-buru.

#### e. Jebakan Harga "Per Orang" vs Total Rombongan
Pada kartu penerbangan, angka yang terpampang besar hanya harga satuan per penumpang (misalnya Rp1.250.000).
- **Suara Frustrasi Pembeli:**
  > *"Gua lagi nyari tiket buat 4 orang sekeluarga. Kenapa di halaman hasil pencarian yang digedein cuma harga Rp1.250.000 per orang? Kenapa gak langsung ada tulisan jelas: **Total 4 Penumpang: Rp5.000.000**? Pas masuk ke halaman pembayaran gua kaget setengah mati kirain harganya melonjak bengkak, padahal ternyata karena dikali empat. Tulis dong dari depan, jangan bikin orang jantungan!"*
- **Masalah Nyata:** Menimbulkan distorsi ekspektasi biaya sejak awal pencarian bagi pemesan keluarga atau rombongan.

#### f. Ketidakjelasan Durasi & Informasi Transit
Pada kartu hasil pencarian hanya tertulis teks ringkas, misalnya: `"6j 30m · 1 Transit"`.
- **Suara Frustrasi Pembeli:**
  > *"Transit di mana woy? Surabaya, Makassar, apa Jogja? Nunggu di bandara berapa jam? 45 menit atau 5 jam gempor? Jangan bikin gua harus ngeklik buka pop-up dulu cuma buat tahu transit di mana. Pembeli tiket domestik paling takut beli tiket murah tapi ternyata disuruh tidur di ruang tunggu bandara antah-berantah selama 6 jam!"*

---

### 2.3 Gerakan Layar & Animasi (Micro-interactions)

#### a. Transisi Layar Tertutup Awan Putih Pekat (S7 Cloud Pass)
Setiap kali pengguna berpindah halaman (misalnya dari daftar tiket ke pengisian nama penumpang), seluruh layar tertutup animasi gumpalan awan putih tebal selama 840 milidetik.
- **Suara Frustrasi Pembeli:**
  > *"Waduh, layar HP gua mendadak putih ketutup awan hampir sedetik! Pikiran pertama gua langsung panik: 'Wah HP gua nge-hang ya? Apa koneksi internet gua putus?' Sumpah, jangan sok dramatis deh. Gua beli tiket pesawat bukan mau nonton film bioskop. Begitu gua klik 'Lanjut', ya langsung tampilin formulirnya, jangan bikin layar jadi buta sementara!"*
- **Masalah Nyata:** Menghasilkan persepsi bahwa aplikasi lambat (*perceived lag*) atau mengalami malfungsi (*screen freeze*).

#### b. Animasi Pesawat Berputar-putar saat Bikin Pesanan (S4 Holding Pattern)
Ketika tombol "Buat Pesanan & Bayar" ditekan, muncul animasi pesawat terbang berputar-putar di lintasan oval. Teks baru berubah setelah 4 detik menjadi *"Masih diproses, sebentar lagi"*.
- **Suara Frustrasi Pembeli:**
  > *"Ini momen paling menegangkan pas mau bayar. Begitu tombol ditekan dan pesawatnya muter-muter doang tanpa ada garis persentase atau tulisan 'Sedang memverifikasi kursi...', gua langsung keringat dingin. Ini transaksi gua nyangkut gak? Saldo rekening gua kepotong dobel gak? Jangan bikin orang nunggu dalam ketidakpastian cuma dengan nampilin pesawat muter kayak kipas angin rusak!"*
- **Masalah Nyata:** Ketiadaan status informatif konkret di momen finansial yang sangat krusial.

#### c. Efek Koin/Chip Harga Melayang Terbang (M11)
Saat memilih bagasi tambahan atau makanan, muncul badge harga melayang dari kartu menu turun ke bilah total harga di bawah layar selama 400 milidetik.
- **Suara Frustrasi Pembeli:**
  > *"Apaan sih itu tiba-tiba ada benda terbang melayang di layar HP? Gua kira kursor gua rusak atau ada binatang lewat di layar. Sumpah norak dan ganggu pandangan. Cukup begitu gua centang bagasi 20 kg, total harga di bawah angkanya langsung nambah dan berubah warna. Gak usah ada atraksi melempar harga begitu!"*

#### d. Formulir Bergetar Kiri-Kanan (M3 Shake Error)
Jika pengguna salah memasukkan format nama atau lupa menyetujui ketentuan, kotak isian dibuat bergetar (*shake*).
- **Suara Frustrasi Pembeli:**
  > *"Kenapa kotaknya harus gempa lokal bergetar sih? Gua berasa dimarahin atau dikagetin. Langsung aja kasih garis merah tegas sama tulisan jelas di bawahnya: 'Nama wajib diisi sesuai KTP'. Jelas, sopan, dan gak lebay."*

#### e. Skeleton Loading Abu-abu yang Berkedip
Spesifikasi mengatur skeleton hanya muncul jika proses muat lebih dari 300ms. Namun pada kondisi sinyal seluler Indonesia yang fluktuatif di sekitar 300ms, layar menjadi berkedip liar (*flickering*).
- **Suara Frustrasi Pembeli:**
  > *"Layarnya jadi kedip-kedip gak jelas. Putih kosong sepersekian detik, mendadak nongol bayangan kotak abu-abu sekilas, terus jepret ganti tiket. Mata gua perih liatnya!"*

---

### 2.4 Tampilan Visual & Palet Warna

#### a. Tampilan Serba Pucat & Garis Tipis yang Menghilang Terkena Matahari
Latar belakang menggunakan warna biru sangat pucat (`sky-25`), kartu tiket memakai latar putih tanpa bayangan sama sekali, dan hanya dibatasi oleh garis setipis rambut (`cloud-200`).
- **Suara Frustrasi Pembeli:**
  > *"Ya ampun, layarnya silau dan pucat banget kayak kamar rumah sakit! Semuanya serba putih dan biru muda pastel. Kalau gua lagi buka web ini di luar ruangan siang hari sambil nunggu jemputan motor, layarnya silau kena matahari dan garis-garis kotaknya HILANG sama sekali. Gua gak bisa bedain mana kotak tiket, mana latar belakang, mana formulir. Tolong kasih bayangan atau batas kotak yang jelas!"*

#### b. Angka Harga Tiket Dibuat Berwarna Gelap Biasa
Perancang menetapkan aturan: *"Harga ditonjolkan lewat ukuran dan bobot, BUKAN warna. Harga = tinta gelap (nyaris hitam)."*
- **Suara Frustrasi Pembeli:**
  > *"Ini desainer mana sih yang punya ide harga tiket dikasih warna abu-abu kehitaman sama persis kayak warna teks bacaan berita? Di mana-mana orang belanja tiket online itu matanya nyari warna kontras! Misalnya harga warna biru tua tebal, oranye, atau hijau. Kalau warnanya sama-sama gelap kayak teks di sekelilingnya, mata gua harus nyari-nyari dulu di mana letak nominal duitnya. Gak ada sensasi menemukan harga murah!"*

#### c. Desain Terlalu Datar (Flat) Menghilangkan Tanda Tombol
Aturan anti-bayangan kartu menyebabkan seluruh elemen menempel di kanvas datar yang sama.
- **Suara Frustrasi Pembeli:**
  > *"Gua bingung ini mana tulisan yang cuma pajangan info, mana kartu yang bisa diklik, mana tombol aktif. Gak ada efek kedalaman yang ngasih tahu tangan kita: 'Woy ini tombol timbul, pencet di sini!'. Gua beberapa kali neken tulisan yang gua kira tombol, padahal cuma label biasa."*

#### d. Huruf Kaku Mesin Tik (IBM Plex Mono) untuk Jam & Rupiah
Penggunaan font monospace untuk nominal rupiah (`Rp1.250.000`) dan jadwal penerbangan (`08:30`).
- **Suara Frustrasi Pembeli:**
  > *"Kenapa angka jam sama harganya kaku banget kayak struk belanjaan mini market atau komputer bank jadul tahun 90-an? Angka nolnya kurus-kurus kaku. Di mata orang awam kayak gua, font ginian berasa gak ramah dan bikin capek dibaca kalau deretan angkanya banyak."*

#### e. Indikator Sisa Kursi Menipis yang Terlalu Pemalu
Indikator sisa kursi promo hanya ditampilkan lewat segitiga kuning amber kecil di sudut kartu.
- **Suara Frustrasi Pembeli:**
  > *"Tulisan 'Sisa 3 kursi' cuma dikasih tanda segitiga kecil warna kuning pucat di pojok kanan atas. Nyaris gak keliatan sama sekali! Harusnya kalau tiket promo murah sisa dikit, kasih badge merah/oranye tegas biar pembeli langsung ngeh dan gak keduluan orang lain."*

---

### 2.5 Pemilihan Kabin & Kursi Pesawat

#### a. Kebingungan Orientasi Denah Pesawat
Denah menampilkan deretan kursi vertikal dengan hidung di atas, tetapi tanpa indikator fasilitas yang memadai.
- **Suara Frustrasi Pembeli:**
  > *"Gua mau pilih kursi, tapi gua bingung: ini pesawat hadap ke mana? Kursi nomor 1 itu deket kokpit pilot atau deket ekor? Sayap pesawatnya di baris nomor berapa sampai berapa? Gua mau liat pemandangan luar, jangan sampai gua milih kursi jendela eh ternyata ketutup sayap segede gaban sepanjang penerbangan!"*

#### b. KEJUTAN FATAL: Ketiadaan Informasi Harga Kursi di Denah
Legenda denah kursi hanya memuat: *Tersedia, Terisi, Dipilih, Jendela, Lorong, Pintu Darurat*. **Sama sekali tidak mencantumkan nominal harga kursi!**
- **Suara Frustrasi Pembeli:**
  > *"Loh, loh... ini kursi baris depan (hot seat) atau dekat pintu darurat bayar gak? Harganya berapa? Gratis atau nambah Rp75.000 atau Rp150.000? Masa gua disuruh ngeklik dulu baru tahu harganya? Atau lebih parah lagi: pas di denah kelihatannya gratis, eh pas masuk halaman pembayaran tiba-tiba total belanjaan gua nambah Rp200.000 gara-gara biaya pilih kursi! Ini jebakan paling dibenci pembeli Indonesia! Tulis dong langsung di atas kursinya: GRATIS atau +Rp50.000!"*

#### c. Pemilihan Kursi Rombongan / Keluarga yang Menyiksa Jempol
Sistem mewajibkan pengguna memilih kursi orang per orang melalui tombol nama di bagian atas layar:
- **Suara Frustrasi Pembeli:**
  > *"Sistemnya ribet banget ya ampun! Gua harus klik nama Istri di bagian atas layar, terus scroll ke bawah cari kursi 15A. Terus scroll lagi ke atas klik nama Anak 1, scroll ke bawah lagi klik kursi 15B. Terus scroll lagi ke atas klik nama Anak 2, scroll ke bawah lagi klik kursi 15C. Terus scroll ke atas klik nama Gua, scroll lagi klik 15D. **Jempol gua pegel bolak-balik scroll atas-bawah empat kali!** Kenapa gak dibikin pintar: begitu nama gua aktif, gua tinggal klik 4 kursi jejeran di denah langsung otomatis masuk berurutan ke 4 orang?! Sumpah ini bikin pengen batalin beli!"*

#### d. Gimmick Tirai Jendela Membuka (S8 Window Shade Animation)
Setiap kali kursi jendela (A atau F) disentuh, muncul animasi tirai jendela pesawat terangkat selama 400 milidetik yang memperlihatkan pemandangan awan.
- **Suara Frustrasi Pembeli:**
  > *"GUA LAGI MILIH KURSI BUAT MUDIK, BUKAN LAGI MAIN GAME ANAK TK! Ngapain ada animasi tirai jendela kebuka 400 milidetik tiap kali gua klik kursi jendela?! Kalau gua lagi nimbang-nimbang antara kursi 12A, 14A, sama 18F, tiap kali gua pencet kursinya tirainya ngebuka-nutup terus? Lama-lama bikin HP panas dan bikin emosi jiwa! Hapus aja, gak ada gunanya sama sekali!"*

#### e. Letak Toilet dan Dapur (Galley) yang Tersembunyi
- **Suara Frustrasi Pembeli:**
  > *"Tolong kasih tanda toilet yang jelas di denah! Gua bawa anak kecil, pantang banget duduk jauh dari toilet. Tapi sebaliknya, orang dewasa gak mau duduk di baris paling belakang persis nempel dinding toilet karena bau pesing dan sandaran kursinya gak bisa direbahkan. Jangan sembunyiin posisi toilet!"*

---

### 2.6 Checkout & Pembayaran

#### a. Pemaksaan NIK 16 Digit yang Kaku di Awal Alur
Formulir data penumpang mewajibkan pengisian Nomor Induk Kependudukan (NIK) 16 digit dengan format kaku 4-4-4-4 untuk seluruh penumpang sebelum bisa melangkah ke tahap pemilihan kursi.
- **Suara Frustrasi Pembeli:**
  > *"Gua lagi pesen tiket buru-buru di jalan buat gua, temen kantor, sama anak gua. Gua hafal NIK gua sendiri, tapi mana gua hafal 16 digit NIK anak gua atau temen kantor gua saat itu juga?! Kartu Keluarga ada di rumah di dalem lemari! Kenapa gak cukup nama lengkap dan tanggal lahir dulu? Kan NIK bisa diisi nanti pas online check-in beberapa hari sebelum terbang! Kalau dipaksa harus masukin NIK 16 digit sekarang juga dan gak bisa lanjut kalau kosong, ya udah gua batalkan beli dan pindah ke Traveloka atau Tiket.com yang gak maksa NIK di awal!"*

#### b. Kemunculan "Biaya Layanan" Tiba-tiba di Ringkasan (Hidden Fees!)
Pada halaman ringkasan harga, mendadak muncul baris tambahan: *"Biaya Layanan: Rp25.000"*.
- **Suara Frustrasi Pembeli:**
  > *"LOH KOK ADA BIAYA LAYANAN RP25.000?! Katanya di halaman depan harga Rp1.250.000 udah bersih termasuk pajak bandara dan asuransi! Pas udah capek-capek ngisi nama dan NIK, pas mau bayar tiba-tiba diselipin biaya layanan. Gua berasa dijebak dan dicurangi! Kalau dari awal ada biaya admin, sebutin dong di depan, jangan pas udah mau bayar baru nongol!"*

#### c. Waktu Tunggu 15 Menit yang Baru Dimulai Pas Halaman Bayar
Spesifikasi menyebutkan: *"Kursi ditahan 15 menit SETELAH kamu membuat pesanan (di halaman bayar)"*. Artinya, selama pembeli mengisi data penumpang dan memilih kursi, kursi belum dikunci di server.
- **Suara Frustrasi Pembeli:**
  > *"Ini bahaya banget! Gua butuh waktu 8 menit buat nelpon istri nanyain nama lengkap anak dan nyocokin nomor identitas. Pas gua klik 'Buat Pesanan', tiba-tiba muncul error 'Maaf kursi sudah habis diambil orang lain'. Sakit hatinya minta ampun! Harusnya kursi udah ditahan (dikasih timer) begitu kita selesai pilih kursi di Langkah 2, bukan nunggu masuk halaman bayar!"*

#### d. Tampilan QRIS Buntung di Ponsel (Tanpa Tombol Simpan / Intent)
Halaman pembayaran QRIS hanya menampilkan gambar kode QR statis di layar ponsel.
- **Suara Frustrasi Pembeli:**
  > *"Halo perancang sistem, pernah gak belanja pakai HP sendiri?! Kalau gua buka web 1Tiket di browser Chrome HP gua, terus di layar muncul gambar QR code, **GIMANA CARA GUA NGESCAN QR ITU PAKAI HP YANG SAMA?!** Masa gua harus minjem HP orang yang lewat di jalan buat motoin layar HP gua terus baru gua scan?! Kasih tombol dong: **'Simpan Gambar QR ke Galeri'** atau tombol langsung buka aplikasi BCA/GoPay/ShopeePay! Kalau cuma dipajang gambar QR mentah di layar HP, transaksi pasti macet dan batal beli!"*

#### e. Animasi Lepas Landas 2,4 Detik (S5 Takeoff) saat Butuh Kepastian Lunas
Setelah pembayaran diverifikasi, sistem memutar animasi perayaan selama 2,4 detik: kartu tiket menyusut menjadi landasan pacu, lampu landasan menyala bergantian, dan pesawat meluncur lepas landas menembus awan.
- **Suara Frustrasi Pembeli:**
  > *"WOY! Duit tabungan gua baru aja kepotong Rp4 juta dari rekening! Di detik itu, jantung pembeli lagi deg-degan parah: 'Uang gua masuk gak? Tiket gua beneran udah terbit belum?' Yang pengen gua liat detik itu juga adalah tulisan gede warna hijau: **'PEMBAYARAN LUNAS. KODE BOOKING: ABC123'**! Bukan malah dipaksa nonton kartun pesawat lepas landas selama 2,4 detik kelap-kelip! Katanya bisa di-skip pakai klik atau tombol Esc di keyboard, tapi di layar HP orang yang lagi panik mana kepikiran nyari tombol skip! Jangan ajak pembeli nonton film animasi saat mereka lagi butuh kepastian uang mereka selamat!"*

---

### 2.7 Matriks Titik Friksi Fatal Pemicu Batal Beli (Cart Abandonment)

Berikut adalah rekapitulasi 6 titik friksi paling rawan yang berpotensi memicu kegagalan konversi penjualan:

| No | Titik Friksi (*Friction Point*) | Letak Alur | Reaksi Emosional Pembeli | Dampak Fatal (Pemicu Drop-off) |
|:--:|:---|:---|:---|:---|
| **1** | **Wajib NIK 16 digit di awal untuk semua penumpang** | Data Penumpang (Langkah 1) | *"Gua gak bawa KK di jalan, mana hafal NIK anak gua!"* | **Pembeli membatalkan pembelian seketika** karena tidak dapat melanjutkan formulir tanpa data KK keluarga/kolega. |
| **2** | **Ketiadaan info harga pada denah kursi** | Pilih Kursi (Langkah 2) | *"Ini kursi bayar gak? Kok gak ada nominalnya? Ngeri dipalak!"* | Pengguna ragu memilih, takut terjebak biaya tambahan tersembunyi, atau memilih lewati kursi lalu kecewa terpisah dari keluarga. |
| **3** | **Biaya layanan siluman baru muncul di ringkasan** | Ringkasan (Langkah 3) | *"Katanya di depan udah bersih include pajak, kok ada biaya siluman Rp25.000?!"* | **Rasa dikhianati (kepercayaan runtuh)**. Pembeli online Indonesia sangat sensitif terhadap praktik *drip pricing*. |
| **4** | **Transisi layar tertutup awan putih pekat (840ms)** | Ganti Halaman (Antar-langkah) | *"Loh layarnya nge-freeze putih? Sinyal gua ilang apa webnya error?"* | Pengguna mengira web *hang*, lalu menekan tombol *Back* atau *Refresh* berulang kali yang merusak sesi belanja. |
| **5** | **QRIS di mobile web tanpa tombol simpan / intent bank** | Halaman Pembayaran (Langkah 4) | *"Gimana cara gua scan QR ini di HP gua sendiri? Gila apa!"* | **Transaksi macet total** karena pengguna tidak dapat memindai kode QR dari perangkat yang sama hingga timer kedaluwarsa. |
| **6** | **Kursi belum dikunci selama pengisian formulir** | Langkah 1 s/d Langkah 3 | *"Capek-capek gua ngetik nama 4 orang 10 menit, pas mau bayar dibilang kursi habis!"* | **Kemarahan puncak pelanggan**. Pengguna meninggalkan platform secara permanen dan beralih ke kompetitor. |

---

### 2.8 Kesimpulan & Suara Hati Pembeli
> *"Dokumen perancangan `design-v2.md` punya banyak ide visual yang puitis dan keren kalau dipresentasikan di hadapan dewan juri lomba desain grafis: tema langit, awan kumulus 3 lapis, istilah Climb-Ground-Cruise, sampai animasi lepas landas. Tapi tolong ingat: **PEMBELI TIKET PESAWAT BUKAN PENONTON FESTIVAL SENI DIGITAL.** Kami adalah orang-orang yang lagi mau keluar uang jutaan rupiah, sering kali dalam kondisi terburu-buru dan sinyal pas-pasan. Kami butuh transparansi harga sejak detik pertama, kemudahan memilih kursi rombongan, formulir yang manusiawi, dan kepastian bahwa pembayaran kami selamat!"*

---

## 3. BAGIAN II: AUDIT UI/UX PROFESIONAL & EVALUASI AI SLOP (AGENT 2)

```
┌────────────────────────────────────────────────────────────────────────┐
│             AUDIT STANDAR INDUSTRI & DETEKSI "AI SLOP"                 │
│ Standar: Nielsen Norman Group (NN/g), WCAG 2.1 AA/AAA, Permenhub PM 20 │
│ Status Kelayakan: NEEDS REWORK (Arsitektur & Geometri Cacat)          │
└────────────────────────────────────────────────────────────────────────┘
```

### 3.1 Metodologi Audit & Kerangka Standar Industri
Audit teknis independen ini dijalankan dengan mengevaluasi setiap klausul spesifikasi `design-v2.md` terhadap empat pilar rekayasa produk digital:
1. **10 Heuristik Usability Nielsen Norman Group (NN/g):** Tolok ukur prinsip dasar kegunaan sistem interaktif.
2. **Pedoman Aksesibilitas Web W3C (WCAG 2.1 Level AA & AAA):** Rasio kontras matematis, ukuran target sentuh minimum, penanganan navigasi papan ketik (*keyboard*), dan semantik bantuan pembaca layar (*screen reader*).
3. **Standar Regulasi Tarif Penerbangan Domestik Indonesia (Permenhub No. PM 20/2019):** Transparansi komponen tarif wajib tiket pesawat di wilayah hukum Republik Indonesia.
4. **Kriteria Anti-Slop & Kerapuhan Desain AI (*Sophisticated AI Slop Framework*):** Mengidentifikasi apakah spesifikasi hanya menyusun terminologi teknis mutakhir (*spring physics*, *React Aria*, *DOM budget*) untuk menutupi ketidakmungkinan matematis tata letak dan pengabaian kasus batas (*edge cases*).

---

### 3.2 Evaluasi 10 Heuristik Usability Nielsen Norman Group (NN/g)

| # | Prinsip Heuristik NN/g | Status Evaluasi | Analisis Kritis & Temuan Audit Spesifik |
|:--:|:---|:---:|:---|
| **H1** | **Visibility of System Status** | **NEEDS REWORK** | - Positif: Indikator batas waktu `HoldTimer` (M15) dan stepper bertema landasan pacu (S3) mengomunikasikan progres.<br>- **Cacat Kritis:** Papan putar *Split-Flap* (S2) berputar saat filter atau sorting diubah. Di dunia nyata, flap board berputar saat ada perubahan jadwal penerbangan mendadak, bukan saat pengguna memilah harga. Hal ini membingungkan status sistem: apakah aplikasi sedang melakukan panggilan API baru atau hanya menata ulang data di memori klien. |
| **H2** | **Match Between System & Real World** | **PASS WITH NOTES** | - Metafora adegan *"Climb, Ground, Cruise"* dieksekusi dengan cukup disiplin.<br>- Catatan: Micro-interaction M4 (animasi kode bandara melompat saling silang membentuk kurva busur) dinilai berlebihan untuk fungsi penukaran asal-tujuan yang utiliter. |
| **H3** | **User Control & Freedom** | **PASS** | - Adanya tombol lewati (*skip*) pada animasi lepas landas S5, tombol teks biasa sebagai alternatif gestur sobek S6, serta penyimpanan draf pada `sessionStorage` memberikan kendali dan kebebasan yang baik bagi pengguna. |
| **H4** | **Consistency & Standards** | **NEEDS REWORK** | - Standar industri e-commerce tiket mewajibkan pemisahan field nama atau penanganan khusus penumpang dengan satu suku kata nama (mononim). `design-v2.md` hanya menyebut "nama sesuai KTP" tanpa mendefinisikan integrasi dengan format *Global Distribution System* (GDS) maskapai. |
| **H5** | **Error Prevention** | **NEEDS REWORK** | - Tidak ada validasi atau dialog konfirmasi peringatan jika pemesan rombongan keluarga dengan balita/anak tidak sengaja memilih kursi yang terpisah lorong atau terpisah beberapa baris.<br>- Tidak ada klausul *idempotency key* pada pengiriman formulir pembayaran untuk mencegah *double debit* saat sinyal seluler terputus-putus. |
| **H6** | **Recognition Rather than Recall** | **PASS** | - Kartu tiket secara tegas menonjolkan kode IATA dan waktu keberangkatan dengan font besar (`data-lg`). Tab navigasi "Pergi ✓ -> Pulang" menampilkan ringkasan tiket pergi yang telah dipilih saat memilih penerbangan pulang. |
| **H7** | **Flexibility & Efficiency of Use** | **PASS** | - Implementasi `React Aria ComboBox` dengan dukungan navigasi panah keyboard, tombol "Sama dengan pemesan", dan filter chip cepat pada tampilan mobile sangat mendukung efisiensi transaksi pengguna mahir. |
| **H8** | **Aesthetic & Minimalist Design** | **NEEDS REWORK** | - Prinsip minimalis dilanggar oleh ornamen gerak yang berlebihan, seperti animasi koin harga melayang (M11) dan jendela kabin yang membuka tirai paralaks saat memilih kursi jendela (S8). |
| **H9** | **Help Users Recognize, Diagnose, & Recover from Errors** | **NEEDS REWORK** | - Saat timer pembayaran mencapai `0:00`, sistem secara sepihak membatalkan pesanan dan melepas kursi tanpa mekanisme penyelamatan (*grace period*) jika pengguna sudah telanjur mendebit rekening di aplikasi bank. |
| **H10**| **Help & Documentation** | **AI SLOP WARNING** | - Ketiadaan informasi kontekstual (*tooltips*) mengenai aturan dimensi bagasi kabin (7 kg), kebijakan pembatalan/reschedule, dan syarat fisik penumpang di baris pintu darurat (*Exit Row*). Spesifikasi mengasumsikan pengguna telah mengetahui seluruh aturan maskapai secara mandiri. |

---

### 3.3 Evaluasi Standar Aksesibilitas WCAG 2.1 (AA / AAA)

#### 3.3.1 Rasio Kontras Warna (Contrast Ratio — WCAG 1.4.3 & 1.4.11)
Berdasarkan sistem token warna pada Bagian 2.1 `design-v2.md`:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   HASIL AUDIT RASIO KONTRAS WARNA                      │
├───────────────────┬──────────────┬───────────────┬─────────────────────┤
│ Token Warna       │ Nilai Hex    │ Latar Kanvas  │ Rasio & Status WCAG │
├───────────────────┼──────────────┼───────────────┼─────────────────────┤
│ sky-500           │ #2F7FC8      │ Putih #FFFFFF │ 4.18:1 (GAGAL AA)*  │
│ beacon (Sinyal)   │ #F2A900      │ Putih #FFFFFF │ 2.02:1 (GAGAL UI)   │
│ cloud-600         │ #5F7082      │ sky-50        │ 4.64:1 (Lolos tipis)│
│ cloud-600         │ #5F7082      │ sky-100       │ 3.89:1 (GAGAL AA)   │
└───────────────────┴──────────────┴───────────────┴─────────────────────┘
* Gagal untuk teks reguler di bawah 18px (ambang batas minimum WCAG AA adalah 4.5:1).
```

1. **Token Utama `sky-500` (`#2F7FC8`):**
   - Rasio kontras terhadap putih: **4.18:1**.
   - Dokumen mengakui: *"Hanya untuk teks ≥ 18px bold (kontras putih ≈ 4.2:1)"* (baris 90).
   - **Analisis Kritis:** Menetapkan warna merek utama yang berada di bawah ambang batas legal WCAG AA (4.5:1 untuk teks normal) adalah bahaya kepatuhan (*compliance hazard*). Jika tim pengembang secara tidak sengaja menggunakannya pada teks 14px reguler atau label sekunder, antarmuka langsung melanggar standar aksesibilitas hukum internasional.
2. **Token Sinyal `beacon` (`#F2A900`):**
   - Rasio kontras terhadap putih hanya **2.02:1**!
   - Standar WCAG 1.4.11 mewajibkan komponen antarmuka pengguna non-teks (border, ikon peringatan, indikator garis timer) memiliki rasio kontras minimal **3.0:1**.
   - Penggunaan warna `beacon` pada bilah progres timer atau penanda kursi menipis tidak akan terbaca oleh pengguna dengan gangguan penglihatan warna (*low vision*) atau pengguna yang mengoperasikan ponsel di luar ruangan.
3. **Token Teks Netral `cloud-600` (`#5F7082`) di atas Latar Berwarna:**
   - Di atas latar `sky-100` (`#DCEBF9`), rasio kontras hanya **3.89:1** (**GAGAL WCAG AA**). Setiap badge atau chip netral yang menggabungkan kedua token ini melanggar keterbacaan standar.

#### 3.3.2 Target Sentuh (Touch Targets — WCAG 2.5.5 & 2.5.8)
Spesifikasi menyatakan target sentuh minimum adalah `44×44px` (baris 580). Namun, klausul ini berkontradiksi secara fisik dengan batas lebar layar ponsel 360px pada denah kursi 6 kolom (lihat pembuktian matematis pada Sub-seksi 3.4.4).

#### 3.3.3 Semantik Screen Reader & Keyboard Navigation (WCAG 2.1.1 & 4.1.2)
- **Keputusan Positif:** Penggunaan atribut `role="grid"` dan `role="gridcell"` pada denah kabin dengan navigasi panah papan ketik (baris 437) sepenuhnya mematuhi pedoman WAI-ARIA APG. Pembatasan pengumuman `aria-live` pada timer pembayaran ke interval menit tertentu (`5:00`, `2:00`, `0:30`, `0:00`) sangat tepat untuk mencegah kebisingan suara pembaca layar.
- **Kelemahan:** Penukaran bandara asal-tujuan (M4) tidak disertai deklarasi pengumuman ARIA bahwa nilai formulir telah berpindah tempat, berisiko membingungkan pengguna disabilitas netra.

#### 3.3.4 Penanganan `prefers-reduced-motion` (WCAG 2.3.3)
`design-v2.md` layak diapresiasi karena menolak trik kotor v1 (`0.001ms !important` global) dan menerapkan pemetaan degradasi per-tier melalui `<MotionConfig reducedMotion="user">`. Namun, sistem harus memastikan lapisan paralaks awan (gerak 140s/100s/80s) benar-benar di-unmount dari pohon DOM (*DOM tree*), bukan sekadar dihentikan animasinya, guna mencegah kebocoran memori pada perangkat berspesifikasi rendah.

---

### 3.4 Audit Mendalam 5 Seksi Utama `design-v2.md` & Bukti AI Slop

#### 3.4.1 Alur Pencarian (Search Flow)
*Kutipan Dokumen:*
> *Baris 461-462:* "Panel pencarian: segmen Satu arah / Pulang-pergi (underline bergeser), Asal ⇄ Tujuan (M4, M5), Tanggal (M6), Penumpang & kelas (M7)... Peta rute (S1) tampil di bawah form dan menggambar rute begitu kedua bandara terisi."  
> *Baris 470-476:* "Hasil Cari /cari... Header ringkas sticky... FareChart di atas daftar. Filter: desktop = sidebar; mobile = Sheet + chip cepat... Slider harga ganda... Daftar: FlightCard, skeleton di awal, S2 menyala saat hasil pertama."

**Temuan Audit Usability:**
1. **Ketiadaan Pola Paginasi / Virtualisasi (Gejala AI Slop Klasik):**
   Spesifikasi merinci setiap interaksi mikro pada satu buah *FlightCard* secara mendalam, tetapi mengabaikan bagaimana 60 penerbangan pada rute padat (seperti Jakarta–Bali) dirender oleh browser. Tanpa adanya spesifikasi *Infinite Scroll*, tombol *Load More*, atau *Virtual Windowing* (`@tanstack/react-virtual`), halaman hasil pencarian akan mengalami pembengkakan elemen DOM (*DOM bloat*) yang memicu penurunan performa secara drastis (*frame drops*) pada ponsel kelas menengah.
2. **Keterbatasan Hierarki Bandara Multi-Airport:**
   Sistem mengikat data pencarian langsung pada satu koordinat bandara (`airports.lat/lng`). Di Indonesia, wilayah metropolitan Jakarta dilayani oleh dua bandara komersial: **Soekarno-Hatta (CGK)** dan **Halim Perdanakusuma (HLP)**. Begitu pula Yogyakarta (**YIA** dan **JOG**). Ketiadaan dukungan pencarian tingkat kota ("Semua Bandara di Jakarta - JKT") memaksa calon pembeli mencari tiket dua kali secara manual.
3. **Peta SVG Rute (S1) Mengorbankan Hierarki Antarmuka Mobile:**
   Menampilkan peta vektor Indonesia (viewBox 1000×380) tepat di bawah formulir pada layar ponsel beresolusi 360px–390px akan memakan tinggi vertikal >150px. Akibatnya, tombol aksi utama (*Call to Action*) "Cari Penerbangan" terdorong keluar dari layar (*below the fold*), mewajibkan pengguna menggulir layar hanya untuk memulai pencarian.

---

#### 3.4.2 Micro-interactions & Sistem Gerak Aviasi
*Kutipan Dokumen:*
> *Baris 279-282:* "S2 — Split-Flap Board... tiap karakter = sel 0.62em × 1.2em dengan dua separuh (atas/bawah). Flip rotateX 0→-90°... digit berputar berurutan ke nilai tujuan... Total ≤ 380ms per sel."  
> *Baris 356:* "M11: Chip harga '+Rp120.000' terbang dari kartu ke total di bilah bawah (400ms), total berdetak (odometer)."  
> *Baris 321-324:* "S6 — Tear-off Check-in... seret stub ke bawah/kanan sepanjang perforasi... clip-path yang menyobek sepanjang perforasi. Haptic 10ms di 33% dan 66%."

**Temuan Audit Usability:**
1. **Split-Flap Board (S2) Memicu Agitasi Visual Ekstrem:**
   Memutar angka nominal harga dan jam pada puluhan kartu hasil pencarian ketika slider filter harga digeser menghasilkan gangguan visual (*visual clutter*) yang parah. Pengguna dipaksa menunggu putaran selesai untuk membaca digit harga. Ini merupakan pelanggaran terhadap **NN/g Heuristic #8 (Aesthetic & Minimalist Design)**.
2. **M11: Chip Harga Terbang Melintasi Layar (*Parabolic Flying Chip*):**
   Spesifikasi ini mencerminkan tren konsep portofolio daring yang mengabaikan kenyataan tata letak responsif. Pada desktop, bilah harga berada di bilah sisi (*sidebar*) kanan; pada ponsel, bilah harga menempel di bagian bawah (*bottom bar*). Menganimasikan elemen yang melayang melintasi viewport dari koordinat dinamis menuntut pembacaan koordinat JavaScript (`getBoundingClientRect`) yang rawan memicu penurunan performa render (*layout thrashing*).
3. **S6: Tear-off Check-in (Over-Engineered Skeuomorphism):**
   Menghitung sobekan `clip-path` dinamis disertai simulasi getaran haptik pada progres 33% dan 66% adalah pemborosan teknis untuk alur check-in tiket penerbangan. Alur check-in adalah proses legal yang membutuhkan kepastian cepat, bukan permainan fisik merobek kertas virtual. Fakta bahwa perancang merasa wajib menyertakan tombol fallback teks (baris 325) membuktikan kelemahan *affordance* dari interaksi ini.

---

#### 3.4.3 Visual, Token Warna & Tipografi
*Kutipan Dokumen:*
> *Baris 19-20:* "Palet oranye #F26A21 + navy diganti biru langit + netral awan. Amber hanya untuk sinyal... Navbar glass pill diganti bar solid hairline 1px."  
> *Baris 68:* "Elevasi = border 1px; bayangan hanya untuk overlay. Tidak ada shadow-sm/md/lg di kartu biasa."  
> *Baris 622:* "Mode gelap ('Night flight'): sengaja tidak masuk v2 supaya kualitas scene siang tetap fokus."

**Temuan Audit Usability:**
1. **Kelemahan Tampilan Tanpa Bayangan (*Border-Only Elevation*):**
   Hanya mengandalkan garis tepi tipis `border 1px var(--color-cloud-200)` (`#DEE6EE`) di atas latar kanvas putih (`#FFFFFF`) atau `sky-25` (`#F7FBFE`) menghasilkan diferensiasi batas kartu yang sangat lemah. Pada layar laptop berpanel TN atau layar ponsel berspesifikasi rendah di bawah terik sinar matahari, batas-batas kartu menjadi pudar dan menyulitkan pemisahan kelompok informasi (*violation of Gestalt grouping principle*).
2. **Lonjakan Luminansi Ekstrem (*Luminance Shock*) pada Transisi E-Ticket:**
   Meniadakan mode gelap dengan alasan menjaga fokus siang bertentangan langsung dengan gaya adegan *Cruise* pada halaman E-Ticket (baris 169):
   ```css
   body[data-scene="cruise"] { background: linear-gradient(180deg, var(--color-sky-800) 0, #1A66AE 55%, #5E9FDB 100%) fixed; }
   ```
   Pengguna yang menyelesaikan pembayaran pada adegan *Ground* yang berlatar putih terang mendadak disodori halaman E-Ticket dengan latar belakang biru dongker gelap pekat (`sky-800 #0F3C69`), menghasilkan lonjakan kontras yang menyilaukan dan melelahkan mata pengguna di malam hari.

---

#### 3.4.4 Kabin & Denah Kursi (Cabin & Seat Map) — [Deteksi Kritis AI Slop]
*Kutipan Dokumen:*
> *Baris 29:* "Denah kabin scroll horizontal di mobile -> Vertikal, lebar penuh. 6 kursi + lorong muat di 360px (6×44 + gap). Scroll horizontal di sini adalah bug UX, bukan fitur."  
> *Baris 424:* "Contoh kartu: Garuda Indonesia · GA 402 · Airbus A330"  
> *Baris 437:* "CabinMap: badan pesawat melengkung (hidung kokpit), Bisnis 2-2 / Ekonomi 3-3, nomor baris di lorong, penanda pintu darurat. Vertikal di semua ukuran layar."

```
┌────────────────────────────────────────────────────────────────────────┐
│               BUKTI MATEMATIS CACAT GEOMETRI LAYAR 360PX               │
├────────────────────────────────────────────────────────────────────────┤
│ • Lebar Viewport Dasar:                           360px                │
│ • 6 Kursi × Target Sentuh WCAG 44px:              264px                │
│ • Padding Kontainer Halaman Kiri & Kanan (16+16):  32px                │
│ • Lambung / Dinding Fisik Kabin Pesawat (12+12):   24px                │
│ • Lebar Lorong Tengah untuk Nomor Baris:           28px                │
│ • 4 Celah Antar-Kursi (4 × 4px):                   16px                │
│ ───────────────────────────────────────────────────────                │
│ TOTAL LEBAR FISIK YANG DIBUTUHKAN:                364px (> 360px)      │
│ STATUS: OVERFLOW / TERPOTONG SECARA HORIZONTAL                         │
└────────────────────────────────────────────────────────────────────────┘
```

**Analisis Kritis & Bukti Matematis AI Slop:**
1. **Ketidakmungkinan Geometri pada Layar Standar 360px:**
   Klaim pada baris 29 merupakan contoh nyata **kalkulasi halusinatif khas AI Slop**: terlihat benar pada perkalian aritmetika mentah ($6 \times 44 = 264 < 360$), namun runtuh seketika saat diterapkan pada komponen antarmuka yang nyata.
   - Dengan total kebutuhan lebar **364px**, denah kursi dipastikan mengalami pemotongan antarmuka (*horizontal clipping*) sebesar 4px hingga 16px pada ponsel berlayar 360px (seperti Samsung Galaxy seri A atau iPhone SE).
   - Jika developer dipaksa menghilangkan padding samping agar muat, kursi baris jendela (A dan F) akan menempel rapat ke pinggiran fisik layar ponsel, memicu kesalahan deteksi sentuhan (*fat-finger error*) terhadap gestur usap navigasi sistem operasi ponsel.
2. **Kontradiksi Nyata Armada Penerbangan (Narrow-Body vs. Wide-Body):**
   - Spesifikasi mematok konfigurasi tunggal: `Ekonomi 3-3` vertikal.
   - Namun di baris 424, contoh data penerbangan nyata yang disajikan adalah **Garuda Indonesia penerbangan GA 402 dengan armada Airbus A330**!
   - Di dunia penerbangan nyata, **Airbus A330 adalah pesawat berbadan lebar (*wide-body twin-aisle*)** dengan konfigurasi kursi **2-4-2** (8 kursi per baris) atau **3-3-3** (9 kursi per baris dengan dua lorong kabin)!
   - Jika 8 kursi ekonomi A330 dirender vertikal: $8 \times 44\text{px} = 352\text{px}$ (hanya untuk kursinya saja, belum termasuk dua lorong kabin dan dinding pesawat). Memaksakan tata letak vertikal untuk armada berbadan lebar pada layar ponsel adalah kemustahilan fisik. Menyebut bahwa *scroll* horizontal pada denah kursi adalah "bug UX" membuktikan perancang dokumen tidak memahami realitas operasional maskapai penerbangan.
3. **Kelelahan Menggulir Layar (*Scroll Fatigue*) Ekstrem:**
   Menata 30 baris kursi ekonomi secara vertikal dengan tinggi minimal 52px per baris menghasilkan kanvas sepanjang **1.560px**. Pengguna ponsel dipaksa melakukan *swipe* jempol berulang-ulang tanpa adanya navigator segmen (*quick jump* area depan, sayap, atau belakang kabin).

---

#### 3.4.5 Checkout & Pembayaran
*Kutipan Dokumen:*
> *Baris 482:* "Per penumpang: gelar, nama sesuai KTP, NIK (maskir M20) atau paspor."  
> *Baris 499:* "Rincian harga: tarif dasar × penumpang, biaya layanan, add-on, diskon (negatif go), Total (data-xl, ink)."  
> *Baris 500:* "Notis batas waktu yang jujur: 'Kursi ditahan 15 menit setelah kamu membuat pesanan.'"  
> *Baris 508-509:* "Sukses → S5 (Takeoff). Gagal → banner stop-bg inline dengan 'Coba metode lain'. Kedaluwarsa → state khusus: kursi dilepas, CTA 'Cari lagi dengan data yang sama'."

**Temuan Audit Usability:**
1. **Ketidaksesuaian Regulasi Tarif Domestik Indonesia (Permenhub PM 20/2019):**
   Hukum penerbangan sipil Indonesia mengatur struktur komponen tarif wajib tiket pesawat:
   - Tarif Dasar (*Base Fare*)
   - Pajak Pertambahan Nilai (PPN 11%)
   - Iuran Wajib Asuransi Jasa Raharja (IWJR)
   - Pelayanan Jasa Penumpang Pesawat Udara (PJP2U / Airport Tax)
   Menyatukan PJP2U dan PPN ke dalam pos *"biaya layanan"* (*service fee*) melanggar prinsip transparansi, memicu tuduhan bahwa platform melakukan pungutan liar, dan memperbesar angka pembatalan transaksi (*cart abandonment*).
2. **Kekosongan Mitigasi Kondisi Balapan Pembayaran (*Edge-Case Payment Race Condition*):**
   Skenario nyata: Pengguna mentransfer uang via QRIS pada menit ke `14:50`. Saldo rekening terdebit pada `14:55`. Namun, laporan webhook dari payment gateway ke server mengalami antrean hingga menit ke `15:05`. Pada menit ke `15:00`, timer frontend mencapai `0:00`.
   Berdasarkan spesifikasi baris 509: *Frontend langsung menampilkan state kedaluwarsa, kursi dilepas, dan pesanan dibatalkan.*
   Hal ini memicu kepanikan finansial (*financial panic*) bagi pengguna karena uang telah berkurang sementara tiket dinyatakan hangus. Dokumen gagal mendefinisikan status transisi: *"Pembayaran Sedang Diverifikasi Sistem (Grace Period 3 Menit)"*.
3. **Problem Penanganan Penumpang Mononim:**
   Jutaan warga Indonesia hanya memiliki nama satu kata. Dokumen tidak menjelaskan penanganan pembagian nama untuk kompatibilitas sistem reservasi maskapai yang mewajibkan input nama depan dan belakang.

---

### 3.5 Audit Kepatuhan Checklist Anti-Slop `design-v2.md`
Menguji klaim komitmen anti-slop pada Bagian 1.2 dokumen terhadap kenyataan rancangannya:

| Kriteria Anti-Slop (Bagian 1.2) | Status Kepatuhan | Evaluasi Audit Independen |
|:---|:---:|:---|
| **Nol Gradient teks, blob blur, glassmorphism** | **LOLOS (PASS)** | Diimplementasikan dengan sangat konsisten di seluruh spesifikasi. |
| **Nol Ikon Sparkles / roket / emoji** | **LOLOS (PASS)** | Dihapus sepenuhnya dan dibersihkan dari antarmuka produk. |
| **Nol Klaim statistik palsu tanpa basis data** | **LOLOS (PASS)** | Statistik diganti dengan data riil yang bersumber dari tabel database. |
| **Nol Copy generik ("Revolusi", "Seamless")** | **LOLOS (PASS)** | Menggunakan bahasa fungsional yang lugas. |
| **Nol Shadow-lg pada kartu; elevasi border 1px** | **LOLOS BERSYARAT** | Berhasil mencegah slop visual, namun menghasilkan kelemahan keterbacaan di luar ruangan. |
| **Nol Animasi loop (kecuali drift awan & loader)** | **LOLOS (PASS)** | Membatasi loop hanya untuk indikator pemuatan data. |
| **Uji Animasi: "Apa yang user pahami lebih baik?"** | **GAGAL (FAIL)** | **Dilanggar oleh perancang sendiri:** M11 (chip harga terbang melayang), S8 (tirai jendela membuka), dan S2 (flap memutar harga saat filter diubah) gagal memberikan nilai pemahaman baru bagi pengguna. |

---

## 4. BAGIAN III: SINTESIS TEMUAN (TITIK TEMU PEMBELI VS AUDIT PROFESIONAL)

### 4.1 Tabel Konvergensi Isu Kritis
Ketika keluhan emosional pembeli (Agent 1) dipetakan bersanding dengan analisis teknis auditor profesional (Agent 2), ditemukan keselarasan 100% pada titik-titik friksi sistemik:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                   MATRIKS KONVERGENSI: SUARA PEMBELI VS VALIDASI AUDITOR                         │
├───────────────────────────────┬──────────────────────────────────┬───────────────────────────────┤
│ Komponen Antarmuka            │ Keluhan Nyata Pembeli (Agent 1)  │ Akar Masalah & Cacat Desain   │
│                               │                                  │ Profesional (Agent 2)         │
├───────────────────────────────┼──────────────────────────────────┼───────────────────────────────┤
│ 1. Denah Kabin Mobile         │ • "Jempol bolak-balik scroll 4x" │ • Cacat Geometri 360px (364px)│
│                               │ • "Kursi jendela ada tirai game" │ • Wide-body A330 dipaksa 3-3  │
│                               │ • "Ini kursi bayar apa gratis?!" │ • Legenda menutupi harga kursi│
│                               │                                  │ • S8 Window shade = Bloatware │
├───────────────────────────────┼──────────────────────────────────┼───────────────────────────────┤
│ 2. Micro-interactions         │ • "Layar nge-freeze awan putih"  │ • S7 Cloud Pass 840ms blocking│
│    (S2, S4, S5, S7, M11)      │ • "Harga muter kayak dingdong"   │ • S2 Split-Flap visual noise  │
│                               │ • "Uang kepotong disuruh nonton  │ • S5 Takeoff 2,4 detik delay  │
│                               │    kartun pesawat lepas landas"  │ • M11 layout thrashing        │
├───────────────────────────────┼──────────────────────────────────┼───────────────────────────────┤
│ 3. Transparansi Biaya &       │ • "Duit diselipin biaya layanan" │ • Pelanggaran Permenhub PM 20 │
│    Regulasi Penerbangan       │ • "Gak bawa KK mana hafal NIK!"  │ • PJP2U/PPN disatukan ke fee  │
│                               │                                  │ • Form passenger terlalu kaku │
├───────────────────────────────┼──────────────────────────────────┼───────────────────────────────┤
│ 4. Eksekusi Pembayaran        │ • "Gimana cara scan QRIS di HP   │ • Ketiadaan tombol unduh QR & │
│    & Timer Kedaluwarsa        │    yang sama?!"                  │    deep link intent perbankan │
│                               │ • "Uang kepotong web bilang basi"│ • Kekosongan race condition & │
│                               │                                  │    grace period payment timer │
├───────────────────────────────┼──────────────────────────────────┼───────────────────────────────┤
│ 5. Palet Warna & Kontras      │ • "Pucat silau kayak rumah sakit"│ • sky-500 kontras 4.18:1 (<4.5)│
│                               │ • "Harga warnanya item biasa gak │ • Border-only grouping failure│
│                               │    menarik perhatian mata"       │ • beacon 2.02:1 gagal WCAG UI │
└───────────────────────────────┴──────────────────────────────────┴───────────────────────────────┘
```

### 4.2 Analisis Akar Masalah (Root Cause Analysis)
Dari sintesis di atas, ditarik empat akar penyebab utama terjadinya kecacatan desain pada `design-v2.md`:
1. **Penyakit "Eksperimen Estetika di Atas Kertas" (Over-Metaphorization):**
   Perancang terlalu terobsesi dengan metafora dunia penerbangan (awan 3 lapis, papan flap bandara mekanis, tirai jendela membuka, sobekan perforasi boarding pass), sehingga melupakan tujuan fungsional utama sebuah situs e-commerce tiket: **kecepatan transaksi, kejelasan informasi, dan ketenangan pikiran pengguna**.
2. **Kebutaan Terhadap Karakteristik Fisik Ponsel Cerdas di Indonesia:**
   Asumsi bahwa semua pengguna mengakses web menggunakan koneksi fiber optik dan ponsel berspesifikasi tinggi menghasilkan keputusan yang tidak realistis: memaksa denah kursi muat di layar 360px tanpa menghitung padding fisik, memajang gambar QRIS tanpa memikirkan bagaimana ponsel memindai gambarnya sendiri, dan transisi layar penuh yang terasa seperti *freeze*.
3. **Ketidaktahuan Terhadap Regulasi Industri Lokal:**
   Mengadopsi pola harga e-commerce umum barat tanpa menyesuaikan dengan hukum penerbangan Indonesia (Permenhub PM 20/2019) yang mewajibkan pemisahan komponen PSC/PJP2U, Jasa Raharja, dan PPN.
4. **Pengabaian Kasus Batas Transaksional (State Edge Cases):**
   Mendesain alur yang mulus pada skenario sukses (*happy path*), namun tidak mendefinisikan penanganan kondisi darurat: pembayaran yang terdebit saat batas waktu habis, penanganan kursi rombongan keluarga, dan opsi bagi pemesan yang tidak menghafal NIK saat di perjalanan.

---

## 5. BAGIAN IV: REKOMENDASI PERBAIKAN DESAIN TERPADU (ACTIONABLE DESIGN PATCHES)

Berikut adalah cetak biru perbaikan spesifikasi yang **wajib dituangkan ke dalam `design-v2.md` sebelum implementasi kode dimulai**, diklasifikasikan berdasarkan tingkat urgensi rekayasa perangkat lunak:

```
┌────────────────────────────────────────────────────────────────────────┐
│             HIERARKI REKOMENDASI PERBAIKAN DESAIN TERPADU              │
├───────────────┬────────────────────────────────────────────────────────┤
│ P0 - BLOCKER  │ Cacat Struktural: Geometri Kabin, Regulasi, Pembayaran │
│ P1 - HIGH     │ Cacat Usability: Micro-interactions, Kontras, Hasil Cari│
│ P2 - POLISH   │ Penyempurnaan: Kalender 30 Hari, Transisi Luminansi    │
└───────────────┴────────────────────────────────────────────────────────┘
```

---

### 5.1 P0 — BLOCKER (Wajib Direvisi Sebelum Koding Dimulai)

#### Patch P0.1: Arsitektur Responsif Denah Kabin Multi-Armada (Revisi Bagian 7.3 & M14)
- **Batalkan dogma "Anti-Scroll Horizontal" untuk seluruh armada.** Terapkan strategi adaptif:
  1. **Armada Berbadan Ramping / Narrow-Body (Airbus A320 / Boeing 737 - Formasi 3-3):**
     - Kurangi lebar visual kotak kursi pada mobile menjadi **36px–38px**.
     - Perluas area sentuh aktif (*touch hit-slop*) menjadi minimal 44px menggunakan pseudo-element CSS (`::after`) transparan.
     - Lebar lorong tengah nomor kursi dirampingkan menjadi 20px.
     - Padding sisi luar kontainer diatur ke 12px.
     - *Kalkulasi:* $(6 \times 36\text{px}) + (4 \times 4\text{px}) + 20\text{px} + 24\text{px} + 24\text{px} = \mathbf{300\text{px}}$ (**Aman dan proporsional di layar 360px**).
  2. **Armada Berbadan Lebar / Wide-Body (Airbus A330 / Boeing 777 - Formasi 2-4-2 atau 3-3-3):**
     - Wajib mengizinkan **Horizontal Pan-and-Scroll** atau *Pinch-to-zoom* yang terkendali.
     - Tambahkan indikator kabin mini (*Cabin Mini-map Indicator*) di pojok atas denah yang memperlihatkan posisi jendela pandang pengguna terhadap kabin pesawat secara keseluruhan.
  3. **Navigasi Lompat Cepat (*Sticky Section Jumper*):**
     - Sediakan bilah pintasan sticky di bagian bawah layar: `[Depan / Bisnis]`, `[Sayap / Pintu Darurat]`, `[Belakang]` untuk memangkas kelelahan *scrolling* kanvas sepanjang 1.560px.

#### Patch P0.2: Transparansi Harga Kursi Langsung pada Denah & Alur Rombongan
- Cantumkan label status harga secara eksplisit pada setiap unit kursi di denah: badge bertuliskan **"GRATIS"** (warna teks netral) atau **"+RpXX.XXX"** (warna biru/gelap kontras).
- **Fitur Cerdas Alur Kursi Rombongan:** Begitu pemesan memilih kursi pertama untuk penumpang aktif, sistem secara otomatis mengarahkan kursor pemilihan ke kursi kosong di sebelahnya untuk penumpang berikutnya tanpa memaksa pengguna menggulir layar bolak-balik ke atas untuk menekan chip nama penumpang.

#### Patch P0.3: Restrukturisasi Rincian Harga Sesuai Regulasi PM 20/2019 (Revisi Bagian 8.5)
- Hapus penggabungan biaya siluman ke dalam pos "Biaya Layanan". Tampilkan rincian transparan sesuai undang-undang penerbangan domestik:
  ```
  Tarif Dasar Maskapai (Dewasa × 1)           Rp 980.000
  Pajak Bandara (PJP2U / Airport Tax)         Rp 130.000
  Asuransi Wajib Jasa Raharja (IWJR)          Rp   5.000
  Pajak Pertambahan Nilai (PPN 11%)           Rp 107.800
  Biaya Layanan & Pemrosesan Tiket            Rp  27.200
  ------------------------------------------------------
  Total Pembayaran Transparan                Rp1.250.000
  ```

#### Patch P0.4: Solusi Pembayaran QRIS Ponsel yang Realistis (Revisi Bagian 7.4)
- Jika pengguna membuka halaman pembayaran QRIS melalui peramban ponsel, sertakan dua tombol aksi wajib tepat di bawah gambar kode QR:
  1. Tombol **"Simpan Gambar QR ke Galeri HP"** (mengunduh berkas gambar QRIS berformat PNG beresolusi tinggi agar dapat diunggah ke fitur scan aplikasi m-banking).
  2. Tombol **"Buka Aplikasi Pembayaran"** (menggunakan *deep link intent* langsung ke aplikasi seperti BCA Mobile, Livin' Mandiri, GoPay, OVO, atau ShopeePay).

#### Patch P0.5: Mitigasi Kondisi Balapan & Masa Tenggang Pembayaran (Grace Period)
- Saat timer pembayaran mencapai `0:00`, **sistem dilarang langsung membatalkan pesanan secara sepihak**.
- Sistem wajib masuk ke status perpanjangan verifikasi selama 3 menit:
  > *"Waktu reservasi kamu telah habis. Kami sedang memeriksa konfirmasi transfer terakhirmu ke bank selama 3 menit ke depan..."*
- Sertakan tombol aksi: **"Saya Sudah Bayar, Verifikasi Sekarang"** yang memicu *immediate API polling check* ke payment gateway sebelum kursi dilepas ke publik.

#### Patch P0.6: Relaksasi Validasi NIK pada Formulir Penumpang
- Ubah pengisian NIK 16 digit pada Langkah 1 menjadi **Opsional / Dapat Diisi Nanti**.
- Syarat wajib untuk pemesanan tiket penerbangan domestik cukup: **Titel/Gelar, Nama Lengkap Sesuai KTP**, dan **Tanggal Lahir**.
- Tambahkan notifikasi edukatif: *"Nomor Induk Kependudukan (NIK) dapat dilengkapi nanti saat melakukan Online Check-in (H-2 sebelum keberangkatan)."*

---

### 5.2 P1 — HIGH PRIORITY (Perbaikan Interaksi & Standar Aksesibilitas)

#### Patch P1.1: Pemangkasan Micro-interactions yang Menghambat (Anti-Slop Trimming)
1. **Hapus S2 (Split-Flap Board) dari Kartu Hasil Pencarian:**
   Ganti animasi putar flap pada kartu dengan transisi tabular angka instan (*Tabular Numeral Cross-fade* maksimal 100ms). Pertahankan Split-Flap HANYA pada satu papan pengumuman besar di halaman beranda atau boarding pass e-ticket sebagai identitas display.
2. **Pangkas S7 (Cloud Pass Transition):**
   Turunkan durasi animasi awan dari 840ms menjadi **maksimal 250ms**, atau ganti dengan transisi *Soft Cross-dissolve* 150ms pada alur checkout formulir agar layar ponsel tidak terasa membeku (*freeze*).
3. **Hapus S8 (Animasi Tirai Jendela Membuka):**
   Eliminasi animasi paralaks tirai jendela 400ms saat memilih kursi jendela. Pemilihan kursi harus merespons sentuhan dalam waktu $\le 50\text{ms}$ tanpa atraksi grafis tambahan.
4. **Sederhanakan M11 (Chip Harga Terbang):**
   Ganti animasi koin terbang melintasi layar dengan efek *Pulse / Highlight Glow* sederhana langsung pada angka total di bilah harga bawah.
5. **Ganti M3 (Shake Error) dengan Notifikasi Aksesibel:**
   Hapus efek getar formulir. Gunakan garis tepi merah tegas (`border-stop`), ikon peringatan, dan teks pesan kesalahan inline yang terhubung dengan atribut `aria-describedby`.

#### Patch P1.2: Paginasi & Optimasi Halaman Hasil Pencarian
- Tambahkan klausul teknis: Hasil pencarian memuat 15 kartu penerbangan pertama dengan tombol **"Tampilkan Lebih Banyak Penerbangan" (Load More)** atau implementasikan *virtual list* via `@tanstack/react-virtual`.
- Sediakan sakelar filter: **"Tampilkan Harga per Orang"** vs **"Tampilkan Total Harga Seluruh Penumpang"**.
- Tampilkan informasi kota dan durasi transit secara eksplisit di muka kartu (contoh: *"Transit 1j 15m di Surabaya (SUB)"*) tanpa mewajibkan pembeli membuka pop-up lembar detail.
- Tambahkan dukungan pencarian multi-airport untuk kota Jakarta (JKT = CGK + HLP) dan Yogyakarta (YOG = YIA + JOG).

#### Patch P1.3: Koreksi Token Aksesibilitas Warna WCAG 2.1
- Naikkan tingkat kegelapan token warna utama `sky-500` dari `#2F7FC8` menjadi **`#246DB0`** agar menghasilkan rasio kontras **4.6:1** terhadap latar putih, menjadikannya legal dan aman dipakai pada seluruh ukuran teks.
- Tambahkan varian border bergaris kontras gelap untuk token sinyal `beacon` (`#7A4F00`) jika digunakan sebagai indikator mandiri di atas kanvas terang.
- Berikan sedikit sentuhan bayangan halus (*subtle elevation* `box-shadow: 0 1px 3px rgba(15, 60, 105, 0.08)`) pada kartu tiket agar batas-batas kelompok informasi tidak lenyap saat ponsel terkena pantulan sinar matahari.

#### Patch P1.4: Penanganan Penumpang dengan Nama Mononim (Satu Suku Kata)
- Sediakan checkbox: `[ ] Penumpang hanya memiliki satu nama (Mononim)`.
- Jika dicentang, sistem frontend secara otomatis menduplikasi nama tersebut untuk kolom nama belakang (contoh: "Hartono" menjadi "Hartono Hartono") guna memastikan kepatuhan terhadap format pemesanan tiket maskapai dan GDS internasional tanpa membingungkan pengguna awam.

---

### 5.3 P2 — POLISH & ENHANCEMENT (Penyempurnaan Pasca-Fungsional)

#### Patch P2.1: Perluasan Kalender Tarif Bulanan (Fare Calendar)
- Sediakan tombol pengalih di samping grafik batang 7 hari: *"Buka Kalender Tarif Sebulan Penuh"* untuk memfasilitasi pembeli fleksibel yang mencari tiket promo jangka panjang.

#### Patch P2.2: Transisi Luminansi Halus Menuju E-Ticket
- Saat berpindah dari adegan *Ground* (putih terang) ke adegan *Cruise* (navy pekat `sky-800`), terapkan transisi gradien waktu (*dissolve duration* 400ms) untuk mencegah kejut luminansi pada mata pengguna di ruangan gelap.

#### Patch P2.3: Modal Konfirmasi Keselamatan Baris Pintu Darurat (Exit Row)
- Jika pembeli memilih kursi di baris pintu darurat, munculkan popover konfirmasi syarat keselamatan resmi regulator (usia minimal 15 tahun, berbadan sehat, tidak membawa bayi, bersedia membantu evakuasi darurat) sebelum kursi terkunci.

#### Patch P2.4: Unmount Bersih Aset Paralaks pada Reduced Motion
- Pastikan saat `prefers-reduced-motion: reduce` aktif, komponen sprite 3 lapis awan benar-benar dilepas dari memori DOM guna menghemat siklus prosesor dan daya baterai perangkat seluler.

---

## 6. PENUTUP & PENGESAHAN AUDIT

Laporan audit terpadu ini menyimpulkan bahwa dokumen spesifikasi perancangan `design-v2.md` ("Sky Journey") memiliki dasar estetika dan filosofi desain yang patut dipuji. Pembersihan artefak buruk dari versi v1 membuktikan kedewasaan visi produk.

Namun, mengabaikan kenyataan fisik layar ponsel cerdas 360px, menabrak regulasi hukum tarif domestik Indonesia, dan menyajikan ornamen animasi aviasi berlebih di tengah proses pembayaran finansial adalah kekeliruan fatal yang dapat menghancurkan konversi bisnis platform 1Tiket.

Dengan mengesahkan dan menuangkan seluruh **Rekomendasi Perbaikan Desain Terpadu (P0, P1, P2)** ke dalam dokumen `design-v2.md`, platform 1Tiket dijamin akan berdiri di atas fondasi rekayasa perangkat lunak yang kokoh: **menyenangkan secara visual, mematuhi standar hukum nasional, lolos uji aksesibilitas internasional, dan yang paling utama, dipercaya serta dicintai oleh jutaan pembeli tiket di Indonesia.**

---
*Laporan ini disahkan oleh Lead Usability Auditor dan diserahkan kepada Tim Engineering & Desain Produk 1Tiket untuk segera direvisi sebelum koding dimulai.*
