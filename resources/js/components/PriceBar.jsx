import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, ChevronDown, ShieldCheck, X } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

export default function PriceBar({
    totalAmount = 0,
    passengerCount = 1,
    baseFare = 0,
    pjp2u = 0,
    iwjr = 0,
    ppn = 0,
    serviceFee = 25000,
    addonsTotal = 0,
    discountTotal = 0,
    ctaLabel = 'Lanjutkan',
    onCtaClick,
    disabled = false,
    loading = false,
}) {
    const [sheetOpen, setSheetOpen] = useState(false);

    // Default calculations if detailed breakdown is not explicitly passed
    const calculatedBaseFare = baseFare || Math.round(totalAmount * 0.75);
    const calculatedPjp2u = pjp2u || (130000 * passengerCount);
    const calculatedIwjr = iwjr || (5000 * passengerCount);
    const calculatedPpn = ppn || Math.round(calculatedBaseFare * 0.11);
    const calculatedServiceFee = serviceFee;

    return (
        <>
            {/* Sticky Bottom Bar */}
            <div className="fixed bottom-0 left-0 right-0 z-30 bg-cloud-0 border-t border-cloud-200 px-4 py-3 shadow-[0_-4px_16px_rgba(15,60,105,0.08)]">
                <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
                    {/* Left: Total Price & Breakdown Toggle */}
                    <div>
                        <button
                            type="button"
                            onClick={() => setSheetOpen(!sheetOpen)}
                            aria-expanded={sheetOpen}
                            aria-label="Lihat rincian total pembayaran"
                            className="flex items-center gap-1.5 cursor-pointer group text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
                        >
                            <span className="text-xs text-cloud-600 font-medium group-hover:text-sky-950 transition-colors">Total Pembayaran</span>
                            <span className="text-sky-600 group-hover:text-sky-700 flex items-center text-xs font-semibold">
                                {sheetOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                                <span>Rincian</span>
                            </span>
                        </button>
                        <p className="font-mono tabular-nums text-lg sm:text-2xl font-bold text-sky-950 leading-tight">
                            {formatRupiah(totalAmount)}
                        </p>
                        <span className="text-[10px] text-cloud-600">
                            Termasuk PJP2U, IWJR & PPN 11%
                        </span>
                    </div>

                    {/* Right: CTA Button */}
                    <button
                        type="button"
                        disabled={disabled || loading}
                        onClick={onCtaClick}
                        className={`px-6 py-3 rounded-lg font-semibold text-sm sm:text-base text-white shadow-sm transition-all flex items-center gap-2 cursor-pointer ${
                            disabled || loading
                                ? 'bg-cloud-300 cursor-not-allowed text-cloud-600'
                                : 'bg-sky-600 hover:bg-sky-700 active:scale-95'
                        }`}
                    >
                        {loading ? 'Memproses...' : ctaLabel}
                    </button>
                </div>
            </div>

            {/* PM 20/2019 Transparent Price Breakdown Sheet */}
            <AnimatePresence>
                {sheetOpen && (
                    <div className="fixed inset-0 z-40 bg-sky-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
                            className="bg-cloud-0 rounded-t-2xl sm:rounded-2xl max-w-md w-full p-5 border border-cloud-200 shadow-2xl"
                        >
                            <div className="flex items-center justify-between pb-3 border-b border-cloud-100 mb-3">
                                <div className="flex items-center gap-1.5">
                                    <ShieldCheck className="w-4 h-4 text-go" />
                                    <h4 className="text-sm font-bold text-sky-950 font-display">
                                        Rincian Tarif Resmi (PM 20/2019)
                                    </h4>
                                </div>
                                <button
                                    onClick={() => setSheetOpen(false)}
                                    className="text-cloud-400 hover:text-sky-950 p-1"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="space-y-2 text-xs text-cloud-700 mb-4 font-sans">
                                <div className="flex justify-between items-center">
                                    <span>Tarif Dasar Maskapai ({passengerCount} Penumpang)</span>
                                    <span className="font-mono font-medium text-sky-950">{formatRupiah(calculatedBaseFare)}</span>
                                </div>
                                <div className="flex justify-between items-center text-cloud-600">
                                    <span>Pajak Bandara (PJP2U / Airport Tax)</span>
                                    <span className="font-mono font-medium text-sky-950">{formatRupiah(calculatedPjp2u)}</span>
                                </div>
                                <div className="flex justify-between items-center text-cloud-600">
                                    <span>Iuran Wajib Jasa Raharja (IWJR)</span>
                                    <span className="font-mono font-medium text-sky-950">{formatRupiah(calculatedIwjr)}</span>
                                </div>
                                <div className="flex justify-between items-center text-cloud-600">
                                    <span>Pajak Pertambahan Nilai (PPN 11%)</span>
                                    <span className="font-mono font-medium text-sky-950">{formatRupiah(calculatedPpn)}</span>
                                </div>
                                <div className="flex justify-between items-center text-cloud-600">
                                    <span>Biaya Layanan & Pemrosesan</span>
                                    <span className="font-mono font-medium text-sky-950">{formatRupiah(calculatedServiceFee)}</span>
                                </div>

                                {addonsTotal > 0 && (
                                    <div className="flex justify-between items-center text-sky-700 font-medium">
                                        <span>Layanan Tambahan (Bagasi/Makanan/Kursi)</span>
                                        <span className="font-mono">+{formatRupiah(addonsTotal)}</span>
                                    </div>
                                )}

                                {discountTotal > 0 && (
                                    <div className="flex justify-between items-center text-go font-medium">
                                        <span>Potongan Diskon Voucher</span>
                                        <span className="font-mono">-{formatRupiah(discountTotal)}</span>
                                    </div>
                                )}
                            </div>

                            <div className="pt-3 border-t border-cloud-200 flex justify-between items-center">
                                <span className="font-bold text-sm text-sky-950">Total Pembayaran</span>
                                <span className="font-mono font-bold text-lg text-sky-950">{formatRupiah(totalAmount)}</span>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}

