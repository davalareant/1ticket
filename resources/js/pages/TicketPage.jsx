import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import BoardingPassCard from '../components/BoardingPassCard';
import AirplaneLoader from '../components/AirplaneLoader';
import { Printer, Ticket, CheckCircle, ArrowRight, Repeat, Plane } from 'lucide-react';

export default function TicketPage() {
    const { kode } = useParams();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('all'); // 'all' | 'outbound' | 'return'

    useEffect(() => {
        api.getBooking(kode)
            .then((data) => setBooking(data))
            .catch((err) => setError(err.message || 'Gagal mengambil e-ticket.'))
            .finally(() => setLoading(false));
    }, [kode]);

    const handlePrint = () => {
        window.print();
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-cloud-50">
                <AirplaneLoader message="Menerbitkan Boarding Pass resmi Anda..." />
            </div>
        );
    }

    if (error || !booking) {
        return (
            <div className="min-h-screen bg-cloud-50 p-8 text-center">
                <p className="text-stop font-bold">{error || 'Tiket tidak ditemukan.'}</p>
                <Link to="/tiket-saya" className="mt-4 inline-block text-xs text-sky-600 hover:underline">
                    Lihat Tiket Saya
                </Link>
            </div>
        );
    }

    const hasReturn = !!(booking.return_flight_id || booking.return_flight || booking.returnFlight);

    return (
        <div className="min-h-screen bg-cloud-50 pb-24">
            {/* Header Banner */}
            <div className="bg-sky-950 text-white py-12 print:hidden border-b border-sky-900">
                <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-14 h-14 bg-go rounded-full flex items-center justify-center text-white mx-auto mb-3 shadow-card"
                    >
                        <CheckCircle className="w-8 h-8" />
                    </motion.div>

                    <h1 className="font-display text-2xl sm:text-4xl font-black tracking-tight text-white">
                        E-Ticket & Boarding Pass Berhasil Diterbitkan!
                    </h1>
                    <p className="text-xs sm:text-sm text-sky-200/80 mt-2 max-w-lg mx-auto leading-relaxed font-sans">
                        Kode Booking (PNR): <strong className="font-mono text-white text-base">{booking.booking_code}</strong>. Simpan atau cetak boarding pass di bawah ini sebelum keberangkatan.
                    </p>

                    {/* Action buttons */}
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <button
                            type="button"
                            id="btn-print-ticket"
                            onClick={handlePrint}
                            className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-card transition-all flex items-center gap-2 cursor-pointer active:scale-98"
                        >
                            <Printer className="w-4 h-4" />
                            <span>Cetak / Unduh PDF</span>
                        </button>

                        <Link
                            to="/tiket-saya"
                            id="btn-view-my-bookings"
                            className="px-5 py-2.5 bg-sky-900/60 hover:bg-sky-900 border border-sky-800 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-2"
                        >
                            <Ticket className="w-4 h-4 text-beacon" />
                            <span>Lihat di Tiket Saya</span>
                        </Link>
                    </div>

                    {/* Filter Tabs if Round Trip */}
                    {hasReturn && (
                        <div className="mt-8 flex items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => setActiveTab('all')}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                    activeTab === 'all'
                                        ? 'bg-cloud-0 text-sky-950 shadow-xs'
                                        : 'bg-sky-900/60 text-sky-200 hover:bg-sky-900'
                                }`}
                            >
                                Semua Boarding Pass
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('outbound')}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                    activeTab === 'outbound'
                                        ? 'bg-cloud-0 text-sky-950 shadow-xs'
                                        : 'bg-sky-900/60 text-sky-200 hover:bg-sky-900'
                                }`}
                            >
                                Tiket Pergi Saja
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('return')}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                    activeTab === 'return'
                                        ? 'bg-cloud-0 text-sky-950 shadow-xs'
                                        : 'bg-sky-900/60 text-sky-200 hover:bg-sky-900'
                                }`}
                            >
                                Tiket Pulang Saja
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Boarding Passes Render */}
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-10">
                <div className="space-y-8">
                    {/* 1. Outbound Boarding Passes */}
                    {(activeTab === 'all' || activeTab === 'outbound') && (
                        <div>
                            {hasReturn && (
                                <div className="mb-3 px-2 flex items-center gap-2 text-xs font-bold text-sky-950 uppercase tracking-wider">
                                    <Plane className="w-4 h-4 text-sky-600" />
                                    <span>Penerbangan Keberangkatan (Pergi)</span>
                                </div>
                            )}
                            <div className="space-y-6">
                                {booking.passengers?.map((passenger, idx) => (
                                    <BoardingPassCard
                                        key={`outbound-${passenger.id || idx}`}
                                        booking={booking}
                                        passenger={passenger}
                                        index={idx}
                                        isReturn={false}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 2. Return Boarding Passes */}
                    {hasReturn && (activeTab === 'all' || activeTab === 'return') && (
                        <div className="pt-4">
                            <div className="mb-3 px-2 flex items-center gap-2 text-xs font-bold text-go uppercase tracking-wider">
                                <Repeat className="w-4 h-4 text-go" />
                                <span>Penerbangan Kepulangan (Pulang)</span>
                            </div>
                            <div className="space-y-6">
                                {booking.passengers?.map((passenger, idx) => (
                                    <BoardingPassCard
                                        key={`return-${passenger.id || idx}`}
                                        booking={booking}
                                        passenger={passenger}
                                        index={idx}
                                        isReturn={true}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Return Home CTA */}
                <div className="mt-12 text-center print:hidden">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-sky-600 hover:text-sky-700 transition-colors"
                    >
                        <span>Pesan Penerbangan Lain</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
