import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../api/client';
import RunwayStepper from '../components/aviation/RunwayStepper';
import TakeoffSequence from '../components/aviation/TakeoffSequence';
import HoldingLoader from '../components/aviation/HoldingLoader';
import {
    QrCode, Smartphone, Building, CheckCircle2,
    XCircle, Copy, AlertTriangle, ArrowRight, Download, ExternalLink, RefreshCw
} from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

export default function PaymentPage() {
    const { kode } = useParams();
    const navigate = useNavigate();

    const [booking, setBooking] = useState(null);
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [selectedMethodId, setSelectedMethodId] = useState(null);
    const [activePayment, setActivePayment] = useState(null);

    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [simulating, setSimulating] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);
    const [showTakeoff, setShowTakeoff] = useState(false);

    // Countdown state (in seconds)
    const [secondsLeft, setSecondsLeft] = useState(15 * 60);
    const [inGracePeriod, setInGracePeriod] = useState(false);

    const loadBookingData = () => {
        setLoading(true);
        Promise.all([api.getBooking(kode), api.getPaymentMethods()])
            .then(([bData, mData]) => {
                setBooking(bData);
                setPaymentMethods(mData);

                if (bData.status === 'paid') {
                    navigate(`/tiket/${bData.booking_code}`, { replace: true });
                    return;
                }

                // Compute time remaining
                if (bData.expires_at) {
                    const expiry = new Date(bData.expires_at).getTime();
                    const now = Date.now();
                    const diff = Math.floor((expiry - now) / 1000);
                    if (diff > 0) {
                        setSecondsLeft(diff);
                        setInGracePeriod(false);
                    } else if (diff > -180) {
                        // within 3-minute grace period
                        setSecondsLeft(0);
                        setInGracePeriod(true);
                    } else {
                        setSecondsLeft(0);
                        setInGracePeriod(false);
                    }
                }

                const existingPending = bData.payments?.find((p) => p.status === 'pending');
                if (existingPending) {
                    setActivePayment(existingPending);
                    setSelectedMethodId(existingPending.payment_method_id);
                } else if (mData.length > 0) {
                    const defaultMethodId = mData[0].id;
                    setSelectedMethodId(defaultMethodId);
                    api.initiatePayment(kode, defaultMethodId)
                        .then((res) => {
                            if (res?.payment) setActivePayment(res.payment);
                        })
                        .catch((e) => console.error('Auto initiate payment error:', e));
                }
            })
            .catch((err) => {
                setError(err.message || 'Gagal memuat informasi pembayaran.');
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        loadBookingData();
    }, [kode]);

    // Countdown Timer Interval
    useEffect(() => {
        const interval = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev > 1) return prev - 1;
                if (prev === 1) {
                    setInGracePeriod(true);
                    return 0;
                }
                return 0;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleSelectAndPay = async (methodId) => {
        setSelectedMethodId(methodId);
        setPaying(true);
        setError('');

        try {
            const res = await api.initiatePayment(kode, methodId);
            setActivePayment(res.payment);
        } catch (err) {
            setError(err.message || 'Gagal memilih metode pembayaran.');
        } finally {
            setPaying(false);
        }
    };

    const handleSimulate = async (action) => {
        setSimulating(true);
        setError('');

        try {
            let currentPayment = activePayment;
            if (!currentPayment) {
                const targetMethodId = selectedMethodId || paymentMethods[0]?.id;
                if (!targetMethodId) throw new Error('Metode pembayaran belum dipilih.');
                const initRes = await api.initiatePayment(kode, targetMethodId);
                currentPayment = initRes.payment;
                setActivePayment(currentPayment);
            }

            await api.simulatePayment(currentPayment.reference_code, action);

            if (action === 'success') {
                setShowTakeoff(true);
            } else {
                setError('Simulasi pembayaran GAGAL. Silakan coba kembali atau pilih metode pembayaran lain.');
                loadBookingData();
            }
        } catch (err) {
            setError(err.message || 'Simulasi pembayaran gagal diproses.');
        } finally {
            setSimulating(false);
        }
    };

    const handleVerifyNow = async () => {
        setVerifying(true);
        setError('');
        try {
            const res = await api.verifyPayment(booking.booking_code);
            if (res.booking?.status === 'paid') {
                setShowTakeoff(true);
            } else {
                setError('Pembayaran belum terdeteksi. Sistem masih memeriksa status transfer...');
            }
        } catch (err) {
            setError(err.message || 'Gagal memverifikasi status pembayaran.');
        } finally {
            setVerifying(false);
        }
    };

    const handleCancel = async () => {
        if (!window.confirm('Apakah Anda yakin ingin membatalkan pesanan ini?')) return;
        try {
            await api.cancelBooking(kode);
            navigate('/tiket-saya');
        } catch (err) {
            alert(err.message || 'Gagal membatalkan pesanan.');
        }
    };

    const handleCopy = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownloadQR = () => {
        const svg = document.getElementById('qris-svg');
        if (!svg) return;
        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.onload = () => {
            canvas.width = 300;
            canvas.height = 300;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, 300, 300);
            ctx.drawImage(img, 20, 20, 260, 260);
            const a = document.createElement('a');
            a.download = `QRIS_1Tiket_${booking?.booking_code || 'order'}.png`;
            a.href = canvas.toDataURL('image/png');
            a.click();
        };
        img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-sky-25 pb-24">
                <RunwayStepper currentStep={4} />
                <HoldingLoader message="Memuat tagihan pembayaran..." />
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="min-h-screen bg-sky-25 p-8 text-center">
                <p className="text-stop font-bold">Pesanan tidak ditemukan.</p>
            </div>
        );
    }

    const currentMethod = paymentMethods.find((m) => m.id === selectedMethodId);
    const isExpired = booking.status === 'expired' && !inGracePeriod;
    const isCancelled = booking.status === 'cancelled';

    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    const timerDisplay = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    return (
        <div className="min-h-screen bg-sky-25 pb-24 relative">
            <RunwayStepper currentStep={4} />

            {/* S5 Takeoff Sequence on Payment Success */}
            {showTakeoff && (
                <TakeoffSequence
                    onComplete={() => navigate(`/tiket/${booking.booking_code}`)}
                />
            )}

            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                {/* Header & Status Timer */}
                <div className="bg-cloud-0 rounded-xl p-5 border border-cloud-200 shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-cloud-600 uppercase">Kode Booking:</span>
                            <span className="font-mono font-bold text-base text-sky-950 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                                {booking.booking_code}
                            </span>
                            <button
                                type="button"
                                onClick={() => handleCopy(booking.booking_code)}
                                className="text-xs text-sky-600 hover:text-sky-700 font-medium ml-1 cursor-pointer"
                            >
                                {copied ? 'Tersalin' : 'Salin'}
                            </button>
                        </div>
                        <p className="text-xs text-cloud-600 mt-1">
                            {booking.flight?.origin?.city} → {booking.flight?.destination?.city} · {booking.passenger_count} Penumpang
                        </p>
                    </div>

                    {/* Timer Box */}
                    <div className="flex items-center gap-3">
                        {inGracePeriod ? (
                            <div className="bg-beacon-bg border border-beacon/40 rounded-lg p-2.5 text-xs text-beacon-ink">
                                <span className="font-bold block">Grace Period 3 Menit</span>
                                <span>Menunggu verifikasi transfer terakhir bank...</span>
                            </div>
                        ) : isExpired ? (
                            <div className="bg-stop-bg border border-stop/30 rounded-lg p-2.5 text-xs text-stop font-semibold">
                                Waktu pembayaran telah habis
                            </div>
                        ) : (
                            <div className="text-right">
                                <span className="text-[11px] text-cloud-600 block">Sisa Waktu Bayar:</span>
                                <span className="font-mono font-bold text-xl text-beacon-ink tabular-nums">
                                    {timerDisplay}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {error && (
                    <div className="mb-6 p-4 rounded-xl bg-stop-bg border border-stop/30 text-stop text-xs flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {isCancelled ? (
                    <div className="bg-cloud-0 rounded-xl p-8 border border-cloud-200 text-center max-w-md mx-auto">
                        <XCircle className="w-12 h-12 text-stop mx-auto mb-3" />
                        <h3 className="text-lg font-bold text-sky-950">Pesanan Telah Dibatalkan</h3>
                        <p className="text-xs text-cloud-600 mt-1 mb-6">
                            Kursi pada penerbangan ini telah dilepaskan kembali ke publik.
                        </p>
                        <button
                            onClick={() => navigate('/cari')}
                            className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold"
                        >
                            Cari Penerbangan Lain
                        </button>
                    </div>
                ) : isExpired ? (
                    <div className="bg-cloud-0 rounded-xl p-8 border border-cloud-200 text-center max-w-md mx-auto">
                        <AlertTriangle className="w-12 h-12 text-beacon mx-auto mb-3" />
                        <h3 className="text-lg font-bold text-sky-950">Batas Waktu Pembayaran Habis</h3>
                        <p className="text-xs text-cloud-600 mt-1 mb-6">
                            Pesanan Anda telah kedaluwarsa. Silakan lakukan pencarian ulang dengan jadwal yang sama.
                        </p>
                        <button
                            onClick={() => navigate('/cari')}
                            className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold"
                        >
                            Cari Lagi Jadwal Ini
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        {/* Left: Payment Method Selection */}
                        <div className="md:col-span-5 space-y-4">
                            <h4 className="text-xs uppercase font-bold tracking-wider text-cloud-600">
                                Pilih Metode Pembayaran
                            </h4>

                            <div className="space-y-2">
                                {paymentMethods.map((m) => {
                                    const isSelected = selectedMethodId === m.id;
                                    return (
                                        <button
                                            key={m.id}
                                            type="button"
                                            id={`method-${m.code}`}
                                            onClick={() => handleSelectAndPay(m.id)}
                                            className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                                                isSelected
                                                    ? 'bg-sky-50 text-sky-950 border-sky-500 shadow-sm'
                                                    : 'bg-cloud-0 hover:bg-sky-25 border-cloud-200 text-sky-950'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                {m.type === 'qris' ? (
                                                    <QrCode className="w-5 h-5 text-sky-600" />
                                                ) : m.type === 'ewallet' ? (
                                                    <Smartphone className="w-5 h-5 text-sky-600" />
                                                ) : (
                                                    <Building className="w-5 h-5 text-sky-600" />
                                                )}
                                                <div>
                                                    <p className="font-semibold text-sm leading-tight text-sky-950">{m.name}</p>
                                                    <span className="text-[10px] text-cloud-600 uppercase font-mono">
                                                        {m.type === 'qris' ? 'QRIS Nasional' : m.type === 'ewallet' ? 'Dompet Digital' : 'Virtual Account'}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                                isSelected ? 'border-sky-600 bg-sky-600' : 'border-cloud-300'
                                            }`}>
                                                {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="pt-2">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="text-xs text-stop hover:underline font-medium cursor-pointer"
                                >
                                    Batalkan Reservasi Ini
                                </button>
                            </div>
                        </div>

                        {/* Right: Payment Instructions, QRIS Actions, & Verification */}
                        <div className="md:col-span-7">
                            <div className="bg-cloud-0 rounded-xl p-5 sm:p-6 border border-cloud-200 shadow-sm space-y-5">
                                <div className="border-b border-cloud-100 pb-3 flex items-center justify-between">
                                    <div>
                                        <span className="text-[11px] font-semibold text-cloud-600 uppercase">Instruksi Pembayaran</span>
                                        <h3 className="text-base font-bold text-sky-950 font-display">
                                            {currentMethod ? currentMethod.name : 'Pilih Metode'}
                                        </h3>
                                    </div>
                                    <span className="font-mono font-bold text-base text-sky-950">
                                        {formatRupiah(booking.total_amount)}
                                    </span>
                                </div>

                                {!activePayment || paying ? (
                                    <div className="py-10 text-center text-xs text-cloud-600">
                                        Menyiapkan data pembayaran...
                                    </div>
                                ) : currentMethod?.type === 'qris' ? (
                                    /* QRIS Mobile-Friendly View */
                                    <div className="flex flex-col items-center justify-center py-2 text-center">
                                        <div className="p-4 bg-cloud-0 rounded-2xl border-2 border-sky-950 shadow-md">
                                            <QRCodeSVG
                                                id="qris-svg"
                                                value={activePayment.reference_code}
                                                size={180}
                                                level="H"
                                            />
                                        </div>

                                        <p className="mt-3 text-xs font-semibold text-sky-950">
                                            Scan QRIS menggunakan BCA, Livin', GoPay, OVO, atau ShopeePay
                                        </p>
                                        <p className="text-[11px] font-mono text-cloud-600 mt-0.5">
                                            Ref: {activePayment.reference_code}
                                        </p>

                                        {/* Action Buttons for Mobile QRIS */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full mt-4">
                                            <button
                                                type="button"
                                                onClick={handleDownloadQR}
                                                className="py-2.5 px-3 bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                                <span>Simpan Gambar QR ke Galeri</span>
                                            </button>
                                            <a
                                                href="https://gopay.co.id"
                                                target="_blank"
                                                rel="noreferrer"
                                                className="py-2.5 px-3 bg-cloud-50 hover:bg-cloud-100 border border-cloud-200 text-sky-950 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                                            >
                                                <ExternalLink className="w-3.5 h-3.5 text-sky-600" />
                                                <span>Buka Aplikasi Pembayaran</span>
                                            </a>
                                        </div>
                                    </div>
                                ) : currentMethod?.type === 'bank_transfer' ? (
                                    /* Virtual Account View */
                                    <div className="space-y-4">
                                        <div className="p-4 bg-sky-25 rounded-xl border border-cloud-200">
                                            <span className="text-xs text-cloud-600 block">Nomor Virtual Account</span>
                                            <div className="flex items-center justify-between mt-1">
                                                <span className="font-mono text-xl sm:text-2xl font-bold text-sky-950 tracking-wider">
                                                    {activePayment.reference_code}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopy(activePayment.reference_code)}
                                                    className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
                                                >
                                                    <Copy className="w-3.5 h-3.5" />
                                                    {copied ? 'Tersalin' : 'Salin'}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="text-xs text-cloud-600 space-y-1">
                                            <p className="font-semibold text-sky-950">Petunjuk Transfer:</p>
                                            <ol className="list-decimal pl-4 space-y-0.5">
                                                <li>Buka aplikasi m-Banking atau ATM bank terkait.</li>
                                                <li>Pilih menu Transfer Virtual Account.</li>
                                                <li>Masukkan kode VA di atas dan pastikan jumlah tagihan tepat <strong>{formatRupiah(booking.total_amount)}</strong>.</li>
                                            </ol>
                                        </div>
                                    </div>
                                ) : (
                                    /* E-Wallet View */
                                    <div className="space-y-3 text-center py-4">
                                        <div className="w-12 h-12 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center mx-auto">
                                            <Smartphone className="w-6 h-6" />
                                        </div>
                                        <h4 className="font-bold text-sm text-sky-950">
                                            Menunggu Konfirmasi di Aplikasi {currentMethod?.name}
                                        </h4>
                                        <div className="font-mono font-bold text-sm text-sky-950 bg-sky-25 p-2 rounded-lg border border-cloud-200 inline-block">
                                            ID: {activePayment.reference_code}
                                        </div>
                                    </div>
                                )}

                                {/* Grace Period Immediate Verification Button */}
                                <div className="pt-4 border-t border-cloud-100 space-y-3">
                                    <button
                                        type="button"
                                        disabled={verifying}
                                        onClick={handleVerifyNow}
                                        className="w-full py-2.5 px-4 bg-cloud-50 hover:bg-cloud-100 border border-cloud-200 text-sky-950 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                    >
                                        <RefreshCw className={`w-3.5 h-3.5 ${verifying ? 'animate-spin text-sky-600' : ''}`} />
                                        <span>Saya Sudah Bayar, Verifikasi Sekarang</span>
                                    </button>

                                    {/* Quick Simulation Buttons for Testing/Demo */}
                                    <div className="bg-sky-50 border border-sky-100 rounded-lg p-3 text-xs">
                                        <span className="font-semibold text-sky-950 block mb-1.5">Simulasi Transaksi Cepat:</span>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                id="btn-simulate-success"
                                                disabled={simulating}
                                                onClick={() => handleSimulate('success')}
                                                className="flex-1 py-2 bg-go hover:bg-go/90 text-white font-semibold rounded text-xs flex items-center justify-center gap-1 cursor-pointer"
                                            >
                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                <span>Simulasikan Berhasil</span>
                                            </button>
                                            <button
                                                type="button"
                                                id="btn-simulate-fail"
                                                disabled={simulating}
                                                onClick={() => handleSimulate('failed')}
                                                className="flex-1 py-2 bg-cloud-0 hover:bg-cloud-100 border border-cloud-200 text-stop font-semibold rounded text-xs flex items-center justify-center gap-1 cursor-pointer"
                                            >
                                                <XCircle className="w-3.5 h-3.5" />
                                                <span>Simulasikan Gagal</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
