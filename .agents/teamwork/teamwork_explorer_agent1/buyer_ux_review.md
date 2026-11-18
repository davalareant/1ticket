# ULASAN UX DARI KACAMATA PEMBELI TIKET PESAWAT DOMESTIK
**Evaluasi Kritis Terhadap Dokumen Perancangan 1Tiket "Sky Journey" (design-v2.md)**

---

## 1. Siapa Saya & Bagaimana Saya Membeli Tiket

Biar adil dan realistis, ulasan ini bukan ditulis oleh orang yang duduk manis di depan laptop kantor dengan koneksi internet fiber optik dewa. Saya memposisikan diri sebagai **orang biasa di Indonesia yang lagi butuh tiket pesawat domestik**:
- Kadang saya pekerja kantoran yang lagi buru-buru buka web di HP jam 5 sore di halte TransJakarta/stasiun KRL, mau beli tiket Jakarta (CGK) ke Surabaya (SUB) buat dinas besok lusa. Sinyal HP kembang-kempis naik-turun antara 4G dan 3G.
- Kadang saya kepala keluarga yang lagi pusing nyari tiket liburan/mudik Jakarta ke Bali (DPS) atau Surabaya ke Makassar (UPG) buat berempat (saya, istri, dua anak kecil). Saya pegang dompet, sensitif banget sama total pengeluaran, takut ada biaya siluman, dan harus mastiin anak-anak duduk jejeran bareng ibunya.
- Kadang saya anak muda pemburu promo yang bujetnya pas-pasan, mantengin kalender nyari tanggal paling murah, dan anti banget sama aplikasi yang ribet atau nipu di akhir.

Prinsip saya sebagai pembeli simpel banget: **"Gua ke sini mau beli tiket secepat, semurah, dan sejelas mungkin. Gua gak butuh atraksi sirkus, gua butuh kepastian kursi dan harga jujur!"**

Membaca dokumen perancangan `design-v2.md`, saya akui niat pembuatnya bagus karena mau ngebenerin kekacauan versi lama. Tapi jujur, dari kacamata orang yang mau ngeluarin uang jutaan rupiah, masih banyak keputusan desain yang **terlalu asyik sendiri dengan konsep penerbangan**, sampai lupa kalau pembeli itu manusia nyata yang gampang panik, gampang capek matanya, dan gampang kabur ke aplikasi sebelah kalau dibikin ribet.

Berikut ulasan blak-blakan saya di 5 bagian utama.

---

## 2. Alur Pencarian Tiket (Search Flow)

### Apa yang Saya Rasakan Saat Mencari Penerbangan
Waktu pertama kali buka halaman depan, saya cuma mau ngetik asal, tujuan, tanggal, jumlah orang, terus pencet tombol cari. Titik. Tapi di konsep baru ini, ada beberapa hal yang bikin saya mengernyitkan dahi.

#### a. Animasi Gambar Peta Rute Indonesia (S1)
Begitu saya pilih Jakarta ke Bali, sistem malah sibuk nggambar peta kepulauan Indonesia terus ada gambar pesawat terbang kecil melengkung selama hampir satu detik.
- **Komentar Jujur:** "Ngapain sih ada animasi peta muncul di layar HP gua? Emang gua gak tahu letak pulau Bali di mana? Layar HP gua udah sempit, form pencarian malah kegeser gara-gara peta ginian. Apalagi kalau sinyal lagi lemot di jalan, nunggu peta ke-load cuma bikin buang-buang kuota dan bikin gemes pengen cepet-cepet liat jadwal!"

#### b. Papan Putar Angka Jadwal & Harga Tiket (S2 Split-Flap)
Waktu hasil pencarian keluar, angka jam dan harganya gak langsung muncul normal, tapi berputar-putar kayak papan pengumuman bandara zaman dulu atau mesin dingdong jackpot.
- **Komentar Jujur:** "Pusing kepala gua liat angka harganya muter-muter klak-klik-klak! Gua lagi buru-buru mau bandingin mana jam berangkat yang paling pas dan harganya paling murah. Eh, harganya masih geal-geol berputar. Kalau tiket promo sisa 2 kursi, nungguin angka berhenti muter itu rasanya bikin senam jantung!"

#### c. Grafik Harga 7 Hari (FareChart)
Fitur grafik batang 7 hari (3 hari sebelum & sesudah tanggal pilihan) di atas hasil cari ini sebenarnya niatnya baik. Tapi ada keterbatasan fatal buat pembeli yang fleksibel.
- **Komentar Jujur:** "Bagus sih ada grafik batang harga termurah. TAPI kenapa cuma 7 hari? Kalau gua mau mudik atau liburan hemat, gua butuh liat kalender sebulan penuh langsung keliatan tanggal merah sama tanggal mana yang paling murah! Masa gua harus klik geser 3 hari demi 3 hari? Capek banget jempol gua."

#### d. Kartu Tiket & Jebakan Tombol "Pilih" vs Badan Kartu
Di daftar tiket, kalau kita klik area kartu, kebuka lembar info detail pesawat. Tapi kalau mau beli, kita harus ngeklik tombol kecil bertuliskan "Pilih".
- **Komentar Jujur:** "Jempol gua ukuran orang dewasa ya, bukan jarum pentul! Pas naik motor atau jalan kaki mau mencet tombol 'Pilih', malah kepencet badan kartunya. Muncul pop-up detail pesawat nutupin layar. Gua tutup, coba pencet lagi, kepencet lagi. Bikin emosi! Harusnya bikin tombol 'Pilih' yang gede dan tegas, jangan bikin area jebakan betmen kayak gini."

#### e. Harga "Per Orang" vs Total Rombongan (Titik Rawan Frustrasi)
Di kartu penerbangan cuma tertulis harga per orang (misalnya Rp1.250.000). 
- **Komentar Jujur:** "Gua lagi nyari tiket buat 4 orang sekeluarga. Kenapa di halaman hasil pencarian yang digedein cuma harga Rp1.250.000 per orang? Kenapa gak langsung ada tulisan gede: **Total 4 Penumpang: Rp5.000.000**? Pas masuk ke halaman pembayaran gua kaget setengah mati kirain harganya bengkak, padahal ternyata karena dikali empat. Tulis dong dari depan, jangan bikin orang jantungan!"

#### f. Kejelasan Durasi & Transit yang Masih Setengah Matang
Di kartu tertulis ringkas misalnya "6j 30m · 1 Transit".
- **Komentar Jujur:** "Transit di mana woy? Surabaya, Makassar, apa Jogja? Nunggu di bandara berapa jam? 45 menit atau 4 jam gempor? Jangan bikin gua harus ngeklik buka pop-up dulu cuma buat tahu transit di mana. Pembeli domestik paling takut tiket murah tapi ternyata disuruh tidur di bandara antah-berantah selama 6 jam!"

### Contoh Kalimat Frustrasi Pembeli di Seksi Ini:
> *"Loh, ini tiket Jakarta ke Labuan Bajo murah banget Rp800 ribu, tapi kok durasinya 7 jam? Transit di mana sih? Gak ada infonya di depan, pas gua klik kartunya malah kebuka jendela lain. Males banget buka-tutup satu-satu!"*

---

## 3. Gerakan Layar & Animasi (Micro-interactions)

### Apakah Membantu atau Malah Bikin Pusing?
Para perancang desain suka banget pamer transisi halus dan animasi canggih. Tapi buat pembeli tiket, animasi yang kelamaan itu diterjemahkan cuma satu hal: **"WEB INI LEMOT!"**

#### a. Transisi Layar Tertutup Awan Putih (S7 Cloud Pass)
Setiap kali saya pindah dari hasil cari ke isi data penumpang, atau dari bayar ke tiket, layar saya ditutupin animasi awan putih tebal selama hampir satu detik (840 milidetik).
- **Komentar Jujur:** "Waduh, layar HP gua mendadak putih ketutup awan hampir sedetik! Pikiran pertama gua langsung panik: 'Wah HP gua nge-hang ya? Apa koneksi internet gua putus?' Sumpah, jangan sok dramatis deh. Gua beli tiket pesawat bukan mau nonton film bioskop. Begitu gua klik 'Lanjut', ya langsung munculin formulirnya, jangan bikin layar jadi buta sementara!"

#### b. Animasi Pesawat Berputar-putar saat Bikin Pesanan (S4 Holding Pattern)
Waktu saya klik tombol "Buat Pesanan & Bayar", muncul animasi pesawat terbang muter-muter di lintasan oval. Katanya baru setelah 4 detik teksnya berubah jadi 'Masih diproses, sebentar lagi'.
- **Komentar Jujur:** "Ini momen paling krusial pas mau bayar. Begitu tombol ditekan dan pesawatnya muter-muter doang tanpa ada garis persentase (progress bar) atau tulisan 'Menghubungkan ke maskapai...', gua langsung keringat dingin. Ini transaksi gua nyangkut gak? Saldo gua kepotong dobel gak? Jangan bikin orang nunggu dalam ketidakpastian dengan cuma nampilin pesawat muter kayak kipas angin rusak!"

#### c. Efek Koin/Chip Harga Melayang Terbang (M11)
Waktu saya nambah bagasi 20 kg atau makanan, ada kotak kecil bertuliskan "+Rp120.000" terbang melayang dari kotak menu turun ke bilah harga di bawah layar selama 400 milidetik.
- **Komentar Jujur:** "Apaan sih itu tiba-tiba ada benda terbang melayang di layar HP? Gua kira kursor gua rusak atau ada binatang lewat di layar. Sumpah norak dan ganggu pandangan. Cukup begitu gua centang bagasi, total harga di bawah angkanya langsung nambah dan berubah warna. Gak usah ada atraksi melempar harga begitu!"

#### d. Kotak Isian Bergetar Kalau Salah (M3)
Kalau saya salah ketik nama atau lupa centang syarat, kotaknya dibuat bergetar kiri-kanan (shake).
- **Komentar Jujur:** "Kenapa kotaknya harus gempa lokal bergetar sih? Gua berasa dimarahin atau dikagetin. Langsung aja kasih garis merah tegas sama tulisan jelas di bawahnya: 'Nama wajib diisi sesuai KTP'. Jelas, sopan, dan gak lebay."

#### e. Skeleton Loading (Kedipan Abu-abu yang Membingungkan)
Di perancangan dibilang skeleton baru muncul kalau proses memuat lebih dari 300 milidetik biar gak kedip. Masalahnya di Indonesia kecepatan internet HP suka naik turun di kisaran 300 milidetik itu.
- **Komentar Jujur:** "Layarnya jadi kedip-kedip gak jelas. Putih kosong sepersekian detik, mendadak nongol bayangan kotak abu-abu sekilas, terus jepret ganti tiket. Mata gua perih liatnya!"

### Contoh Kalimat Frustrasi Pembeli di Seksi Ini:
> *"Aduh, ini pas gua klik bayar layarnya putih ketutup awan terus pesawatnya muter-muter lama banget! Jangan-jangan error nih? Gua refresh aja kali ya? Tapi nanti pesanan gua dobel gak ya? Bikin panik aja!"*

---

## 4. Tampilan Visual & Pilihan Warna

### Suasana Dingin, Pucat, dan Melelahkan Mata
Konsep warna di dokumen ini membanggakan palet "Biru Langit dan Awan Netral" serta melarang warna oranye dan merah mencolok. Tapi buat mata orang belanja, hasilnya malah jadi bencana keterbacaan.

#### a. Semuanya Serba Putih Kebiruan Pucat (Kurang Kontras)
Latar belakang pakai biru pucat (`sky-25`), kotak tiket pakai warna putih tanpa bayangan sama sekali, cuma dikasih garis pinggir (border) setipis 1 helai rambut (`cloud-200`).
- **Komentar Jujur:** "Ya ampun, layarnya silau dan pucat banget kayak kamar rumah sakit! Semuanya serba putih dan biru muda pastel. Kalau gua lagi buka web ini di luar ruangan siang hari sambil nunggu jemputan, layarnya silau kena matahari dan garis-garis kotaknya HILANG sama sekali. Gua gak bisa bedain mana kotak tiket, mana latar belakang, mana formulir. Tolong kasih bayangan atau batas kotak yang jelas!"

#### b. Harga Tiket Dibuat Warna Gelap Biasa (Bukan Warna Menarik Perhatian)
Perancang desain membuat aturan: *"Harga ditonjolkan lewat ukuran dan bobot, BUKAN warna. Harga = tinta gelap (nyaris hitam)."*
- **Komentar Jujur:** "Ini desainer mana sih yang punya ide harga tiket dikasih warna abu-abu kehitaman sama persis kayak warna teks bacaan berita? Di mana-mana orang belanja tiket online itu matanya nyari warna kontras! Misalnya harga warna biru tua tebal, oranye, atau hijau. Kalau warnanya sama-sama gelap kayak teks di sekelilingnya, mata gua harus nyari-nyari dulu di mana letak nominal duitnya. Gak ada sensasi menemukan harga murah!"

#### c. Datar Semua (Flat Design) Bikin Bingung Mana yang Bisa Diklik
Karena aturan anti-bayangan kartu (kartu gak boleh punya bayangan melayang), semua elemen di layar terasa nempel di satu kertas datar.
- **Komentar Jujur:** "Gua bingung ini mana yang cuma tulisan pajangan, mana yang kartu bisa diklik, mana yang tombol aktif. Gak ada efek kedalaman yang ngasih tahu tangan kita: 'Woy ini tombol timbul, pencet di sini!'. Gua beberapa kali neken tulisan yang gua kira tombol, padahal cuma label biasa."

#### d. Huruf Kaku Monospace (IBM Plex Mono) Buat Jam dan Rupiah
Penggunaan font monospace (font yang jarak antar-hurufnya sama kayak mesin ketik) untuk jam `08:30` dan nominal `Rp1.250.000`.
- **Komentar Jujur:** "Kenapa angka jam sama harganya kaku banget kayak struk belanjaan mini market atau komputer bank jadul tahun 90-an? Angka nolnya kurus-kurus kaku. Di mata orang awam kayak gua, font ginian berasa gak ramah dan bikin capek dibaca kalau deretan angkanya banyak."

#### e. Sinyal Kursi Menipis yang Terlalu Pemalu
Dokumen bilang warna kuning amber cuma muncul kalau kursi tinggal 5 atau waktu bayar sisa 2 menit.
- **Komentar Jujur:** "Tulisan 'Sisa 3 kursi' cuma dikasih tanda segitiga kecil warna kuning pucat di pojok kanan atas. Nyaris gak keliatan! Harusnya kalau tiket promo murah sisa dikit, kasih badge yang agak tegas biar pembeli langsung ngeh dan gak keduluan orang lain."

### Contoh Kalimat Frustrasi Pembeli di Seksi Ini:
> *"Ini mana tombolnya mana tulisannya sih? Layarnya putih semua silau kena lampu, garis kotaknya gak keliatan. Mana harganya warnanya item biasa lagi, gak ada bedanya sama tulisan syarat ketentuan!"*

---

## 5. Pemilihan Kabin & Kursi Pesawat

### Denah Kursi Vertikal Bagus, Tapi Pengalaman Memilihnya Bikin Emosi
Langkah bagus di dokumen ini adalah membuat denah kursi vertikal di HP (bukan digeser horizontal yang bikin frustrasi). Tapi begitu masuk ke detail interaksinya, muncul banyak masalah nyata.

#### a. Denah Pesawat: Mana Depan Mana Belakang?
Denah kursi menampilkan hidung pesawat di atas, baris 1 sampai sekian. Tapi tanda lorong dan fasilitasnya masih minim.
- **Komentar Jujur:** "Gua mau pilih kursi, tapi gua bingung: ini pesawat hadap ke mana? Kursi nomor 1 itu deket kokpit pilot atau deket ekor? Sayap pesawatnya di baris nomor berapa sampai berapa? Gua mau liat pemandangan luar, jangan sampai gua milih kursi jendela eh ternyata ketutup sayap segede gaban sepanjang penerbangan!"

#### b. KEJUTAN FATAL: Mana Kursi Gratis dan Mana Kursi Berbayar?
Di dokumen perancangan, legenda kursi cuma ada: *tersedia, terisi, dipilih, jendela, lorong, pintu darurat*. **SAMA SEKALI TIDAK ADA LEGENDA HARGA KURSI!**
- **Komentar Jujur:** "Loh, loh... ini kursi baris depan (hot seat) atau dekat pintu darurat bayar gak? Harganya berapa? Gratis atau nambah Rp75.000 atau Rp150.000? Masa gua disuruh ngeklik dulu baru tahu harganya? Atau lebih parah lagi: pas di denah kelihatannya gratis, eh pas masuk halaman pembayaran tiba-tiba total belanja gua nambah Rp200.000 gara-gara biaya pilih kursi! Ini jebakan paling dibenci pembeli Indonesia! Tulis dong langsung di atas kursinya: GRATIS atau +Rp50.000!"

#### c. Cara Milih Kursi Buat Rombongan / Keluarga Sangat Menyiksa
Di dokumen tertulis: *"Chip penumpang aktif di atas denah (yang sedang dipilihkan kursinya)"*.
Bayangkan saya beli tiket buat 4 orang (saya, istri, 2 anak).
- **Komentar Jujur:** "Sistemnya ribet banget ya ampun! Gua harus klik nama Istri di bagian atas layar, terus scroll ke bawah cari kursi 15A. Terus scroll lagi ke atas klik nama Anak 1, scroll ke bawah lagi klik kursi 15B. Terus scroll ke atas klik nama Anak 2, scroll ke bawah lagi klik kursi 15C. Terus scroll ke atas klik nama Gua, scroll lagi klik 15D. **Jempol gua pegel bolak-balik scroll atas-bawah empat kali!** Kenapa gak dibikin pintar: begitu nama gua aktif, gua tinggal klik 4 kursi jejeran di denah langsung otomatis masuk berurutan ke 4 penumpang?! Sumpah ini bikin pengen batalin beli!"

#### d. Animasi Tirai Jendela Pesawat Membuka (S8 Window Shade) — Gimmick Paling Tidak Berguna
Di dokumen ada fitur: kalau kita klik kursi jendela (A atau F), ada animasi tirai jendela pesawat naik selama 400 milidetik nampilin awan melayang.
- **Komentar Jujur:** "GUA LAGI MILIH KURSI BUAT MUDIK, BUKAN LAGI MAIN GAME ANAK TK! Ngapain ada animasi tirai jendela kebuka 400 milidetik tiap kali gua klik kursi jendela?! Kalau gua lagi nimbang-nimbang antara kursi 12A, 14A, sama 18F, tiap kali gua pencet kursinya tirainya ngebuka-nutup terus? Lama-lama bikin HP panas dan bikin emosi jiwa! Hapus aja, gak ada gunanya sama sekali!"

#### e. Di Mana Letak Toilet dan Dapur (Galley)?
Denah tidak memperlihatkan ikon toilet dan dapur pramugari dengan jelas.
- **Komentar Jujur:** "Tolong kasih tanda toilet yang jelas di denah! Gua bawa anak kecil, pantang banget duduk jauh dari toilet. Tapi sebaliknya, orang dewasa gak mau duduk di baris paling belakang persis nempel dinding toilet karena bau dan kursinya gak bisa direbahkan. Jangan sembunyiin info posisi toilet!"

### Contoh Kalimat Frustrasi Pembeli di Seksi Ini:
> *"Gila ya, mau milih kursi buat sekeluarga doang bolak-balik scroll layar atas-bawah kayak main yoyo. Terus ini kursi deket pintu darurat bayar apa gratis sih? Gak ada harganya sama sekali di denah, ngeri tiba-tiba dipalak pas checkout!"*

---

## 6. Checkout & Pembayaran

### Momen Paling Sensitif: Uang Keluar, Jangan Ada Tipu-tipu dan Jangan Ada Hiasan!
Tahap pembayaran adalah penentu hidup-mati sebuah platform tiket. Kalau di sini ada rasa curiga atau ribet sedikit saja, pembeli pasti langsung tutup web dan pindah ke platform lain.

#### a. Pemaksaan NIK 16 Digit yang Kaku dan Menyusahkan
Di form penumpang, ada input NIK dengan format 4-4-4-4 yang wajib diisi untuk penerbangan domestik.
- **Komentar Jujur:** "Gua lagi pesen tiket buru-buru di jalan buat gua, temen kantor, sama anak gua. Gua hafal NIK gua sendiri, tapi mana gua hafal 16 digit NIK anak gua atau temen kantor gua saat itu juga?! Kartu Keluarga ada di rumah di dalem lemari! Kenapa gak cukup nama lengkap dan tanggal lahir dulu? Kan NIK bisa diisi nanti pas online check-in beberapa hari sebelum terbang! Kalau dipaksa harus masukin NIK 16 digit sekarang juga dan gak bisa lanjut kalau kosong, ya udah gua batalkan beli dan pindah ke Traveloka atau Tiket.com yang gak maksa NIK di awal!"

#### b. Kemunculan "Biaya Layanan" yang Tiba-tiba di Ringkasan (Hidden Fees!)
Di halaman ringkasan harga tertulis rincian: tarif dasar, biaya layanan, add-on, diskon, total.
- **Komentar Jujur:** "LOH KOK ADA BIAYA LAYANAN RP25.000?! Katanya di halaman depan harga Rp1.250.000 udah bersih termasuk pajak bandara dan asuransi wajib! Pas udah capek-capek ngisi nama dan NIK, pas mau bayar tiba-tiba diselipin biaya layanan. Gua berasa dijebak dan dicurangi! Kalau dari awal ada biaya admin, sebutin dong di depan, jangan pas udah mau bayar baru nongol!"

#### c. Waktu Tunggu 15 Menit: Kenapa Baru Ditahan Pas Halaman Bayar?
Dokumen menulis: *"Kursi ditahan 15 menit SETELAH kamu membuat pesanan (di halaman bayar)."*
Artinya, selama pembeli mengisi formulir penumpang, memilih kursi, dan memilih bagasi (Langkah 1, 2, 3), **kursi belum di-lock sama sekali!**
- **Komentar Jujur:** "Ini bahaya banget! Gua butuh waktu 8 menit buat nelpon istri nanyain nama lengkap anak dan nyocokin nomor identitas. Pas gua klik 'Buat Pesanan', tiba-tiba muncul error 'Maaf kursi sudah habis diambil orang lain'. Sakit hatinya minta ampun! Harusnya kursi udah ditahan (dikasih timer) begitu kita selesai pilih kursi di Langkah 2, bukan nunggu masuk halaman bayar!"

#### d. Pembayaran QRIS di Layar HP yang Buntung
Di halaman bayar ada pilihan QRIS dengan gambar kode QR statis.
- **Komentar Jujur:** "Halo perancang sistem, pernah gak belanja pakai HP sendiri?! Kalau gua buka web 1Tiket di browser Chrome HP gua, terus di layar muncul gambar QR code, **GIMANA CARA GUA NGESCAN QR ITU PAKAI HP YANG SAMA?!** Masa gua harus minjem HP orang yang lewat di jalan buat motoin layar HP gua terus baru gua scan?! Kasih tombol dong: **'Simpan Gambar QR ke Galeri'** atau tombol langsung buka aplikasi BCA/GoPay/ShopeePay! Kalau cuma dipajang gambar QR mentah di layar HP, transaksi pasti macet dan batal beli!"

#### e. Animasi Pesawat Lepas Landas 2,4 Detik Setelah Bayar (S5 Takeoff)
Begitu pembayaran berhasil, sistem memutar animasi perayaan selama 2,4 detik: kartu menyusut jadi landasan pacu, lampu landasan kelap-kelip nyala berurutan, pesawat lari dan terbang lepas landas ke udara menembus awan, baru masuk ke e-tiket.
- **Komentar Jujur:** "WOY! Duit tabungan gua baru aja kepotong Rp4 juta dari rekening! Di detik itu, jantung pembeli lagi deg-degan parah: *'Uang gua masuk gak? Tiket gua beneran udah terbit belum?'* Yang pengen gua liat detik itu juga adalah tulisan gede warna hijau: **'PEMBAYARAN LUNAS. KODE BOOKING: ABC123'**! Bukan malah dipaksa nonton kartun pesawat lepas landas selama 2,4 detik kelap-kelip! Katanya bisa di-skip pakai klik atau tombol Esc di keyboard, tapi di layar HP orang yang lagi panik mana kepikiran nyari tombol skip! Jangan ajak pembeli nonton film animasi saat mereka lagi butuh kepastian uang mereka selamat!"

### Contoh Kalimat Frustrasi Pembeli di Seksi Ini:
> *"Loh, QRIS-nya cuma gambar begini di layar HP gua? Gimana cara bayarnya coba, masa gua scan layar sendiri? Terus pas duit kepotong malah muncul kartun pesawat terbang kelap-kelip, e-tiketnya mana woy?! Bikin jantungan aja!"*

---

## 7. Rangkuman Titik Friksi Fatal Pemicu Batal Beli (Cart Abandonment)

Berikut adalah daftar titik friksi paling rawan yang berpotensi besar membuat pembeli langsung menutup web (drop-off) dan kabur ke kompetitor:

| No | Titik Friksi (Friction Point) | Letak Alur | Reaksi Emosional Pembeli | Akibat Fatal (Kenapa Batal Beli) |
|---|---|---|---|---|
| **1** | **Wajib NIK 16 digit di awal untuk semua penumpang** | Data Penumpang (Langkah 1) | *"Gua gak bawa KK di jalan, mana hafal NIK anak gua!"* | **Pembeli batal beli seketika** karena tidak bisa melewati formulir tanpa data identitas lengkap keluarga/teman. |
| **2** | **Ketiadaan info harga pada denah kursi** | Pilih Kursi (Langkah 2) | *"Ini kursi bayar gak? Kok gak ada nominalnya? Ngeri dipalak!"* | Ragu-ragu memilih, takut terjebak biaya tambahan tersembunyi, atau memilih lewati kursi lalu kecewa dapat kursi terpisah. |
| **3** | **Biaya layanan siluman baru nongol di ringkasan** | Ringkasan (Langkah 3) | *"Katanya di depan udah bersih include pajak, kok ada biaya siluman Rp25.000?!"* | **Rasa dikhianati/ditipu (trust broken)**. Pembeli online Indonesia sangat alergi dengan *drip pricing* (biaya yang dicicil belakangan). |
| **4** | **Transisi layar ketutup awan putih (840ms)** | Ganti Halaman (Antar Langkah) | *"Loh layarnya nge-freeze putih? Sinyal gua ilang apa webnya error?"* | Pengguna mengira aplikasi hang, lalu menekan tombol *Back* atau *Refresh* berulang kali yang membuat sesi belanja rusak. |
| **5** | **QRIS di mobile web tanpa tombol simpan / intent bank** | Halaman Pembayaran (Langkah 4) | *"Gimana cara gua scan QR ini di HP gua sendiri? Gila apa!"* | Transaksi macet total karena pengguna tidak bisa menyelesaikan pembayaran dari perangkat yang sama sampai timer habis. |
| **6** | **Kursi belum di-lock selama isi form (15 menit baru di bayar)** | Langkah 1 s/d Langkah 3 | *"Capek-capek gua ngetik nama 4 orang 10 menit, pas mau bayar dibilang kursi habis!"* | **Kemarahan puncak**. Pengguna kapok dan bersumpah tidak akan pernah mau membuka web 1Tiket lagi seumur hidup. |

---

## 8. Kesimpulan & Pesan dari Pembeli

Dokumen perancangan `design-v2.md` punya banyak ide visual yang puitis dan keren kalau dipresentasikan di hadapan dewan juri lomba desain grafis: tema langit, awan kumulus 3 lapis, istilah *Climb-Ground-Cruise*, sampai animasi lepas landas.

Tapi tolong ingat: **PEMBELI TIKET PESAWAT BUKAN PENONTON FESTIVAL SENI DIGITAL.**

Kami adalah orang-orang yang:
1. **Lagi mau keluar uang banyak**, jadi kami butuh transparansi 100% sejak detik pertama (tampilkan total harga sekeluarga, jangan sembunyikan biaya layanan, cantumkan harga kursi langsung di denah).
2. **Sering memesan dalam kondisi terburu-buru dan sinyal pas-pasan**, jadi kami butuh formulir yang fleksibel (jangan paksa NIK anak di awal jika belum check-in, permudah pemilihan kursi rombongan).
3. **Mencari kepastian, bukan atraksi**, jadi pangkas semua animasi yang bikin bingung atau memperlambat (hilangkan tirai jendela pesawat ngebuka, hilangkan awan putih yang nutup layar hampir sedetik, hilangkan selebrasi pesawat 2,4 detik saat pembayaran selesai, dan sediakan cara bayar QRIS yang masuk akal di HP).

Kalau masukan-masukan manusiawi ini tidak diperbaiki sebelum tim developer mulai menulis kode, saya berani jamin web ini hanya akan jadi pajangan cantik yang dipuji sesama desainer, tapi ditinggalkan oleh para pembeli tiket di dunia nyata.
