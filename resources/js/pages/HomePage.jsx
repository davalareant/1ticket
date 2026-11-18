import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import FlightTakeoffHero from '../components/FlightTakeoffHero';
import FlightSearchForm from '../components/FlightSearchForm';
import AirlineLogo from '../components/AirlineLogo';
import { useToast } from '../components/ui/Toast';
import { api } from '../api/client';
import { formatRupiah, formatDate } from '../utils/formatters';
import {
    Plane,
    ShieldCheck,
    Zap,
    Ticket,
    Copy,
    Check,
    MapPin,
    Star,
    Sparkles,
    Calendar,
    Headphones,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Lock,
    QrCode,
} from 'lucide-react';

const PROMO_BANNERS = [
    {
        id: 'promo-1',
        title: 'Liburan Seru Nusantara',
        subtitle: 'Diskon 25% penerbangan akhir pekan ke Bali & Labuan Bajo',
        code: 'LIBURANSERU',
        discount: '25% OFF',
        validUntil: '31 Des 2026',
        gradient: 'from-[#0F3C69] via-[#1A66AE] to-[#0A2A4A]',
        badge: 'Paling Populer',
        image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80',
    },
    {
        id: 'promo-2',
        title: 'Spesial Pengguna Baru',
        subtitle: 'Potongan langsung Rp50.000 untuk transaksi pertama di 1Tiket',
        code: 'SATUTIKET',
        discount: 'POTONGAN Rp50.000',
        validUntil: 'Sepanjang Tahun',
        gradient: 'from-[#1A66AE] via-[#246DB0] to-[#0F3C69]',
        badge: 'Pengguna Baru',
        image: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=600&q=80',
    },
    {
        id: 'promo-3',
        title: 'Terbang Hemat Domestik',
        subtitle: 'Hemat 15% untuk seluruh jadwal maskapai partner ke pulau Jawa & Sumatra',
        code: 'TERBANGHEMAT',
        discount: '15% OFF',
        validUntil: 'Terbatas Hari Ini',
        gradient: 'from-[#0A2A4A] via-[#1A66AE] to-[#246DB0]',
        badge: 'Kupon Harian',
        image: 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=600&q=80',
    },
];

const POPULAR_DESTINATIONS = [
    {
        name: 'Bali (Denpasar)',
        iata: 'DPS',
        province: 'Bali',
        airportName: 'Bandara Internasional I Gusti Ngurah Rai',
        tagline: 'Pantai Kelingking & Eksotisme Budaya Dewata',
        flightTime: '1j 50m',
        price: 'Rp850.000',
        tags: ['Pantai', 'Sunset', 'Budaya'],
        image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Labuan Bajo',
        iata: 'LBJ',
        province: 'Nusa Tenggara Timur',
        airportName: 'Bandara Komodo',
        tagline: 'Pulau Padar & Satwa Purba Komodo Eksotis',
        flightTime: '2j 25m',
        price: 'Rp1.450.000',
        tags: ['Komodo', 'Pulau Padar', 'Diving'],
        image: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Yogyakarta',
        iata: 'YIA',
        province: 'DI Yogyakarta',
        airportName: 'Bandara Yogyakarta International',
        tagline: 'Kemegahan Borobudur & Hangatnya Malioboro',
        flightTime: '1j 10m',
        price: 'Rp620.000',
        tags: ['Borobudur', 'Malioboro', 'Kuliner'],
        image: 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Lombok',
        iata: 'LOP',
        province: 'Nusa Tenggara Barat',
        airportName: 'Bandara Internasional Lombok Praya',
        tagline: 'Keindahan Gili Trawangan & Pantai Pink Surgawi',
        flightTime: '2j 00m',
        price: 'Rp780.000',
        tags: ['Gili Trawangan', 'Rinjani', 'Pantai Pink'],
        image: 'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Medan',
        iata: 'KNO',
        province: 'Sumatra Utara',
        airportName: 'Bandara Internasional Kualanamu',
        tagline: 'Panorama Megah Danau Toba & Surga Kuliner',
        flightTime: '2j 15m',
        price: 'Rp890.000',
        tags: ['Danau Toba', 'Samosir', 'Kuliner'],
        image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Makassar',
        iata: 'UPG',
        province: 'Sulawesi Selatan',
        airportName: 'Bandara Internasional Sultan Hasanuddin',
        tagline: 'Sunset Pantai Losari & Tebing Karst Rammang',
        flightTime: '2j 20m',
        price: 'Rp950.000',
        tags: ['Pantai Losari', 'Karst Rammang', 'Kuliner'],
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    },
];

const AIRLINE_PARTNERS = [
    {
        name: 'Garuda Indonesia',
        code: 'GA',
        type: 'The Airline of Indonesia',
        tier: 'Full Service',
        fleet: 'Boeing 737-800 & A330',
        note: 'Keramahan bintang 5 khas Indonesia dengan kabin premium dan bagasi cuma-cuma.',
        perks: ['Bagasi Tercatat 20 kg', 'Makanan & Minuman Gratis', 'Hiburan Layar Sentuh'],
    },
    {
        name: 'Citilink',
        code: 'QG',
        type: 'Better Fly Citilink',
        tier: 'Modern LCC',
        fleet: 'Airbus A320-200 NEO',
        note: 'Penerbangan praktis, nyaman, dan tepat waktu untuk perjalanan bisnis dan keluarga.',
        perks: ['Bagasi Tercatat 20 kg', 'Kabin Bersih & Nyaman', 'Ketepatan Waktu Tinggi'],
    },
    {
        name: 'Batik Air',
        code: 'ID',
        type: 'Menerbangkan Indonesia',
        tier: 'Premium Carrier',
        fleet: 'Boeing 737 & Airbus A320',
        note: 'Kenyamanan penerbangan premium dengan sentuhan budaya nusantara dan legroom lapang.',
        perks: ['Bagasi Tercatat 20 kg', 'Snack & Minuman Hangat', 'Jarak Antar Kursi Luas'],
    },
    {
        name: 'Lion Air',
        code: 'JT',
        type: 'We Make People Fly',
        tier: 'Budget Carrier',
        fleet: 'Boeing 737-900ER & MAX',
        note: 'Jaringan konektivitas rute penerbangan domestik terluas hingga pelosok Indonesia.',
        perks: ['Jaringan Rute Terluas', 'Pilihan Jadwal Padat', 'Harga Sangat Terjangkau'],
    },
    {
        name: 'AirAsia Indonesia',
        code: 'QZ',
        type: 'Now Everyone Can Fly',
        tier: 'Low Cost Carrier',
        fleet: 'Airbus A320-200',
        note: 'Pelopor penerbangan hemat dengan fleksibilitas pilihan paket add-on perjalanan.',
        perks: ['Tarif Super Hemat', 'Pilihan Add-on Fleksibel', 'Konektivitas ASEAN Luas'],
    },
];

const WHY_US_FEATURES = [
    {
        step: '01',
        title: 'Transparansi Tarif PM 20/2019',
        desc: 'Bebas biaya siluman atau drip pricing di halaman checkout. Seluruh komponen tarif (Tarif Dasar, PJP2U, IWJR, PPN) dipaparkan jujur sejak awal pencarian.',
        bullets: ['Bebas biaya tersembunyi', 'Kalkulasi resmi regulasi Kemenhub', 'Total bayar sama persis rincian awal'],
        tag: 'Regulasi Resmi',
    },
    {
        step: '02',
        title: 'E-Ticket Resmi Terbit Instan',
        desc: 'Setelah pembayaran terverifikasi otomatis, kode PNR dan e-ticket resmi maskapai langsung aktif seketika dan tersimpan rapi di dashboard akun Anda.',
        bullets: ['Kode booking PNR resmi maskapai', 'Boarding Pass & QR Code siap pakai', 'Kirim otomatis ke email terdaftar'],
        tag: 'Penerbitan Cepat',
    },
    {
        step: '03',
        title: 'Grace Period 3 Menit Aman',
        desc: 'Proteksi jeda waktu 3 menit dari sistem perbankan untuk verifikasi transaksi, menjaga alokasi nomor kursi Anda agar tidak dibatalkan sepihak.',
        bullets: ['Anti hangus saat konfirmasi perbankan', 'Status reservasi terupdate real-time', 'Sistem pengaman anti double-booking'],
        tag: 'Proteksi Transaksi',
    },
    {
        step: '04',
        title: 'Bantuan Reservasi & Check-in 24/7',
        desc: 'Tim dukungan operasional siaga 24 jam membantu rincian jadwal, penambahan kuota bagasi, pemilihan kursi, hingga panduan check-in bandara.',
        bullets: ['Siaga kendala penerbangan 24 jam', 'Bantuan pemilihan kursi & bagasi', 'Layanan ramah dan profesional'],
        tag: 'Dukungan Prioritas',
    },
];

export default function HomePage() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [copiedCode, setCopiedCode] = useState(null);
    const [promoList, setPromoList] = useState(PROMO_BANNERS);
    const promoScrollRef = useRef(null);
    const destScrollRef = useRef(null);

    const scrollPromo = (direction) => {
        if (promoScrollRef.current) {
            const scrollAmount = direction === 'left' ? -350 : 350;
            promoScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    const scrollDest = (direction) => {
        if (destScrollRef.current) {
            const scrollAmount = direction === 'left' ? -350 : 350;
            destScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    useEffect(() => {
        api.getActiveVouchers()
            .then((data) => {
                if (data && data.length > 0) {
                    const gradients = [
                        'from-[#0F3C69] via-[#1A66AE] to-[#0A2A4A]',
                        'from-[#1A66AE] via-[#246DB0] to-[#0F3C69]',
                        'from-[#0A2A4A] via-[#1A66AE] to-[#246DB0]',
                    ];
                    const images = [
                        'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80',
                        'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=600&q=80',
                        'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=600&q=80',
                    ];
                    const mapped = data.slice(0, 6).map((v, idx) => ({
                        id: `voucher-${v.id}`,
                        title: v.name,
                        subtitle: v.description || (v.discount_type === 'percent' ? `Diskon ${v.discount_value}% untuk rute domestik` : `Potongan langsung ${formatRupiah(v.discount_value)}`),
                        code: v.code,
                        validUntil: v.expires_at ? formatDate(v.expires_at.slice(0, 10)) : 'Sepanjang Tahun',
                        gradient: gradients[idx % gradients.length],
                        badge: v.discount_type === 'percent' ? `${v.discount_value}% OFF` : 'POTONGAN HARGA',
                        image: images[idx % images.length],
                    }));
                    setPromoList(mapped);
                }
            })
            .catch((err) => console.log('Error loading dynamic vouchers:', err));
    }, []);

    const handleCopyVoucher = (code) => {
        try {
            if (navigator?.clipboard?.writeText) {
                navigator.clipboard.writeText(code).catch(() => {});
            }
        } catch {
            // Ignore
        }
        setCopiedCode(code);
        showToast(`Kupon ${code} berhasil disalin! Siap digunakan saat checkout.`, 'success');
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const handleQuickDest = (destIata) => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dateStr = tomorrow.toISOString().split('T')[0];
        navigate(`/cari?trip=one_way&origin=CGK&destination=${destIata}&date=${dateStr}&passengers=1&cabin=economy`);
    };

    return (
        <div className="min-h-screen flex flex-col overflow-x-hidden">
            {/* Animated Hero Section */}
            <FlightTakeoffHero />

            {/* Flight Search Form */}
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 w-full -mt-6 sm:-mt-10 relative z-20 mb-12">
                <FlightSearchForm />
            </div>

            {/* Section 1: Destinasi Populer / Wisata Favorit (Card Memanjang Ke Bawah & Slider Carousel) */}
            <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-8 w-full" data-scroll>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-3 reveal-on-scroll">
                    <div>
                        <span className="text-xs font-mono font-semibold text-sky-600 uppercase tracking-wider block">
                            Rute Populer
                        </span>
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-sky-950">
                            Destinasi Populer Domestik
                        </h2>
                        <p className="text-xs text-cloud-600 mt-1">
                            Pilihan rute penerbangan paling banyak diminati. Geser kartu untuk melihat seluruh tujuan wisata.
                        </p>
                    </div>

                    {/* Tombol Geser Navigasi Destinasi */}
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                        <button
                            type="button"
                            onClick={() => scrollDest('left')}
                            className="w-9 h-9 rounded-full border border-cloud-200 bg-white hover:bg-sky-50 text-sky-900 shadow-xs flex items-center justify-center transition-all cursor-pointer hover:border-sky-300 active:scale-95"
                            title="Geser destinasi ke kiri"
                            aria-label="Geser Destinasi ke Kiri"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => scrollDest('right')}
                            className="w-9 h-9 rounded-full border border-cloud-200 bg-white hover:bg-sky-50 text-sky-900 shadow-xs flex items-center justify-center transition-all cursor-pointer hover:border-sky-300 active:scale-95"
                            title="Geser destinasi ke kanan"
                            aria-label="Geser Destinasi ke Kanan"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Horizontal Scrollable Destination Carousel (Card Memanjang Ke Bawah) */}
                <div
                    ref={destScrollRef}
                    className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 pt-1 no-scrollbar"
                >
                    {POPULAR_DESTINATIONS.map((dest, idx) => (
                        <div
                            key={dest.iata}
                            onClick={() => handleQuickDest(dest.iata)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    handleQuickDest(dest.iata);
                                }
                            }}
                            role="button"
                            tabIndex={0}
                            aria-label={`Pilih rute ke ${dest.name}, harga mulai dari ${dest.price}`}
                            className={`group w-[285px] sm:w-[320px] shrink-0 snap-start rounded-2xl border border-cloud-200 overflow-hidden bg-cloud-0 shadow-[0_2px_8px_rgba(15,60,105,0.06)] hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between h-[480px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 reveal-on-scroll stagger-${(idx % 6) + 1}`}
                        >
                            {/* Tall Image Header (55% Height) */}
                            <div className="h-60 overflow-hidden relative">
                                <img
                                    src={dest.image}
                                    alt={dest.name}
                                    loading="lazy"
                                    width="320"
                                    height="240"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-sky-950/85 via-sky-950/20 to-transparent" />

                                {/* Top Badges */}
                                <div className="absolute top-3 left-3 bg-sky-950/90 text-white text-[11px] font-mono px-2.5 py-1 rounded-lg flex items-center gap-1.5 border border-white/10">
                                    <span className="font-bold text-sky-300">{dest.iata}</span>
                                    <span className="text-white/85 font-medium">{dest.province}</span>
                                </div>

                                <div className="absolute top-3 right-3 bg-cloud-0 text-sky-950 text-[11px] font-mono px-2.5 py-1 rounded-lg font-semibold shadow-xs">
                                    ✈ {dest.flightTime}
                                </div>

                                {/* Bottom Title on Photo */}
                                <div className="absolute bottom-3 left-3 right-3 text-white">
                                    <span className="text-[10px] uppercase font-mono tracking-wider text-sky-200 block mb-0.5">
                                        Destinasi Pilihan
                                    </span>
                                    <h3 className="font-bold text-lg leading-tight drop-shadow-xs line-clamp-1 group-hover:text-beacon transition-colors">
                                        {dest.name}
                                    </h3>
                                    <p className="text-xs text-sky-100/90 line-clamp-1 mt-0.5">
                                        {dest.tagline}
                                    </p>
                                </div>
                            </div>

                            {/* Body & Perks (45% Height) */}
                            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                                <div className="space-y-2.5">
                                    {/* Topic Hashtags */}
                                    <div className="flex flex-wrap gap-1.5">
                                        {dest.tags?.map((tag, tIdx) => (
                                             <span
                                                key={tIdx}
                                                className="text-[10px] font-medium bg-cloud-100 text-sky-900 px-2 py-0.5 rounded-md"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="flex items-center gap-1.5 text-xs text-cloud-600 font-medium pt-1">
                                        <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                                        <span className="truncate">{dest.airportName || `Bandara ${dest.name}`}</span>
                                    </div>
                                </div>

                                {/* Price Callout & Action */}
                                <div className="pt-3 border-t border-cloud-100 flex items-center justify-between">
                                    <div>
                                        <span className="text-[11px] text-cloud-600 block">Mulai dari</span>
                                        <span className="font-mono font-bold text-base text-sky-950">
                                            {dest.price}
                                        </span>
                                    </div>
                                    <span
                                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-600 group-hover:bg-sky-700 text-white transition-colors flex items-center shadow-xs"
                                    >
                                        <span>Lihat Jadwal</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Section 2: Promo & Kupon Diskon Spesial (Card Format Voucher Tiket Boarding Pass Horizontal) */}
            <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-8 w-full" data-scroll>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-3 reveal-on-scroll">
                    <div>
                        <span className="text-xs font-mono font-semibold text-sky-600 uppercase tracking-wider block">
                            Kupon Diskon
                        </span>
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-sky-950">
                            Kupon & Potongan Harga Tiket
                        </h2>
                        <p className="text-xs text-cloud-600 mt-1">
                            Geser tiket voucher di bawah ini dan salin kuponnya untuk potongan langsung saat reservasi.
                        </p>
                    </div>

                    {/* Tombol Geser Navigasi Carousel */}
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                        <button
                            type="button"
                            onClick={() => scrollPromo('left')}
                            className="w-9 h-9 rounded-full border border-cloud-200 bg-white hover:bg-sky-50 text-sky-900 shadow-xs flex items-center justify-center transition-all cursor-pointer hover:border-sky-300 active:scale-95"
                            title="Geser promo ke kiri"
                            aria-label="Geser Promo ke Kiri"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => scrollPromo('right')}
                            className="w-9 h-9 rounded-full border border-cloud-200 bg-white hover:bg-sky-50 text-sky-900 shadow-xs flex items-center justify-center transition-all cursor-pointer hover:border-sky-300 active:scale-95"
                            title="Geser promo ke kanan"
                            aria-label="Geser Promo ke Kanan"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Horizontal Scrollable Slider Carousel: Boarding Pass Voucher Ticket Format */}
                <div
                    ref={promoScrollRef}
                    className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 pt-1 no-scrollbar"
                >
                    {promoList.map((promo, idx) => {
                        const isCopied = copiedCode === promo.code;
                        return (
                            <div
                                key={promo.id}
                                className={`group w-[360px] sm:w-[440px] shrink-0 snap-start rounded-2xl border border-cloud-200 overflow-hidden bg-cloud-0 shadow-[0_2px_8px_rgba(15,60,105,0.06)] hover:shadow-xl transition-all duration-300 flex h-[190px] relative reveal-on-scroll stagger-${(idx % 4) + 1}`}
                            >
                                {/* Left Wing Stub: Discount Gradient & Badge */}
                                <div className={`w-36 sm:w-40 bg-gradient-to-br ${promo.gradient} text-white p-4 flex flex-col justify-between relative overflow-hidden shrink-0`}>
                                    <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
                                    <div className="absolute -left-6 -bottom-6 w-20 h-20 rounded-full bg-white/5 pointer-events-none" />

                                    <div className="relative z-10">
                                        <span className="text-[10px] font-mono uppercase tracking-wider text-sky-200 block mb-1">
                                            {promo.badge}
                                        </span>
                                        <div className="font-mono font-black text-xl sm:text-2xl tracking-tight text-beacon leading-none drop-shadow-2xs">
                                            {promo.discount || 'DISCOUNT'}
                                        </div>
                                    </div>

                                    <div className="relative z-10">
                                        <span className="text-[10px] text-sky-100/80 block">Berlaku hingga</span>
                                        <span className="text-xs font-mono font-bold text-white block">
                                            {promo.validUntil}
                                        </span>
                                    </div>
                                </div>

                                {/* Perforated Divider with Circular Cutout Notches */}
                                <div className="relative w-0 flex flex-col justify-center items-center shrink-0">
                                    <div className="absolute top-0 bottom-0 w-0 border-r border-dashed border-cloud-300" />
                                    {/* Top Notch */}
                                    <div className="absolute -top-3 w-5 h-5 rounded-full bg-cloud-50 border border-cloud-200 shadow-inner z-20" />
                                    {/* Bottom Notch */}
                                    <div className="absolute -bottom-3 w-5 h-5 rounded-full bg-cloud-50 border border-cloud-200 shadow-inner z-20" />
                                </div>

                                {/* Right Body: Title, Subtitle, Code & Copy Button */}
                                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between bg-cloud-0">
                                    <div>
                                        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-sky-600 uppercase tracking-wider mb-1">
                                            <Ticket className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                                            <span>Voucher 1Tiket</span>
                                        </div>
                                        <h3 className="font-bold text-sm sm:text-base text-sky-950 leading-tight line-clamp-1 group-hover:text-sky-600 transition-colors">
                                            {promo.title}
                                        </h3>
                                        <p className="text-xs text-cloud-600 leading-snug line-clamp-2 mt-1">
                                            {promo.subtitle}
                                        </p>
                                    </div>

                                    {/* Voucher Code Box & Copy Action */}
                                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-cloud-100">
                                        <div className="flex-1 bg-sky-50 border border-dashed border-sky-300 rounded-lg px-2.5 py-1 text-center">
                                            <span className="font-mono font-bold text-xs text-sky-950 tracking-wider block truncate">
                                                {promo.code}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleCopyVoucher(promo.code)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0 ${
                                                isCopied
                                                    ? 'bg-emerald-600 text-white'
                                                    : 'bg-sky-600 hover:bg-sky-700 active:scale-95 text-white'
                                            }`}
                                        >
                                            {isCopied ? (
                                                <>
                                                    <Check className="w-3.5 h-3.5 text-white" />
                                                    <span>Tersalin</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="w-3.5 h-3.5 text-white" />
                                                    <span>Salin</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Section 3: Partner Maskapai Resmi Indonesia (Compact Terminal Lounge Cards) */}
            <section className="bg-cloud-100/60 border-y border-cloud-200/80 py-12 w-full mt-4" data-scroll>
                <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
                    <div className="text-center max-w-xl mx-auto mb-8 reveal-on-scroll">
                        <span className="text-xs font-mono font-semibold text-sky-600 uppercase tracking-wider block mb-1">
                            Mitra Maskapai
                        </span>
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-sky-950">
                            Maskapai Partner Resmi
                        </h2>
                        <p className="text-xs text-cloud-600 mt-1">
                            Seluruh armada partner berstandar keselamatan sipil nasional dengan jaminan kenyamanan terbang.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {AIRLINE_PARTNERS.map((airline, idx) => (
                            <div
                                key={idx}
                                className={`group p-4 sm:p-5 rounded-2xl bg-cloud-0 border border-cloud-200/90 hover:border-sky-400 shadow-[0_2px_8px_rgba(15,60,105,0.04)] hover:shadow-lg transition-all duration-300 flex flex-col justify-between reveal-on-scroll stagger-${(idx % 5) + 1}`}
                            >
                                <div>
                                    {/* Top: Logo & Tier Badge */}
                                    <div className="flex items-center justify-between mb-3 min-h-[40px]">
                                        <div className="flex items-center group-hover:scale-105 transition-transform duration-200 origin-left">
                                            <AirlineLogo code={airline.code} airline={{ name: airline.name }} size="md" />
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider font-mono bg-sky-50 text-sky-700 border border-sky-100 px-2 py-0.5 rounded-full shrink-0">
                                            {airline.tier}
                                        </span>
                                    </div>

                                    {/* Name & Slogan */}
                                    <h4 className="text-sm sm:text-base font-bold text-sky-950 leading-tight mt-1">
                                        {airline.name}
                                    </h4>
                                    <p className="text-[11px] text-sky-600 font-medium italic mt-0.5 mb-2.5">
                                        "{airline.type}"
                                    </p>

                                    {/* Fleet Pill */}
                                    <div className="mb-3">
                                        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-cloud-700 bg-cloud-50 px-2 py-0.5 rounded-md border border-cloud-200/70 truncate max-w-full">
                                            ✈ {airline.fleet}
                                        </span>
                                    </div>

                                    {/* Amenities Checklist */}
                                    <ul className="space-y-1 text-xs text-cloud-600 border-t border-cloud-100 pt-2.5">
                                        {airline.perks?.map((perk, pIdx) => (
                                            <li key={pIdx} className="flex items-center gap-1.5">
                                                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                                <span className="text-[11px]">{perk}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Section 4: Jaminan Layanan & Transparansi 1Tiket (Asymmetrical Bento Trust Grid) */}
            <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-14 w-full" data-scroll>
                <div className="text-center max-w-xl mx-auto mb-10 reveal-on-scroll">
                    <span className="text-xs font-mono font-semibold text-sky-600 uppercase tracking-wider block mb-1">
                        Standar Transparansi
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-sky-950">
                        Transparansi & Kepastian Reservasi
                    </h2>
                    <p className="text-xs text-cloud-600 mt-1">
                        Komitmen penuh perlindungan konsumen sejak memilih jadwal hingga mendarat di destinasi.
                    </p>
                </div>

                {/* Asymmetrical Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {/* Bento Card 1: Transparansi Tarif PM 20/2019 (Hero Bento Card Spanning 2 Columns) */}
                    <div className="lg:col-span-2 p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-cloud-0 via-sky-25/40 to-cloud-0 border border-sky-200 shadow-[0_4px_16px_rgba(15,60,105,0.06)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between reveal-on-scroll stagger-1">
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center">
                            {/* Left Col (3/5): Storytelling & Commitments */}
                            <div className="md:col-span-3 space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                                        <ShieldCheck className="w-5 h-5 text-sky-600" />
                                    </div>
                                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                                        Regulasi Kemenhub PM 20/2019
                                    </span>
                                </div>

                                <h3 className="font-display text-lg sm:text-xl font-bold text-sky-950 leading-tight">
                                    Transparansi Tarif Jujur & Bebas Biaya Siluman
                                </h3>

                                <p className="text-xs text-cloud-600 leading-relaxed">
                                    Bebas tipu muslihat drip pricing di halaman checkout. Seluruh komponen tarif dipaparkan jujur sejak awal pencarian tanpa biaya tambahan terselubung.
                                </p>

                                <ul className="space-y-1.5 text-xs text-sky-900 font-medium pt-1">
                                    <li className="flex items-center gap-2">
                                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                        <span>Bebas biaya tersembunyi saat checkout</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                        <span>Kalkulasi resmi regulasi Kemenhub PM 20/2019</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                        <span>Total bayar sama persis rincian awal</span>
                                    </li>
                                </ul>
                            </div>

                            {/* Right Col (2/5): Live Fare Receipt Box Illustration */}
                            <div className="md:col-span-2 bg-cloud-0 rounded-xl p-4 border border-cloud-200 shadow-2xs space-y-2.5 font-mono">
                                <div className="flex items-center justify-between pb-2 border-b border-cloud-100 text-[11px] text-cloud-600">
                                    <span>SIMULASI RINCIAN</span>
                                    <span className="font-bold text-sky-600">CGK → DPS</span>
                                </div>

                                <div className="space-y-1.5 text-xs">
                                    <div className="flex justify-between text-cloud-600">
                                        <span>Tarif Dasar</span>
                                        <span className="text-sky-950 font-semibold">Rp750.000</span>
                                    </div>
                                    <div className="flex justify-between text-cloud-600">
                                        <span>PJP2U (Airport Tax)</span>
                                        <span className="text-sky-950 font-semibold">Rp130.000</span>
                                    </div>
                                    <div className="flex justify-between text-cloud-600">
                                        <span>Asuransi IWJR</span>
                                        <span className="text-sky-950 font-semibold">Rp5.000</span>
                                    </div>
                                    <div className="flex justify-between text-cloud-600">
                                        <span>PPN 11%</span>
                                        <span className="text-sky-950 font-semibold">Rp82.500</span>
                                    </div>
                                </div>

                                <div className="pt-2 border-t border-cloud-200 flex justify-between items-center text-xs">
                                    <span className="font-bold text-sky-950">Total Bayar:</span>
                                    <span className="font-black text-sm text-sky-600">Rp967.500</span>
                                </div>

                                <div className="text-center pt-1">
                                    <span className="inline-block bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                                        ✓ 0 Biaya Siluman Tambahan
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bento Card 2: E-Ticket Resmi Terbit Instan (1 Column) */}
                    <div className="p-6 rounded-2xl bg-cloud-0 border border-cloud-200 hover:border-sky-300 shadow-[0_2px_8px_rgba(15,60,105,0.06)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between reveal-on-scroll stagger-2">
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                                    <Zap className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                                    Instan 3 Detik
                                </span>
                            </div>

                            <h4 className="font-bold text-base text-sky-950 mb-2 leading-snug">
                                E-Ticket Resmi Terbit Instan
                            </h4>

                            <p className="text-xs text-cloud-600 leading-relaxed mb-4">
                                Setelah pembayaran terverifikasi otomatis, kode PNR dan e-ticket resmi maskapai langsung aktif seketika di dashboard akun Anda.
                            </p>
                        </div>

                        {/* Interactive Boarding Pass Stub Preview */}
                        <div className="bg-sky-50 rounded-xl p-3 border border-dashed border-sky-300 flex items-center justify-between gap-3">
                            <div>
                                <span className="text-[10px] font-mono text-cloud-600 block">KODE BOOKING PNR</span>
                                <span className="font-mono font-bold text-xs text-sky-950">GA-8492X</span>
                            </div>
                            <div className="flex items-center gap-1.5 bg-cloud-0 px-2 py-1 rounded-lg border border-cloud-200 shadow-2xs text-[10px] font-bold text-sky-700">
                                <QrCode className="w-3.5 h-3.5" />
                                <span>QR Siap</span>
                            </div>
                        </div>
                    </div>

                    {/* Bento Card 3: Grace Period 3 Menit Aman (1 Column) */}
                    <div className="p-6 rounded-2xl bg-cloud-0 border border-cloud-200 hover:border-sky-300 shadow-[0_2px_8px_rgba(15,60,105,0.06)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between reveal-on-scroll stagger-3">
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                    <Lock className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                    Proteksi Kursi
                                </span>
                            </div>

                            <h4 className="font-bold text-base text-sky-950 mb-2 leading-snug">
                                Grace Period 3 Menit Aman
                            </h4>

                            <p className="text-xs text-cloud-600 leading-relaxed mb-4">
                                Proteksi jeda waktu 3 menit dari sistem perbankan untuk verifikasi transaksi, menjaga alokasi nomor kursi Anda agar tidak dibatalkan sepihak.
                            </p>
                        </div>

                        {/* Countdown Badge */}
                        <div className="bg-cloud-50 rounded-xl p-3 border border-cloud-200 flex items-center justify-between">
                            <span className="text-xs text-cloud-600">Kunci Alokasi:</span>
                            <div className="flex items-center gap-1.5 font-mono font-bold text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                <Lock className="w-3 h-3 text-emerald-600" />
                                <span>02:59 Terkunci</span>
                            </div>
                        </div>
                    </div>

                    {/* Bento Card 4: Bantuan Reservasi & Check-in 24/7 (2 Columns) */}
                    <div className="lg:col-span-2 p-6 sm:p-7 rounded-2xl bg-cloud-0 border border-cloud-200 hover:border-sky-300 shadow-[0_2px_8px_rgba(15,60,105,0.06)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between reveal-on-scroll stagger-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                                        <Headphones className="w-5 h-5" />
                                    </div>
                                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                                        Dukungan Prioritas
                                    </span>
                                </div>

                                <h4 className="font-bold text-base text-sky-950 leading-tight">
                                    Bantuan Reservasi, Kursi & Check-in 24/7
                                </h4>

                                <p className="text-xs text-cloud-600 max-w-lg leading-relaxed">
                                    Tim operasional siaga 24 jam membantu rincian jadwal, penambahan kuota bagasi, pemilihan nomor kursi, hingga panduan web check-in bandara.
                                </p>
                            </div>

                            <div className="flex sm:flex-col gap-2 shrink-0">
                                <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-xl border border-emerald-200 shadow-2xs">
                                    <Headphones className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Layanan Siaga 24 Jam</span>
                                </div>
                                <div className="flex items-center gap-2 bg-cloud-50 text-sky-900 text-xs font-medium px-3 py-1.5 rounded-xl border border-cloud-200">
                                    <span>✈ Panduan Maskapai</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}