import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, ArrowRight, AlertCircle, Plane, Ticket, ShieldCheck, Zap } from 'lucide-react';

export default function LoginPage() {
    const { login, loginAsDemo } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectUrl = searchParams.get('redirect') || '/';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [demoLoading, setDemoLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await login(email, password);
            navigate(redirectUrl, { replace: true });
        } catch (err) {
            setError(err.message || 'Email atau kata sandi tidak sesuai.');
        } finally {
            setLoading(false);
        }
    };

    const handleDemoLogin = async () => {
        setDemoLoading(true);
        setError('');
        try {
            await loginAsDemo();
            navigate(redirectUrl, { replace: true });
        } catch (err) {
            setError(err.message || 'Gagal masuk akun demo.');
        } finally {
            setDemoLoading(false);
        }
    };

    return (
        <div className="min-h-[85vh] bg-cloud-50 flex items-center justify-center p-4 sm:p-6 lg:p-10">
            {/* Wide 2-Column Card */}
            <div className="w-full max-w-4xl bg-cloud-0 rounded-2xl border border-cloud-200 shadow-card overflow-hidden grid grid-cols-1 md:grid-cols-12">
                {/* Left Showcase Banner */}
                <div className="hidden md:flex md:col-span-5 bg-sky-950 text-white p-8 lg:p-10 flex-col justify-between relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="flex items-center gap-2.5 mb-8">
                            <div className="flex items-center justify-center w-9 h-9 bg-sky-600 text-white rounded-xl shadow-xs font-mono font-bold text-base">
                                1
                            </div>
                            <span className="font-display text-2xl font-black tracking-tight text-white">
                                1<span className="text-beacon">Tiket</span>
                            </span>
                        </div>

                        <h3 className="font-display text-2xl font-black tracking-tight text-white leading-snug">
                            Terbang Cepat & Transparan ke Seantero Nusantara.
                        </h3>
                        <p className="text-xs text-sky-200/80 mt-2 leading-relaxed font-sans">
                            Akses riwayat tiket, denah kabin interaktif 360px, transparansi tarif PM 20/2019, dan penawaran promo resmi.
                        </p>
                    </div>

                    <div className="space-y-3 pt-6 border-t border-sky-900 text-xs font-medium">
                        <div className="flex items-center gap-2 text-sky-200">
                            <Ticket className="w-4 h-4 text-beacon shrink-0" />
                            <span>E-Ticket Boarding Pass Realistis</span>
                        </div>
                        <div className="flex items-center gap-2 text-sky-200">
                            <Plane className="w-4 h-4 text-sky-400 shrink-0" />
                            <span>Jadwal Terlengkap Bandara Utama</span>
                        </div>
                        <div className="flex items-center gap-2 text-sky-200">
                            <ShieldCheck className="w-4 h-4 text-go shrink-0" />
                            <span>Transparansi Tarif Bebas Drip Pricing</span>
                        </div>
                    </div>
                </div>

                {/* Right Login Form */}
                <div className="col-span-1 md:col-span-7 p-6 sm:p-10 space-y-6 flex flex-col justify-center">
                    <div className="space-y-1">
                        <h2 className="font-display text-2xl sm:text-3xl font-black text-sky-950 tracking-tight">
                            Masuk ke 1<span className="text-beacon">Tiket</span>
                        </h2>
                        <p className="text-xs text-cloud-600">
                            Lanjutkan pesanan tiket pesawat Anda dengan mudah
                        </p>
                    </div>

                    {/* Quick Button for Demo Account */}
                    <div className="bg-sky-50 border border-sky-200 p-3 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] text-cloud-600 font-medium">
                                Akun demo pengujian:
                            </span>
                            <span className="text-[11px] text-sky-950 font-mono font-semibold">
                                demo@1tiket.test
                            </span>
                        </div>
                        <button
                            type="button"
                            id="btn-login-demo-account"
                            onClick={handleDemoLogin}
                            disabled={demoLoading}
                            className="w-full py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-lg shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                        >
                            <Zap className="w-3.5 h-3.5 text-beacon" />
                            <span>{demoLoading ? 'Sedang Masuk...' : 'Masuk 1-Klik sebagai Penumpang'}</span>
                        </button>
                    </div>

                    {error && (
                        <div className="p-3 bg-stop-bg border border-stop/30 text-stop text-xs font-semibold rounded-xl flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="relative flex items-center justify-center">
                        <div className="w-full border-t border-cloud-200" />
                        <span className="absolute bg-cloud-0 px-3 text-[11px] font-bold text-cloud-600 uppercase tracking-wider">
                            Atau Email Anda
                        </span>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-cloud-600 mb-1">
                                Alamat Email
                            </label>
                            <div className="relative">
                                <Mail className="w-4 h-4 text-cloud-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="email"
                                    id="input-login-email"
                                    placeholder="nama@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full h-11 pl-9 pr-3 bg-cloud-0 border border-cloud-300 rounded-xl text-xs font-semibold text-sky-950 focus:border-sky-600 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-cloud-600 mb-1">
                                Kata Sandi
                            </label>
                            <div className="relative">
                                <Lock className="w-4 h-4 text-cloud-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="password"
                                    id="input-login-password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="w-full h-11 pl-9 pr-3 bg-cloud-0 border border-cloud-300 rounded-xl text-xs font-semibold text-sky-950 focus:border-sky-600 focus:outline-none"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            id="btn-submit-login"
                            disabled={loading}
                            className="w-full py-3 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-card transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                        >
                            <span>{loading ? 'Memproses...' : 'Masuk Sekarang'}</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </form>

                    <p className="text-center text-xs text-cloud-600">
                        Belum punya akun?{' '}
                        <Link
                            to={`/daftar${redirectUrl !== '/' ? `?redirect=${encodeURIComponent(redirectUrl)}` : ''}`}
                            className="font-bold text-sky-600 hover:underline"
                        >
                            Daftar di sini
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
