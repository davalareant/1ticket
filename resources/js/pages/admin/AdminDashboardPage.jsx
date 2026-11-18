import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import AdminLayout from '../../components/admin/AdminLayout';
import { Plane, Ticket, DollarSign, Users, ArrowUpRight, TrendingUp, CheckCircle, Clock } from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';

export default function AdminDashboardPage() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        api.adminGetStats()
            .then((data) => setStats(data))
            .catch((err) => setError(err.message || 'Gagal memuat ringkasan statistik.'))
            .finally(() => setLoading(false));
    }, []);

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold font-display text-sky-950">
                        Ringkasan Operasional 1Tiket
                    </h2>
                    <p className="text-xs sm:text-sm text-cloud-600">
                        Pantau metrik penerbangan dan transaksi pemesanan tiket domestik secara real-time.
                    </p>
                </div>

                {loading ? (
                    <div className="py-12 text-center text-xs text-cloud-600">
                        Memuat data analitik...
                    </div>
                ) : error ? (
                    <div className="p-4 bg-stop-bg border border-stop/30 text-stop text-xs rounded-xl">
                        {error}
                    </div>
                ) : (
                    <>
                        {/* 4 Metric Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="p-5 bg-cloud-0 border border-cloud-200 rounded-xl shadow-xs">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-xs text-cloud-600 font-medium">Penerbangan Aktif</span>
                                    <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                                        <Plane className="w-4 h-4" />
                                    </div>
                                </div>
                                <div className="font-mono text-2xl font-bold text-sky-950">
                                    {stats?.total_flights || 0}
                                </div>
                                <span className="text-[11px] text-cloud-600 mt-1 block">Jadwal berstatus aktif</span>
                            </div>

                            <div className="p-5 bg-cloud-0 border border-cloud-200 rounded-xl shadow-xs">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-xs text-cloud-600 font-medium">Total Pemesanan</span>
                                    <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                                        <Ticket className="w-4 h-4" />
                                    </div>
                                </div>
                                <div className="font-mono text-2xl font-bold text-sky-950">
                                    {stats?.total_bookings || 0}
                                </div>
                                <span className="text-[11px] text-cloud-600 mt-1 block">Seluruh riwayat pesanan</span>
                            </div>

                            <div className="p-5 bg-cloud-0 border border-cloud-200 rounded-xl shadow-xs">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-xs text-cloud-600 font-medium">Total Pendapatan Tiket</span>
                                    <div className="w-8 h-8 rounded-lg bg-go-bg text-go flex items-center justify-center">
                                        <DollarSign className="w-4 h-4" />
                                    </div>
                                </div>
                                <div className="font-mono text-2xl font-bold text-sky-950">
                                    {formatRupiah(stats?.total_revenue || 0)}
                                </div>
                                <span className="text-[11px] text-go font-medium mt-1 block">Pesanan lunas (Paid)</span>
                            </div>

                            <div className="p-5 bg-cloud-0 border border-cloud-200 rounded-xl shadow-xs">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-xs text-cloud-600 font-medium">Pesanan Hari Ini</span>
                                    <div className="w-8 h-8 rounded-lg bg-beacon-bg text-beacon-ink flex items-center justify-center">
                                        <Clock className="w-4 h-4" />
                                    </div>
                                </div>
                                <div className="font-mono text-2xl font-bold text-sky-950">
                                    {stats?.bookings_today || 0}
                                </div>
                                <span className="text-[11px] text-cloud-600 mt-1 block">Dibuat dalam 24 jam terakhir</span>
                            </div>
                        </div>

                        {/* Quick Navigation Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Link
                                to="/admin/flights"
                                className="p-5 bg-cloud-0 border border-cloud-200 rounded-xl hover:border-sky-300 hover:shadow-sm transition-all group flex items-center justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center">
                                        <Plane className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm text-sky-950 group-hover:text-sky-600 transition-colors">
                                            Kelola Jadwal & Tarif Penerbangan
                                        </h3>
                                        <p className="text-xs text-cloud-600">
                                            Tambah rute, ubah jam berangkat, atur kuota kursi Ekonomi & Bisnis.
                                        </p>
                                    </div>
                                </div>
                                <ArrowUpRight className="w-5 h-5 text-cloud-400 group-hover:text-sky-600 transition-colors" />
                            </Link>

                            <Link
                                to="/admin/bookings"
                                className="p-5 bg-cloud-0 border border-cloud-200 rounded-xl hover:border-sky-300 hover:shadow-sm transition-all group flex items-center justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center">
                                        <Ticket className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm text-sky-950 group-hover:text-sky-600 transition-colors">
                                            Monitoring Pesanan & Manifest Penumpang
                                        </h3>
                                        <p className="text-xs text-cloud-600">
                                            Pantau status pembayaran, verifikasi manual, dan unduh data tiket.
                                        </p>
                                    </div>
                                </div>
                                <ArrowUpRight className="w-5 h-5 text-cloud-400 group-hover:text-sky-600 transition-colors" />
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </AdminLayout>
    );
}

