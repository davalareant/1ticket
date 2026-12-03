import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import AdminLayout from '../../components/admin/AdminLayout';
import { Ticket, Search, CheckCircle, Clock, XCircle, AlertTriangle, Eye, X, ShieldCheck } from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';

export default function AdminBookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQ, setSearchQ] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [verifyingCode, setVerifyingCode] = useState(null);

    const loadBookings = async () => {
        setLoading(true);
        try {
            const params = {};
            if (statusFilter) params.status = statusFilter;
            if (searchQ) params.search = searchQ;
            const res = await api.adminGetBookings(params);
            setBookings(res?.data || res || []);
        } catch (err) {
            setError(err.message || 'Gagal memuat data pemesanan.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBookings();
    }, [statusFilter]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        loadBookings();
    };

    const handleVerifyManual = async (bookingCode) => {
        if (!window.confirm(`Konfirmasi pembayaran manual untuk pesanan ${bookingCode}?`)) return;
        setVerifyingCode(bookingCode);
        try {
            await api.adminVerifyBookingManual(bookingCode);
            setSuccessMsg(`Pesanan ${bookingCode} berhasil diverifikasi lunas.`);
            loadBookings();
            setTimeout(() => setSuccessMsg(''), 3000);
        } catch (err) {
            alert(err.message || 'Gagal memverifikasi pembayaran.');
        } finally {
            setVerifyingCode(null);
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-5">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold font-display text-sky-950">
                        Monitoring Pemesanan Tiket Pelanggan
                    </h2>
                    <p className="text-xs text-cloud-600">
                        Pantau status transaksi, manifes penumpang, dan lakukan verifikasi pembayaran manual.
                    </p>
                </div>

                {successMsg && (
                    <div className="p-3 bg-go-bg border border-go/30 text-go text-xs font-semibold rounded-lg flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        <span>{successMsg}</span>
                    </div>
                )}

                {error && (
                    <div className="p-3 bg-stop-bg border border-stop/30 text-stop text-xs font-semibold rounded-lg flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Filter and Search Bar */}
                <div className="bg-cloud-0 p-4 rounded-xl border border-cloud-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-xs">
                    <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1 max-w-md">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-cloud-400" />
                            <input
                                type="text"
                                placeholder="Cari Kode PNR atau Nama Kontak..."
                                value={searchQ}
                                onChange={(e) => setSearchQ(e.target.value)}
                                className="w-full h-9 pl-9 pr-3 text-xs bg-cloud-50 border border-cloud-300 rounded-lg text-sky-950"
                            />
                        </div>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold"
                        >
                            Cari
                        </button>
                    </form>

                    <div className="flex items-center gap-2">
                        <span className="text-xs text-cloud-600 font-medium">Status:</span>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="h-9 px-3 bg-cloud-50 border border-cloud-300 rounded-lg text-xs text-sky-950 font-medium"
                        >
                            <option value="">Semua Status</option>
                            <option value="pending_payment">Menunggu Bayar</option>
                            <option value="paid">Lunas (Paid)</option>
                            <option value="expired">Kedaluwarsa</option>
                            <option value="cancelled">Dibatalkan</option>
                        </select>
                    </div>
                </div>

                {/* Bookings Table */}
                <div className="bg-cloud-0 rounded-xl border border-cloud-200 overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="bg-cloud-50 border-b border-cloud-200 text-cloud-700 font-semibold uppercase font-mono tracking-wider">
                                    <th className="py-3 px-4">Kode PNR</th>
                                    <th className="py-3 px-4">Pemesan</th>
                                    <th className="py-3 px-4">Penerbangan</th>
                                    <th className="py-3 px-4 text-center">Penumpang</th>
                                    <th className="py-3 px-4">Total Biaya</th>
                                    <th className="py-3 px-4 text-center">Status</th>
                                    <th className="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-cloud-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan="7" className="py-8 text-center text-cloud-600">
                                            Memuat riwayat pemesanan...
                                        </td>
                                    </tr>
                                ) : bookings.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="py-8 text-center text-cloud-600">
                                            Tidak ada pesanan ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    bookings.map((b) => {
                                        const isPaid = b.status === 'paid';
                                        const isPending = b.status === 'pending_payment';
                                        const isExpired = b.status === 'expired';
                                        const isCancelled = b.status === 'cancelled';

                                        return (
                                            <tr key={b.id} className="hover:bg-sky-25 transition-colors">
                                                <td className="py-3 px-4 font-mono font-bold text-sky-950">
                                                    {b.booking_code}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className="font-semibold text-sky-950 block">{b.contact_name}</span>
                                                    <span className="text-[11px] text-cloud-600">{b.contact_email}</span>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className="font-mono font-bold text-sky-950 block">
                                                        {b.flight?.flight_number}
                                                    </span>
                                                    <span className="text-cloud-600 text-[11px]">
                                                        {b.flight?.origin?.iata_code || b.flight?.origin_airport?.iata_code} → {b.flight?.destination?.iata_code || b.flight?.destination_airport?.iata_code}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-center font-mono">
                                                    {b.passenger_count} Org
                                                </td>
                                                <td className="py-3 px-4 font-mono font-bold text-sky-950">
                                                    {formatRupiah(b.total_amount)}
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold capitalize inline-block ${
                                                            isPaid
                                                                ? 'bg-go-bg text-go'
                                                                : isPending
                                                                ? 'bg-beacon-bg text-beacon-ink'
                                                                : isCancelled
                                                                ? 'bg-cloud-200 text-cloud-600'
                                                                : 'bg-stop-bg text-stop'
                                                        }`}
                                                    >
                                                        {b.status}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        {isPending && (
                                                            <button
                                                                type="button"
                                                                disabled={verifyingCode === b.booking_code}
                                                                onClick={() => handleVerifyManual(b.booking_code)}
                                                                className="px-2.5 py-1 bg-go hover:bg-go/90 text-white rounded text-[11px] font-semibold transition-colors cursor-pointer"
                                                                title="Verifikasi Lunas Manual"
                                                            >
                                                                {verifyingCode === b.booking_code ? '...' : 'Verifikasi'}
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedBooking(b)}
                                                            className="p-1.5 text-cloud-600 hover:text-sky-600 rounded transition-colors cursor-pointer"
                                                            title="Lihat Detail"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Booking Detail Modal */}
                {selectedBooking && (
                    <div className="fixed inset-0 z-50 bg-sky-950/50 backdrop-blur-xs flex items-center justify-center p-4">
                        <div className="bg-cloud-0 rounded-2xl max-w-lg w-full p-6 border border-cloud-200 shadow-xl max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between pb-3 border-b border-cloud-100 mb-4">
                                <div>
                                    <span className="text-[11px] font-mono text-cloud-600 uppercase">Detail Pesanan</span>
                                    <h3 className="font-bold text-base text-sky-950 font-display">
                                        Kode PNR: {selectedBooking.booking_code}
                                    </h3>
                                </div>
                                <button
                                    onClick={() => setSelectedBooking(null)}
                                    className="text-cloud-400 hover:text-sky-950 p-1"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="space-y-4 text-xs">
                                <div className="p-3 bg-sky-25 rounded-lg border border-cloud-200">
                                    <span className="font-bold text-sky-950 block mb-1">Penerbangan:</span>
                                    <p className="text-cloud-700">
                                        {selectedBooking.flight?.airline?.name} ({selectedBooking.flight?.flight_number}) · Kelas {selectedBooking.cabin_class}
                                    </p>
                                    <p className="text-cloud-600 mt-0.5 font-mono">
                                        {(selectedBooking.flight?.originAirport || selectedBooking.flight?.origin)?.city} ({(selectedBooking.flight?.originAirport || selectedBooking.flight?.origin)?.iata_code}) → {(selectedBooking.flight?.destinationAirport || selectedBooking.flight?.destination)?.city} ({(selectedBooking.flight?.destinationAirport || selectedBooking.flight?.destination)?.iata_code})
                                    </p>
                                </div>

                                <div>
                                    <span className="font-bold text-sky-950 block mb-2">Manifes Penumpang ({selectedBooking.passengers?.length || 0}):</span>
                                    <div className="space-y-1.5">
                                        {(selectedBooking.passengers || []).map((p, idx) => (
                                            <div key={idx} className="p-2.5 bg-cloud-50 rounded-lg border border-cloud-200 flex items-center justify-between">
                                                <div>
                                                    <span className="font-semibold text-sky-950">{p.title}. {p.full_name}</span>
                                                    <span className="text-[11px] text-cloud-600 block">
                                                        NIK: {p.id_number || 'Belum diisi (Online Check-in)'}
                                                    </span>
                                                </div>
                                                <span className="font-mono font-bold text-xs bg-sky-100 text-sky-700 px-2 py-0.5 rounded">
                                                    Kursi: {p.seat_number || 'Auto'}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-cloud-200 space-y-2">
                                    <span className="font-bold text-sky-950 block">Rincian Biaya:</span>
                                    <div className="bg-cloud-50 rounded-lg border border-cloud-200 p-3 space-y-1.5 text-xs">
                                        <div className="flex justify-between text-cloud-700">
                                            <span>
                                                Tiket Pergi ({selectedBooking.passenger_count || selectedBooking.passengers?.length || 1}x @ {formatRupiah(selectedBooking.unit_price || 0)})
                                            </span>
                                            <span className="font-mono font-medium text-sky-950">
                                                {formatRupiah((selectedBooking.unit_price || 0) * (selectedBooking.passenger_count || selectedBooking.passengers?.length || 1))}
                                            </span>
                                        </div>

                                        {Number(selectedBooking.return_unit_price) > 0 && (
                                            <div className="flex justify-between text-cloud-700">
                                                <span>
                                                    Tiket Pulang ({selectedBooking.passenger_count || selectedBooking.passengers?.length || 1}x @ {formatRupiah(selectedBooking.return_unit_price)})
                                                </span>
                                                <span className="font-mono font-medium text-sky-950">
                                                    {formatRupiah(selectedBooking.return_unit_price * (selectedBooking.passenger_count || selectedBooking.passengers?.length || 1))}
                                                </span>
                                            </div>
                                        )}

                                        {Number(selectedBooking.addons_total) > 0 && (
                                            <div className="flex justify-between text-cloud-700">
                                                <span>
                                                    Add-ons{selectedBooking.addons_data?.baggage ? ` (Bagasi ${selectedBooking.addons_data.baggage}kg)` : ''}
                                                    {selectedBooking.addons_data?.insurance ? ' + Asuransi' : ''}
                                                </span>
                                                <span className="font-mono font-medium text-sky-950">
                                                    {formatRupiah(selectedBooking.addons_total)}
                                                </span>
                                            </div>
                                        )}

                                        {Number(selectedBooking.admin_fee) > 0 && (
                                            <div className="flex justify-between text-cloud-700">
                                                <span>Biaya Layanan / Admin</span>
                                                <span className="font-mono font-medium text-sky-950">
                                                    {formatRupiah(selectedBooking.admin_fee)}
                                                </span>
                                            </div>
                                        )}

                                        {Number(selectedBooking.discount_amount) > 0 && (
                                            <div className="flex justify-between text-emerald-700">
                                                <span>
                                                    Diskon Voucher {selectedBooking.voucher_code ? `(${selectedBooking.voucher_code})` : ''}
                                                </span>
                                                <span className="font-mono font-medium">
                                                    -{formatRupiah(selectedBooking.discount_amount)}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="pt-2 flex justify-between items-center text-sm">
                                        <span className="font-semibold text-cloud-700">Total Transaksi:</span>
                                        <span className="font-mono font-bold text-base text-sky-950">{formatRupiah(selectedBooking.total_amount)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

