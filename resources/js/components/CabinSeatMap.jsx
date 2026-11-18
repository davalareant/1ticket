import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, User, Info, ShieldAlert, X } from 'lucide-react';

export default function CabinSeatMap({
    cabin = 'economy',
    rows = [],
    takenSeats = [],
    passengers = [],
    activePassengerIndex = 0,
    isWideBody = false,
    onSelectSeat,
    onSetActivePassenger,
}) {
    const isBusiness = cabin === 'business';
    const [exitRowModalOpen, setExitRowModalOpen] = useState(false);
    const [pendingExitRowSeat, setPendingExitRowSeat] = useState(null);

    const frontRef = useRef(null);
    const wingRef = useRef(null);
    const backRef = useRef(null);

    // Map which passenger chose which seat
    const selectedSeatMap = {};
    passengers.forEach((p, idx) => {
        if (p.seat_number) {
            selectedSeatMap[p.seat_number] = idx;
        }
    });

    const isExitRow = (rowNumber) => rowNumber === 14 || rowNumber === 15;

    const handleSeatClick = (seatCode, rowNumber) => {
        if (takenSeats.includes(seatCode)) return;

        if (isExitRow(rowNumber) && selectedSeatMap[seatCode] === undefined) {
            setPendingExitRowSeat(seatCode);
            setExitRowModalOpen(true);
            return;
        }

        executeSelectSeat(seatCode);
    };

    const executeSelectSeat = (seatCode) => {
        onSelectSeat(seatCode);

        // Auto-advance to next passenger without seat if available
        if (passengers.length > 1) {
            const nextUnassignedIdx = passengers.findIndex(
                (p, idx) => idx !== activePassengerIndex && !p.seat_number
            );
            if (nextUnassignedIdx !== -1) {
                setTimeout(() => {
                    onSetActivePassenger(nextUnassignedIdx);
                }, 100);
            }
        }
    };

    const confirmExitRow = () => {
        if (pendingExitRowSeat) {
            executeSelectSeat(pendingExitRowSeat);
            setPendingExitRowSeat(null);
        }
        setExitRowModalOpen(false);
    };

    const scrollToSection = (ref) => {
        if (ref?.current) {
            ref.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    return (
        <div className="bg-cloud-0 rounded-xl p-4 sm:p-6 border border-cloud-200 shadow-sm">
            {/* Header and Legend */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-cloud-200 gap-3">
                <div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-sky-950">
                        Denah Kabin · {isBusiness ? 'Kelas Bisnis (2-2)' : 'Kelas Ekonomi (3-3)'}
                    </h3>
                    <p className="text-xs text-cloud-600">
                        {isWideBody ? 'Armada Berbadan Lebar (Wide-Body)' : 'Armada Berbadan Ramping (Narrow-Body B737/A320)'}
                    </p>
                </div>

                {/* Price Legend */}
                <div className="flex items-center gap-3 text-xs flex-wrap">
                    <div className="flex items-center gap-1.5">
                        <div className="w-4 h-4 rounded border border-cloud-300 bg-cloud-0" />
                        <span className="text-cloud-600">Standar (Gratis)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-4 h-4 rounded border border-sky-400 bg-sky-50 text-[9px] font-bold text-sky-700 flex items-center justify-center">
                            +
                        </div>
                        <span className="text-cloud-600">Pilihan (+Rp35rb)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-4 h-4 rounded bg-sky-600 text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                        </div>
                        <span className="text-sky-950 font-semibold">Dipilih</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-4 h-4 rounded bg-cloud-200 text-cloud-600 flex items-center justify-center text-[10px] font-bold">
                            ✕
                        </div>
                        <span className="text-cloud-600">Terisi</span>
                    </div>
                </div>
            </div>

            {/* Passenger Selector Bar */}
            <div className="py-3 border-b border-cloud-200 flex flex-wrap gap-2 items-center">
                <span className="text-xs font-semibold text-cloud-600 mr-1">
                    Pilih untuk:
                </span>
                {passengers.map((p, idx) => {
                    const isActive = idx === activePassengerIndex;
                    return (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => onSetActivePassenger(idx)}
                            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                                isActive
                                    ? 'bg-sky-600 text-white font-semibold shadow-sm'
                                    : 'bg-cloud-50 hover:bg-cloud-100 text-sky-950 border border-cloud-200'
                            }`}
                        >
                            <User className="w-3.5 h-3.5" />
                            <span>{p.full_name || `Penumpang ${idx + 1}`}</span>
                            {p.seat_number ? (
                                <span className={`font-mono px-1.5 py-0.2 rounded text-[11px] font-bold ${isActive ? 'bg-sky-800 text-white' : 'bg-sky-100 text-sky-700'}`}>
                                    {p.seat_number}
                                </span>
                            ) : (
                                <span className="text-[10px] text-beacon-ink font-medium">(Pilih kursi)</span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Sticky Section Jumper */}
            <div className="flex items-center justify-center gap-2 py-2.5 bg-cloud-50 rounded-lg my-3 text-xs font-medium text-cloud-700">
                <span className="text-[11px] text-cloud-600">Lompat ke:</span>
                <button
                    type="button"
                    onClick={() => scrollToSection(frontRef)}
                    className="px-2.5 py-1 bg-cloud-0 hover:bg-sky-50 border border-cloud-200 rounded text-sky-950 text-xs transition-colors"
                >
                    Area Depan
                </button>
                <button
                    type="button"
                    onClick={() => scrollToSection(wingRef)}
                    className="px-2.5 py-1 bg-cloud-0 hover:bg-sky-50 border border-cloud-200 rounded text-sky-950 text-xs transition-colors"
                >
                    Sayap / Pintu Darurat
                </button>
                <button
                    type="button"
                    onClick={() => scrollToSection(backRef)}
                    className="px-2.5 py-1 bg-cloud-0 hover:bg-sky-50 border border-cloud-200 rounded text-sky-950 text-xs transition-colors"
                >
                    Area Belakang
                </button>
            </div>

            {/* Fuselage / Cabin Container - 360px Friendly */}
            <div className="w-full flex justify-center py-4 overflow-x-auto">
                <div className="w-full max-w-[340px] sm:max-w-md bg-cloud-50 border border-cloud-200 rounded-3xl p-3 sm:p-6 shadow-inner relative">
                    {/* Cockpit Curve */}
                    <div ref={frontRef} className="w-28 h-8 bg-sky-100 rounded-t-full mx-auto -mt-6 sm:-mt-8 mb-5 border-t border-x border-cloud-300 flex items-center justify-center">
                        <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-sky-700">Depan Kabin</span>
                    </div>

                    {/* Column Headers */}
                    <div className="flex justify-between items-center mb-2 px-1 text-xs font-mono font-bold text-cloud-600">
                        {isBusiness ? (
                            <>
                                <div className="flex gap-2">
                                    <span className="w-9 text-center">A</span>
                                    <span className="w-9 text-center">C</span>
                                </div>
                                <span className="text-[10px] font-sans text-cloud-600 uppercase">Lorong</span>
                                <div className="flex gap-2">
                                    <span className="w-9 text-center">D</span>
                                    <span className="w-9 text-center">F</span>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="flex gap-1.5">
                                    <span className="w-8 sm:w-9 text-center">A</span>
                                    <span className="w-8 sm:w-9 text-center">B</span>
                                    <span className="w-8 sm:w-9 text-center">C</span>
                                </div>
                                <span className="text-[9px] font-sans text-cloud-600 uppercase">Lorong</span>
                                <div className="flex gap-1.5">
                                    <span className="w-8 sm:w-9 text-center">D</span>
                                    <span className="w-8 sm:w-9 text-center">E</span>
                                    <span className="w-8 sm:w-9 text-center">F</span>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Seat Rows */}
                    <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                        {rows.map((rowNumber, idx) => {
                            const isExit = isExitRow(rowNumber);
                            const isWingSection = rowNumber === 14;
                            const isBackSection = idx === rows.length - 4;

                            return (
                                <div
                                    key={rowNumber}
                                    ref={isWingSection ? wingRef : isBackSection ? backRef : null}
                                    className={`flex justify-between items-center py-0.5 px-0.5 rounded ${
                                        isExit ? 'bg-amber-50/70 border-y border-dashed border-amber-200' : ''
                                    }`}
                                >
                                    {/* Left Seats */}
                                    <div className={`flex ${isBusiness ? 'gap-2' : 'gap-1.5'}`}>
                                        {(isBusiness ? ['A', 'C'] : ['A', 'B', 'C']).map((col) => {
                                            const seatCode = `${rowNumber}${col}`;
                                            const isTaken = takenSeats.includes(seatCode);
                                            const assignedIdx = selectedSeatMap[seatCode];
                                            const isSelected = assignedIdx !== undefined;

                                            return (
                                                <button
                                                    key={seatCode}
                                                    type="button"
                                                    id={`seat-${seatCode}`}
                                                    disabled={isTaken}
                                                    onClick={() => handleSeatClick(seatCode, rowNumber)}
                                                    className={`relative w-8 sm:w-9 h-9 rounded-lg font-mono text-xs font-semibold flex flex-col items-center justify-center transition-all cursor-pointer ${
                                                        isTaken
                                                            ? 'bg-cloud-200 text-cloud-400 cursor-not-allowed border-transparent'
                                                            : isSelected
                                                            ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300 font-bold'
                                                            : isExit
                                                            ? 'bg-cloud-0 hover:bg-amber-100 border border-amber-300 text-sky-950'
                                                            : 'bg-cloud-0 hover:bg-sky-50 border border-cloud-300 text-sky-950'
                                                    }`}
                                                >
                                                    <span>{isSelected ? (assignedIdx + 1) : col}</span>
                                                    {!isSelected && !isTaken && (
                                                        <span className="text-[7px] leading-none text-cloud-600 mt-0.5">
                                                            {isExit ? '+35rb' : 'Free'}
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Row Number in Aisle */}
                                    <div className="font-mono text-xs font-semibold text-cloud-600 w-5 text-center tabular-nums">
                                        {rowNumber}
                                    </div>

                                    {/* Right Seats */}
                                    <div className={`flex ${isBusiness ? 'gap-2' : 'gap-1.5'}`}>
                                        {(isBusiness ? ['D', 'F'] : ['D', 'E', 'F']).map((col) => {
                                            const seatCode = `${rowNumber}${col}`;
                                            const isTaken = takenSeats.includes(seatCode);
                                            const assignedIdx = selectedSeatMap[seatCode];
                                            const isSelected = assignedIdx !== undefined;

                                            return (
                                                <button
                                                    key={seatCode}
                                                    type="button"
                                                    id={`seat-${seatCode}`}
                                                    disabled={isTaken}
                                                    onClick={() => handleSeatClick(seatCode, rowNumber)}
                                                    className={`relative w-8 sm:w-9 h-9 rounded-lg font-mono text-xs font-semibold flex flex-col items-center justify-center transition-all cursor-pointer ${
                                                        isTaken
                                                            ? 'bg-cloud-200 text-cloud-400 cursor-not-allowed border-transparent'
                                                            : isSelected
                                                            ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300 font-bold'
                                                            : isExit
                                                            ? 'bg-cloud-0 hover:bg-amber-100 border border-amber-300 text-sky-950'
                                                            : 'bg-cloud-0 hover:bg-sky-50 border border-cloud-300 text-sky-950'
                                                    }`}
                                                >
                                                    <span>{isSelected ? (assignedIdx + 1) : col}</span>
                                                    {!isSelected && !isTaken && (
                                                        <span className="text-[7px] leading-none text-cloud-600 mt-0.5">
                                                            {isExit ? '+35rb' : 'Free'}
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Exit Row Safety Modal */}
            <AnimatePresence>
                {exitRowModalOpen && (
                    <div className="fixed inset-0 z-50 bg-sky-950/60 backdrop-blur-xs flex items-center justify-center p-4">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-cloud-0 rounded-2xl max-w-sm w-full p-5 border border-cloud-200 shadow-xl"
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2 text-beacon-ink font-semibold text-sm">
                                    <ShieldAlert className="w-5 h-5 text-beacon" />
                                    <span>Konfirmasi Baris Pintu Darurat</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setExitRowModalOpen(false)}
                                    aria-label="Tutup konfirmasi pintu darurat"
                                    className="text-cloud-600 hover:text-sky-950 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <p className="text-xs text-cloud-700 leading-relaxed mb-4">
                                Kursi baris pintu darurat ({pendingExitRowSeat}) memiliki ruang kaki ekstra (+Rp35.000). Sesuai regulasi penerbangan, penumpang wajib:
                            </p>
                            <ul className="text-xs text-cloud-700 space-y-1.5 list-disc pl-4 mb-5">
                                <li>Berusia minimal 15 tahun dan sehat jasmani/rohani.</li>
                                <li>Tidak bepergian bersama bayi atau anak-anak.</li>
                                <li>Bersedia membantu awak kabin saat keadaan darurat.</li>
                            </ul>

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setExitRowModalOpen(false)}
                                    className="flex-1 py-2 text-xs font-semibold text-cloud-600 hover:bg-cloud-100 rounded-lg border border-cloud-200"
                                >
                                    Pilih Kursi Lain
                                </button>
                                <button
                                    type="button"
                                    onClick={confirmExitRow}
                                    className="flex-1 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white rounded-lg shadow-sm"
                                >
                                    Saya Setuju & Pilih
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
