import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { api } from '../api/client';
import { useBooking } from '../context/BookingContext';
import RunwayStepper from '../components/aviation/RunwayStepper';
import PriceBar from '../components/PriceBar';
import FlightAddonsSection from '../components/FlightAddonsSection';
import AirlineLogo from '../components/AirlineLogo';
import {
    Plane,
    Calendar,
    Clock,
    User,
    Mail,
    ShieldCheck,
    ArrowRight,
    ArrowLeft,
    AlertCircle,
    CreditCard,
    Tag,
    Check,
    Repeat,
    X,
    ChevronDown,
    ChevronUp
} from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

export default function SummaryPage() {
    const {
        selectedFlight,
        returnFlight,
        passengers,
        contact,
        setCurrentBooking,
        appliedVoucher,
        setAppliedVoucher,
        addons,
        setAddons,
    } = useBooking();
    const navigate = useNavigate();

    const [voucherInput, setVoucherInput] = useState('');
    const [voucherLoading, setVoucherLoading] = useState(false);
    const [voucherError, setVoucherError] = useState('');
    const [voucherSuccess, setVoucherSuccess] = useState('');

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [mobileBreakdownOpen, setMobileBreakdownOpen] = useState(false);

    if (!selectedFlight) {
        return <Navigate to="/cari" replace />;
    }

    const isRoundTrip = !!returnFlight;
    const passengerCount = passengers.length;
    const unitPrice = selectedFlight.price || 0;
    const outboundTicketTotal = unitPrice * passengerCount;
    const returnTicketTotal = isRoundTrip ? (returnFlight.price || 0) * passengerCount : 0;
    const baseTicketTotal = outboundTicketTotal + returnTicketTotal;
    const adminFee = 5000;

    // Calculate addons total
    let baggageCost = 0;
    if (addons.baggage_kg === 10) baggageCost = 120000;
    else if (addons.baggage_kg === 20) baggageCost = 230000;
    else if (addons.baggage_kg === 30) baggageCost = 340000;

    const mealsCost = (addons.meals || []).reduce((acc, m) => acc + (m.price || 0), 0);
    const insuranceCost = addons.insurance ? (35000 * passengerCount) : 0;
    const addonsTotal = baggageCost + mealsCost + insuranceCost;

    const discountAmount = appliedVoucher ? appliedVoucher.discount_amount : 0;
    const totalAmount = Math.max(0, baseTicketTotal + adminFee + addonsTotal - discountAmount);

    const handleApplyVoucher = async (e) => {
        if (e) e.preventDefault();
        setVoucherError('');
        setVoucherSuccess('');

        if (!voucherInput.trim()) {
            setVoucherError('Masukkan kode voucher.');
            return;
        }

        setVoucherLoading(true);
        try {
            const res = await api.validateVoucher(voucherInput.trim(), baseTicketTotal);
            setAppliedVoucher(res.voucher);
            setVoucherSuccess(res.message);
        } catch (err) {
            setAppliedVoucher(null);
            setVoucherError(err.message || 'Kode voucher tidak valid.');
        } finally {
            setVoucherLoading(false);
        }
    };

    const handleRemoveVoucher = () => {
        setAppliedVoucher(null);
        setVoucherInput('');
        setVoucherSuccess('');
        setVoucherError('');
    };

    const handleApplySpecificVoucher = async (code) => {
        setVoucherInput(code);
        setVoucherError('');
        setVoucherSuccess('');
        setVoucherLoading(true);
        try {
            const res = await api.validateVoucher(code, baseTicketTotal);
            setAppliedVoucher(res.voucher);
            setVoucherSuccess(res.message);
        } catch (err) {
            setAppliedVoucher(null);
            setVoucherError(err.message || 'Kode voucher tidak valid.');
        } finally {
            setVoucherLoading(false);
        }
    };

    const handleCreateBooking = async () => {
        setSubmitting(true);
        setError('');

        const payload = {
            flight_id: selectedFlight.id,
            cabin_class: selectedFlight.cabin || 'economy',
            trip_type: isRoundTrip ? 'round_trip' : 'one_way',
            return_flight_id: returnFlight ? returnFlight.id : null,
            return_cabin_class: returnFlight ? (returnFlight.cabin || selectedFlight.cabin) : null,
            contact_name: contact.name,
            contact_email: contact.email,
            contact_phone: contact.phone,
            voucher_code: appliedVoucher?.code || null,
            addons: {
                baggage_kg: addons.baggage_kg,
                meals: addons.meals,
                insurance: addons.insurance,
            },
            passengers: passengers.map((p) => ({
                title: p.title || 'Tn',
                full_name: p.full_name,
                id_number: p.id_number || null,
                is_mononym: !!p.is_mononym,
                seat_number: p.seat_number || null,
                return_seat_number: p.return_seat_number || null,
            })),
        };

        try {
            const res = await api.createBooking(payload);
            setCurrentBooking(res.booking);
            navigate(`/bayar/${res.booking.booking_code}`);
        } catch (err) {
            setError(err.message || 'Gagal membuat pesanan. Silakan coba kembali.');
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-cloud-50 pb-32">
            <RunwayStepper currentStep={3} />

            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8">
                <div className="flex items-center justify-between mb-6">
                    <button
                        type="button"
                        onClick={() => navigate('/pesan/kursi')}
                        className="flex items-center gap-1.5 text-xs font-bold text-cloud-600 hover:text-sky-950 transition-colors cursor-pointer"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Kembali ke Pilih Kursi
                    </button>
                    <span className="text-xs font-mono font-bold text-cloud-600">
                        Langkah 3 dari 4
                    </span>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-stop-bg border border-stop/30 text-stop text-sm font-semibold rounded-2xl flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left Column: Flight Details, Passengers, Contact & Addons */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* 1. Flight Outbound Details */}
                        <div className="bg-cloud-0 rounded-2xl p-5 sm:p-6 border border-cloud-200 shadow-card space-y-4">
                            <div className="flex items-center justify-between pb-3 border-b border-cloud-100">
                                <div className="flex items-center gap-2.5">
                                    <AirlineLogo airline={selectedFlight.airline} size="sm" />
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-sky-600 uppercase">
                                                {isRoundTrip ? 'Penerbangan Pergi' : 'Penerbangan'}
                                            </span>
                                            <span className="text-cloud-300">/</span>
                                            <h3 className="font-bold text-sm text-sky-950">
                                                {selectedFlight.airline?.name}
                                            </h3>
                                        </div>
                                        <p className="font-mono text-xs text-cloud-600">
                                            {selectedFlight.flight_number} - Kelas {selectedFlight.cabin === 'business' ? 'Bisnis' : 'Ekonomi'}
                                        </p>
                                    </div>
                                </div>
                                <span className="font-mono text-xs font-bold px-3 py-1 bg-sky-50 text-sky-900 border border-sky-200 rounded-lg">
                                    Langsung
                                </span>
                            </div>

                            <div className="grid grid-cols-7 items-center gap-2 pt-2">
                                <div className="col-span-2">
                                    <span className="font-mono text-2xl font-black text-sky-950">
                                        {selectedFlight.local_departure_time}
                                    </span>
                                    <p className="font-mono text-xs font-bold text-sky-950 mt-0.5">
                                        {selectedFlight.origin?.iata_code}
                                    </p>
                                    <p className="text-xs text-cloud-600 truncate">
                                        {selectedFlight.origin?.city}
                                    </p>
                                </div>

                                <div className="col-span-3 text-center">
                                    <span className="text-[11px] font-semibold text-cloud-600 block mb-1 font-mono">
                                        {Math.floor(selectedFlight.duration_minutes / 60)}j {selectedFlight.duration_minutes % 60}m
                                    </span>
                                    <div className="flex items-center justify-center gap-1 text-sky-600">
                                        <div className="w-12 h-0.5 border-b border-dashed border-cloud-300" />
                                        <Plane className="w-3.5 h-3.5 fill-current" />
                                        <div className="w-12 h-0.5 border-b border-dashed border-cloud-300" />
                                    </div>
                                </div>

                                <div className="col-span-2 text-right">
                                    <span className="font-mono text-2xl font-black text-sky-950">
                                        {selectedFlight.local_arrival_time}
                                    </span>
                                    <p className="font-mono text-xs font-bold text-sky-950 mt-0.5">
                                        {selectedFlight.destination?.iata_code}
                                    </p>
                                    <p className="text-xs text-cloud-600 truncate">
                                        {selectedFlight.destination?.city}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* 2. Flight Return Details (if round trip) */}
                        {isRoundTrip && returnFlight && (
                            <div className="bg-cloud-0 rounded-2xl p-5 sm:p-6 border border-cloud-200 shadow-card space-y-4">
                                <div className="flex items-center justify-between pb-3 border-b border-cloud-100">
                                    <div className="flex items-center gap-2.5">
                                        <AirlineLogo airline={returnFlight.airline} size="sm" />
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-bold text-go uppercase">
                                                    Penerbangan Pulang
                                                </span>
                                                <span className="text-cloud-300">/</span>
                                                <h3 className="font-bold text-sm text-sky-950">
                                                    {returnFlight.airline?.name}
                                                </h3>
                                            </div>
                                            <p className="font-mono text-xs text-cloud-600">
                                                {returnFlight.flight_number} - Kelas {returnFlight.cabin === 'business' ? 'Bisnis' : 'Ekonomi'}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="font-mono text-xs font-bold px-3 py-1 bg-go-bg text-go border border-go/20 rounded-lg">
                                        Langsung
                                    </span>
                                </div>

                                <div className="grid grid-cols-7 items-center gap-2 pt-2">
                                    <div className="col-span-2">
                                        <span className="font-mono text-2xl font-black text-sky-950">
                                            {returnFlight.local_departure_time}
                                        </span>
                                        <p className="font-mono text-xs font-bold text-sky-950 mt-0.5">
                                            {returnFlight.origin?.iata_code}
                                        </p>
                                        <p className="text-xs text-cloud-600 truncate">
                                            {returnFlight.origin?.city}
                                        </p>
                                    </div>

                                    <div className="col-span-3 text-center">
                                        <span className="text-[11px] font-semibold text-cloud-600 block mb-1 font-mono">
                                            {Math.floor(returnFlight.duration_minutes / 60)}j {returnFlight.duration_minutes % 60}m
                                        </span>
                                        <div className="flex items-center justify-center gap-1 text-go">
                                            <div className="w-12 h-0.5 border-b border-dashed border-cloud-300" />
                                            <Plane className="w-3.5 h-3.5 fill-current" />
                                            <div className="w-12 h-0.5 border-b border-dashed border-cloud-300" />
                                        </div>
                                    </div>

                                    <div className="col-span-2 text-right">
                                        <span className="font-mono text-2xl font-black text-sky-950">
                                            {returnFlight.local_arrival_time}
                                        </span>
                                        <p className="font-mono text-xs font-bold text-sky-950 mt-0.5">
                                            {returnFlight.destination?.iata_code}
                                        </p>
                                        <p className="text-xs text-cloud-600 truncate">
                                            {returnFlight.destination?.city}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 3. Passenger List & Seats Summary */}
                        <div className="bg-cloud-0 rounded-2xl p-5 sm:p-6 border border-cloud-200 shadow-card">
                            <h3 className="font-bold text-sm text-sky-950 mb-3 pb-2 border-b border-cloud-100 flex items-center justify-between">
                                <span>Daftar Penumpang & Kursi</span>
                                <span className="font-mono text-xs font-normal text-cloud-600">
                                    {passengerCount} Orang
                                </span>
                            </h3>

                            <div className="divide-y divide-cloud-100">
                                {passengers.map((p, idx) => (
                                    <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-[10px]">
                                                {idx + 1}
                                            </div>
                                            <div>
                                                <p className="font-bold text-sky-950">
                                                    {p.title}. {p.full_name}
                                                    {p.is_mononym && (
                                                        <span className="ml-1 text-[10px] bg-sky-50 text-sky-700 px-1.5 py-0.2 rounded border border-sky-200 font-normal">
                                                            Mononim
                                                        </span>
                                                    )}
                                                </p>
                                                <p className="text-[11px] text-cloud-600 font-mono">
                                                    {p.id_number ? `NIK: ${p.id_number}` : 'NIK: Dilengkapi saat check-in'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <div className="flex items-center gap-1.5 justify-end">
                                                <span className="text-[11px] text-cloud-600">Kursi Pergi:</span>
                                                <span className="font-mono font-bold text-sky-950 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded">
                                                    {p.seat_number || 'Acak'}
                                                </span>
                                            </div>
                                            {isRoundTrip && (
                                                <div className="flex items-center gap-1.5 justify-end mt-1">
                                                    <span className="text-[11px] text-cloud-600">Kursi Pulang:</span>
                                                    <span className="font-mono font-bold text-go bg-go-bg border border-go/20 px-2 py-0.5 rounded">
                                                        {p.return_seat_number || 'Acak'}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 4. Contact Details Summary */}
                        <div className="bg-cloud-0 rounded-2xl p-5 sm:p-6 border border-cloud-200 shadow-card">
                            <h3 className="font-bold text-sm text-sky-950 mb-3 pb-2 border-b border-cloud-100">
                                Kontak Pemesan (E-Ticket Penerima)
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                                <div>
                                    <span className="text-cloud-600 block mb-0.5">Nama Pemesan</span>
                                    <span className="font-bold text-sky-950">{contact.name || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-cloud-600 block mb-0.5">Email</span>
                                    <span className="font-bold text-sky-950 font-mono">{contact.email || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-cloud-600 block mb-0.5">Nomor Telepon</span>
                                    <span className="font-bold text-sky-950 font-mono">{contact.phone || '-'}</span>
                                </div>
                            </div>
                        </div>

                        {/* 5. Add-ons Section */}
                        <FlightAddonsSection
                            addons={addons}
                            onChange={setAddons}
                            passengerCount={passengerCount}
                        />
                    </div>

                    {/* Right Sticky Column: Price Breakdown & Payment CTA */}
                    <div className="lg:col-span-4 sticky top-24 space-y-4">
                        <div className="bg-cloud-0 rounded-2xl p-5 sm:p-6 border border-cloud-200 shadow-card space-y-5">
                            <h3 className="font-bold text-sm text-sky-950 pb-3 border-b border-cloud-100">
                                Rincian Pembayaran
                            </h3>

                            {/* Voucher Input */}
                            <div>
                                <label className="block text-xs font-bold text-cloud-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                                    <Tag className="w-3.5 h-3.5 text-sky-600" />
                                    Kode Kupon Diskon
                                </label>

                                {appliedVoucher ? (
                                    <div className="flex items-center justify-between p-3 bg-go-bg border border-go/20 rounded-xl">
                                        <div>
                                            <span className="text-xs font-mono font-bold text-go block">
                                                {appliedVoucher.code} ({appliedVoucher.name})
                                            </span>
                                            <span className="text-[11px] text-go">
                                                Hemat {formatRupiah(appliedVoucher.discount_amount)}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleRemoveVoucher}
                                            className="text-xs text-stop hover:underline font-semibold cursor-pointer"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleApplyVoucher} className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="Contoh: LIBURANSERU"
                                            value={voucherInput}
                                            onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                                            className="flex-1 px-3 py-2 text-xs font-mono font-bold bg-cloud-50 border border-cloud-300 rounded-xl focus:border-sky-600 focus:outline-none"
                                        />
                                        <button
                                            type="submit"
                                            disabled={voucherLoading}
                                            className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                                        >
                                            {voucherLoading ? 'Cek...' : 'Terapkan'}
                                        </button>
                                    </form>
                                )}

                                {/* Quick Voucher Chips */}
                                {!appliedVoucher && (
                                    <div className="mt-2.5">
                                        <span className="text-[10px] font-bold text-cloud-600 uppercase tracking-wider block mb-1">
                                            Kupon Siap Pakai:
                                        </span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {[
                                                { code: 'LIBURANSERU', label: '25% OFF' },
                                                { code: 'SATUTIKET', label: 'Hemat 50rb' },
                                                { code: 'TERBANGHEMAT', label: '15% OFF' },
                                            ].map((v) => (
                                                <button
                                                    key={v.code}
                                                    type="button"
                                                    onClick={() => handleApplySpecificVoucher(v.code)}
                                                    className="px-2 py-0.5 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md text-xs font-semibold text-sky-950 cursor-pointer flex items-center gap-1 transition-colors"
                                                >
                                                    <span className="font-mono font-bold text-sky-600">{v.code}</span>
                                                    <span className="text-[10px] text-cloud-600">({v.label})</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {voucherError && (
                                    <p className="text-[11px] text-stop font-semibold mt-1.5">{voucherError}</p>
                                )}
                                {voucherSuccess && (
                                    <p className="text-[11px] text-go font-semibold mt-1.5">{voucherSuccess}</p>
                                )}
                            </div>

                            {/* Price lines */}
                            <div className="space-y-2.5 text-xs text-cloud-600">
                                <div className="flex items-center justify-between">
                                    <span>Tiket Pergi ({passengerCount}x)</span>
                                    <span className="font-mono font-semibold text-sky-950">
                                        {formatRupiah(outboundTicketTotal)}
                                    </span>
                                </div>

                                {isRoundTrip && (
                                    <div className="flex items-center justify-between">
                                        <span>Tiket Pulang ({passengerCount}x)</span>
                                        <span className="font-mono font-semibold text-sky-950">
                                            {formatRupiah(returnTicketTotal)}
                                        </span>
                                    </div>
                                )}

                                {addonsTotal > 0 && (
                                    <div className="flex items-center justify-between text-sky-700">
                                        <span>Layanan Tambahan (Add-ons)</span>
                                        <span className="font-mono font-semibold">
                                            +{formatRupiah(addonsTotal)}
                                        </span>
                                    </div>
                                )}

                                <div className="flex items-center justify-between">
                                    <span>Biaya Layanan & Administrasi</span>
                                    <span className="font-mono font-semibold text-sky-950">
                                        {formatRupiah(adminFee)}
                                    </span>
                                </div>

                                {discountAmount > 0 && (
                                    <div className="flex items-center justify-between text-go font-bold">
                                        <span>Diskon Kupon</span>
                                        <span className="font-mono">
                                            -{formatRupiah(discountAmount)}
                                        </span>
                                    </div>
                                )}

                                <div className="pt-3 border-t border-cloud-200 flex items-center justify-between text-sm">
                                    <span className="font-bold text-sky-950">Total Pembayaran</span>
                                    <span className="font-mono text-xl font-black text-sky-950">
                                        {formatRupiah(totalAmount)}
                                    </span>
                                </div>
                            </div>

                            {/* CTA Proceed to Payment */}
                            <button
                                type="button"
                                id="btn-proceed-payment"
                                disabled={submitting}
                                onClick={handleCreateBooking}
                                className="w-full py-3.5 px-6 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-card transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98"
                            >
                                <CreditCard className="w-4 h-4" />
                                <span>{submitting ? 'Memproses Pesanan...' : 'Lanjut ke Pembayaran'}</span>
                            </button>

                            <div className="p-3 bg-sky-25 rounded-xl flex items-center gap-2 text-[11px] text-cloud-600">
                                <ShieldCheck className="w-4 h-4 text-go shrink-0" />
                                <span>Pembayaran aman dengan jaminan reservasi resmi 1Tiket.</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* PriceBar Sticky Component */}
            <PriceBar
                totalAmount={totalAmount}
                itemCount={passengerCount}
                onProceed={handleCreateBooking}
                proceedLabel="Lanjut Bayar"
                submitting={submitting}
                breakdown={{
                    baseFare: baseTicketTotal,
                    pjp2u: 130000 * passengerCount,
                    iwjr: 5000 * passengerCount,
                    ppn11: Math.round(baseTicketTotal * 0.11),
                    serviceFee: adminFee,
                    seatFees: 0,
                    addonsTotal,
                    discountTotal: discountAmount,
                    grandTotal: totalAmount,
                }}
            />
        </div>
    );
}
