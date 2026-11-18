import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import AirplaneLoader from '../components/AirplaneLoader';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { formatRupiah, formatDate } from '../utils/formatters';
import {
    Ticket,
    Calendar,
    Clock,
    Plane,
    CreditCard,
    CheckCircle2,
    XCircle,
    AlertCircle,
    ArrowRight,
    AlertTriangle,
    ShieldCheck,
    Repeat
} from 'lucide-react';

export default function MyBookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all'); // all, pending_payment, paid, expired, cancelled
    const [checkInModalOpen, setCheckInModalOpen] = useState(false);
    const [selectedBookingForCheckIn, setSelectedBookingForCheckIn] = useState(null);
    const [checkInSubmitting, setCheckInSubmitting] = useState(false);
    const [agreeDg, setAgreeDg] = useState(false);
    const { showToast } = useToast();

    const fetchBookings = () => {
        setLoading(true);
        api.getMyBookings()
            .then((data) => setBookings(data))
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const filteredBookings = bookings.filter((b) => {
        if (activeTab === 'all') return true;
        return b.status === activeTab;
    });

    const getStatusBadge = (status, isCheckedIn) => {
        if (status === 'paid') {
            if (isCheckedIn) {
                return (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-go bg-go-bg px-2.5 py-0.5 rounded-full border border-go/20">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Sudah Check-in
                    </span>
                );
            }
            return (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Terbayar
                </span>
            );
        }
        if (status === 'pending_payment') {
            return (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-beacon-ink bg-beacon-bg px-2.5 py-0.5 rounded-full border border-beacon/30">
                    <Clock className="w-3.5 h-3.5 text-beacon" />
                    Menunggu Pembayaran
                </span>
            );
        }
        if (status === 'expired') {
            return (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-cloud-600 bg-cloud-100 px-2.5 py-0.5 rounded-full border border-cloud-200">
                    <XCircle className="w-3.5 h-3.5" />
                    Kedaluwarsa
                </span>
            );
        }
        if (status === 'cancelled') {
            return (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-stop bg-stop-bg px-2.5 py-0.5 rounded-full border border-stop/30">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Dibatalkan
                </span>
            );
        }
        return <Badge variant="neutral">{status}</Badge>;
    };

    const handleOpenCheckIn = (b) => {
        setSelectedBookingForCheckIn(b);
        setAgreeDg(false);
        setCheckInModalOpen(true);
    };

    const handlePerformCheckIn = async () => {
        if (!selectedBookingForCheckIn || !agreeDg) return;
        setCheckInSubmitting(true);
        try {
            await api.checkIn(selectedBookingForCheckIn.booking_code);
            showToast('Check-in online berhasil! Boarding pass kini dapat dicetak.', 'success');
            setCheckInModalOpen(false);
            fetchBookings();
        } catch (err) {
            showToast(err.message || 'Gagal melakukan check-in online.', 'error');
        } finally {
            setCheckInSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-cloud-50 pb-24 font-sans">
            <div className="bg-sky-950 text-white py-10 border-b border-sky-900">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
                    <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight">Tiket Saya</h1>
                    <p className="text-xs sm:text-sm text-sky-200/80 mt-1">
                        Daftar seluruh riwayat pemesanan tiket penerbangan dan layanan check-in online Anda.
                    </p>
                </div>
            </div>

            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8">
                {/* Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 border-b border-cloud-200">
                    {[
                        { id: 'all', label: 'Semua Pesanan' },
                        { id: 'pending_payment', label: 'Menunggu Bayar' },
                        { id: 'paid', label: 'Terbayar & Siap Terbang' },
                        { id: 'expired', label: 'Kedaluwarsa' },
                        { id: 'cancelled', label: 'Dibatalkan' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                                activeTab === tab.id
                                    ? 'bg-sky-600 text-white shadow-2xs'
                                    : 'bg-cloud-0 hover:bg-sky-25 text-cloud-700 border border-cloud-200'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <AirplaneLoader message="Memuat daftar pesanan Anda..." />
                ) : filteredBookings.length === 0 ? (
                    <EmptyState
                        icon={<Ticket className="w-7 h-7" />}
                        title="Belum Ada Tiket Ditemukan"
                        description="Anda belum memiliki riwayat pesanan dengan status yang dipilih. Silakan cari jadwal penerbangan terbaik untuk merencanakan perjalanan."
                        actionLabel="Cari Penerbangan Sekarang"
                        onAction={() => window.location.href = '/'}
                    />
                ) : (
                    <div className="space-y-4">
                        {filteredBookings.map((b) => {
                            const flight = b.flight;
                            const origin = flight?.origin_airport || flight?.originAirport;
                            const dest = flight?.destination_airport || flight?.destinationAirport;
                            const returnFlight = b.return_flight || b.returnFlight;
                            const retOrigin = returnFlight?.origin_airport || returnFlight?.originAirport;
                            const retDest = returnFlight?.destination_airport || returnFlight?.destinationAirport;
                            const isRoundTrip = !!b.return_flight_id;
                            const isCheckedIn = Boolean(b.check_in_at);

                            return (
                                <div
                                    key={b.id}
                                    className="bg-cloud-0 rounded-2xl p-5 sm:p-6 border border-cloud-200 hover:border-sky-300 shadow-card transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
                                >
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2.5 flex-wrap">
                                            {getStatusBadge(b.status, isCheckedIn)}
                                            {isRoundTrip && (
                                                <span className="text-[10px] bg-sky-50 text-sky-800 font-bold px-2 py-0.5 rounded border border-sky-200 uppercase">
                                                    Pulang Pergi
                                                </span>
                                            )}
                                            <span className="font-mono text-xs font-bold text-cloud-600">
                                                PNR: {b.booking_code}
                                            </span>
                                            <span className="text-xs text-cloud-600">
                                                / Dipesan {formatDate(b.created_at)}
                                            </span>
                                            {b.voucher_code && (
                                                <span className="text-[10px] bg-beacon-bg text-beacon-ink font-bold px-2 py-0.5 rounded border border-beacon/30">
                                                    Promo: {b.voucher_code}
                                                </span>
                                            )}
                                        </div>

                                        {/* Routes (Outbound + Optional Return) */}
                                        <div className="space-y-2">
                                            {/* Outbound */}
                                            <div className="flex items-center gap-4">
                                                <div>
                                                    <span className="font-mono text-xl sm:text-2xl font-black text-sky-950">
                                                        {origin?.iata_code}
                                                    </span>
                                                    <p className="text-xs text-cloud-600 font-semibold">{origin?.city}</p>
                                                </div>

                                                <div className="flex flex-col items-center px-2">
                                                    <span className="text-[10px] text-cloud-600 font-semibold">Pergi</span>
                                                    <div className="w-12 h-0.5 border-b border-dashed border-cloud-300 my-0.5" />
                                                    <span className="text-[10px] text-cloud-600 font-mono">
                                                        {flight?.flight_number}
                                                    </span>
                                                </div>

                                                <div>
                                                    <span className="font-mono text-xl sm:text-2xl font-black text-sky-950">
                                                        {dest?.iata_code}
                                                    </span>
                                                    <p className="text-xs text-cloud-600 font-semibold">{dest?.city}</p>
                                                </div>
                                            </div>

                                            {/* Return route if round trip */}
                                            {isRoundTrip && returnFlight && (
                                                <div className="flex items-center gap-4 pt-2 border-t border-cloud-100">
                                                    <div>
                                                        <span className="font-mono text-xl sm:text-2xl font-black text-go">
                                                            {retOrigin?.iata_code}
                                                        </span>
                                                        <p className="text-xs text-cloud-600 font-semibold">{retOrigin?.city}</p>
                                                    </div>

                                                    <div className="flex flex-col items-center px-2">
                                                        <span className="text-[10px] text-go font-bold">Pulang</span>
                                                        <div className="w-12 h-0.5 border-b border-dashed border-cloud-300 my-0.5" />
                                                        <span className="text-[10px] text-cloud-600 font-mono">
                                                            {returnFlight?.flight_number}
                                                        </span>
                                                    </div>

                                                    <div>
                                                        <span className="font-mono text-xl sm:text-2xl font-black text-go">
                                                            {retDest?.iata_code}
                                                        </span>
                                                        <p className="text-xs text-cloud-600 font-semibold">{retDest?.city}</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="text-xs text-cloud-600 flex items-center gap-2 flex-wrap">
                                            <span>{b.passenger_count} Penumpang:</span>
                                            <span className="font-semibold text-sky-950">
                                                {b.passengers?.map((p) => p.full_name).join(', ')}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Action button */}
                                    <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-between md:justify-center border-t md:border-t-0 pt-4 md:pt-0 border-cloud-100 gap-3 shrink-0">
                                        <div>
                                            <span className="text-xs text-cloud-600 block md:text-right font-medium">Total Pembayaran</span>
                                            <span className="font-mono tabular-nums text-xl font-bold text-sky-950">
                                                {formatRupiah(b.total_amount)}
                                            </span>
                                        </div>

                                        {b.status === 'paid' ? (
                                            <div className="flex items-center gap-2 flex-wrap">
                                                {!isCheckedIn ? (
                                                    <button
                                                        type="button"
                                                        id={`btn-checkin-${b.booking_code}`}
                                                        onClick={() => handleOpenCheckIn(b)}
                                                        className="px-3.5 py-1.5 bg-go hover:bg-go/90 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                                                    >
                                                        <ShieldCheck className="w-3.5 h-3.5" />
                                                        <span>Check-in Online</span>
                                                    </button>
                                                ) : (
                                                    <span className="text-[11px] font-bold text-go bg-go-bg px-2.5 py-1 rounded-lg border border-go/20">
                                                        Siap Masuk Gate
                                                    </span>
                                                )}

                                                <Link
                                                    to={`/tiket/${b.booking_code}`}
                                                    id={`btn-ticket-${b.booking_code}`}
                                                    className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-2xs"
                                                >
                                                    <span>Boarding Pass</span>
                                                    <ArrowRight className="w-3.5 h-3.5" />
                                                </Link>
                                            </div>
                                        ) : b.status === 'pending_payment' ? (
                                            <Link
                                                to={`/bayar/${b.booking_code}`}
                                                id={`btn-pay-${b.booking_code}`}
                                                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-card"
                                            >
                                                <span>Bayar Sekarang</span>
                                                <ArrowRight className="w-3.5 h-3.5" />
                                            </Link>
                                        ) : null}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Check-in Modal */}
            <Modal
                isOpen={checkInModalOpen}
                onClose={() => setCheckInModalOpen(false)}
                title="Konfirmasi Check-in Online Penerbangan"
            >
                {selectedBookingForCheckIn && (
                    <div className="space-y-4 font-sans">
                        <div className="p-3.5 bg-cloud-50 rounded-xl border border-cloud-200 space-y-1.5 text-xs">
                            <div className="flex justify-between">
                                <span className="text-cloud-600">Kode Booking (PNR):</span>
                                <span className="font-mono font-bold text-sky-950">{selectedBookingForCheckIn.booking_code}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-cloud-600">Penerbangan:</span>
                                <span className="font-mono font-bold text-sky-950">
                                    {selectedBookingForCheckIn.flight?.airline?.name} ({selectedBookingForCheckIn.flight?.flight_number})
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-cloud-600">Rute:</span>
                                <span className="font-bold text-sky-950">
                                    {selectedBookingForCheckIn.flight?.origin_airport?.city} → {selectedBookingForCheckIn.flight?.destination_airport?.city}
                                </span>
                            </div>
                        </div>

                        {/* Dangerous Goods Declaration */}
                        <div className="p-3.5 bg-beacon-bg rounded-xl border border-beacon/30 text-xs text-beacon-ink space-y-1.5">
                            <div className="flex items-center gap-2 font-bold">
                                <AlertTriangle className="w-4 h-4 text-beacon shrink-0" />
                                <span>Deklarasi Keselamatan Penerbangan</span>
                            </div>
                            <p className="text-[11px] leading-relaxed">
                                Sesuai regulasi Ditjen Perhubungan Udara, penumpang dilarang membawa barang berbahaya (bahan peledak, gas mudah terbakar, cairan korosif, atau powerbank lebih dari 100Wh) ke dalam kabin dan bagasi.
                            </p>
                            <label className="flex items-start gap-2 pt-1.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={agreeDg}
                                    onChange={(e) => setAgreeDg(e.target.checked)}
                                    className="mt-0.5 rounded border-beacon text-sky-600 focus:ring-sky-500"
                                />
                                <span className="text-[11px] font-semibold text-beacon-ink">
                                    Saya menyatakan data penumpang benar dan tidak membawa barang berbahaya yang dilarang.
                                </span>
                            </label>
                        </div>

                        <div className="flex justify-end gap-2.5 pt-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCheckInModalOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                variant="primary"
                                size="sm"
                                disabled={!agreeDg || checkInSubmitting}
                                loading={checkInSubmitting}
                                onClick={handlePerformCheckIn}
                            >
                                Konfirmasi & Terbitkan Boarding Pass
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
