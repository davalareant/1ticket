import React, { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { api } from '../api/client';
import { useBooking } from '../context/BookingContext';
import RunwayStepper from '../components/aviation/RunwayStepper';
import CabinSeatMap from '../components/CabinSeatMap';
import PriceBar from '../components/PriceBar';
import HoldingLoader from '../components/aviation/HoldingLoader';
import { ArrowLeft, ArrowRight, SkipForward, AlertCircle, Plane, Repeat } from 'lucide-react';

export default function SeatSelectionPage() {
    const { selectedFlight, returnFlight, passengers, setPassengers } = useBooking();
    const navigate = useNavigate();

    const isRoundTrip = !!returnFlight;
    const [activeLeg, setActiveLeg] = useState('outbound');
    const currentFlight = activeLeg === 'return' ? returnFlight : selectedFlight;

    const [seatData, setSeatData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activePassengerIndex, setActivePassengerIndex] = useState(0);

    if (!selectedFlight) {
        return <Navigate to="/cari" replace />;
    }

    useEffect(() => {
        if (!currentFlight) return;
        setLoading(true);
        setError('');

        const cabin = currentFlight.cabin || 'economy';
        api.getSeatMap(currentFlight.id, cabin)
            .then((data) => {
                setSeatData(data);
            })
            .catch((err) => {
                setError(err.message || 'Gagal memuat denah kursi kabin.');
            })
            .finally(() => {
                setLoading(false);
            });
    }, [currentFlight]);

    const handleSelectSeat = (seatCode) => {
        const currentTaken = seatData?.taken_seats || [];
        if (currentTaken.includes(seatCode)) return;

        setPassengers((prev) => {
            const next = [...prev];
            const seatKey = activeLeg === 'return' ? 'return_seat_number' : 'seat_number';
            const prevSeatOfThisPassenger = next[activePassengerIndex]?.[seatKey];

            // If another passenger had this seat, unassign
            next.forEach((p, idx) => {
                if (idx !== activePassengerIndex && p[seatKey] === seatCode) {
                    next[idx] = { ...next[idx], [seatKey]: null };
                }
            });

            // Toggle if clicked same seat
            if (prevSeatOfThisPassenger === seatCode) {
                next[activePassengerIndex] = { ...next[activePassengerIndex], [seatKey]: null };
            } else {
                next[activePassengerIndex] = { ...next[activePassengerIndex], [seatKey]: seatCode };
            }

            return next;
        });
    };

    const handleSkip = () => {
        navigate('/pesan/ringkasan');
    };

    const handleContinue = () => {
        if (isRoundTrip && activeLeg === 'outbound') {
            setActiveLeg('return');
            setActivePassengerIndex(0);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            navigate('/pesan/ringkasan');
        }
    };

    const mappedPassengers = passengers.map((p) => ({
        ...p,
        seat_number: activeLeg === 'return' ? p.return_seat_number : p.seat_number,
    }));

    const totalAmount = (selectedFlight.price || 0) * passengers.length;

    return (
        <div className="min-h-screen bg-sky-25 pb-32">
            <RunwayStepper currentStep={2} />

            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                {/* Actions Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <button
                        type="button"
                        onClick={() => navigate('/pesan/penumpang')}
                        className="flex items-center gap-1.5 text-xs font-semibold text-cloud-600 hover:text-sky-950 transition-colors cursor-pointer"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Kembali ke Data Penumpang
                    </button>

                    {/* Round trip tab switch */}
                    {isRoundTrip && (
                        <div className="flex items-center gap-1 bg-cloud-0 p-1 rounded-lg border border-cloud-200">
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveLeg('outbound');
                                    setActivePassengerIndex(0);
                                }}
                                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                                    activeLeg === 'outbound'
                                        ? 'bg-sky-600 text-white shadow-xs'
                                        : 'text-cloud-600 hover:text-sky-950'
                                }`}
                            >
                                <Plane className="w-3.5 h-3.5" />
                                <span>1. Pergi ({selectedFlight.origin?.iata_code} → {selectedFlight.destination?.iata_code})</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveLeg('return');
                                    setActivePassengerIndex(0);
                                }}
                                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                                    activeLeg === 'return'
                                        ? 'bg-sky-600 text-white shadow-xs'
                                        : 'text-cloud-600 hover:text-sky-950'
                                }`}
                            >
                                <Repeat className="w-3.5 h-3.5" />
                                <span>2. Pulang ({returnFlight.origin?.iata_code} → {returnFlight.destination?.iata_code})</span>
                            </button>
                        </div>
                    )}

                    <button
                        type="button"
                        id="btn-skip-seats"
                        onClick={handleSkip}
                        className="flex items-center gap-1.5 text-xs font-medium text-cloud-600 hover:text-sky-950 bg-cloud-0 px-3 py-1.5 rounded-lg border border-cloud-200 shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                    >
                        <SkipForward className="w-3.5 h-3.5" />
                        Lewati (Pilih Otomatis)
                    </button>
                </div>

                {loading ? (
                    <HoldingLoader message={`Menyiapkan denah kabin pesawat ${currentFlight?.airline?.name} (${currentFlight?.flight_number})...`} />
                ) : error ? (
                    <div className="bg-stop-bg border border-stop/30 rounded-xl p-6 text-center max-w-md mx-auto">
                        <AlertCircle className="w-10 h-10 text-stop mx-auto mb-2" />
                        <h3 className="text-base font-bold text-stop">Gagal Memuat Denah</h3>
                        <p className="text-xs text-cloud-700 mt-1 mb-4">{error}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Left Cabin Seat Map */}
                        <div className="lg:col-span-8">
                            <div className="mb-3 p-3 bg-cloud-0 rounded-xl border border-cloud-200 flex items-center justify-between text-xs">
                                <div>
                                    <span className="font-semibold text-sky-600 uppercase tracking-wider block text-[11px]">
                                        {activeLeg === 'outbound' ? 'Penerbangan Pergi' : 'Penerbangan Pulang'}
                                    </span>
                                    <h2 className="text-sm font-bold text-sky-950">
                                        {currentFlight.airline?.name} · {currentFlight.flight_number} ({currentFlight.origin?.iata_code} → {currentFlight.destination?.iata_code})
                                    </h2>
                                </div>
                                <span className="font-mono text-[11px] font-semibold bg-sky-50 text-sky-700 px-2 py-1 rounded border border-sky-100">
                                    {currentFlight.aircraft_type || 'Boeing 737-800'}
                                </span>
                            </div>

                            <CabinSeatMap
                                cabin={seatData.cabin}
                                rows={seatData.rows}
                                takenSeats={seatData.taken_seats}
                                passengers={mappedPassengers}
                                activePassengerIndex={activePassengerIndex}
                                isWideBody={!!currentFlight.is_wide_body}
                                onSelectSeat={handleSelectSeat}
                                onSetActivePassenger={setActivePassengerIndex}
                            />
                        </div>

                        {/* Right Selection Summary Sticky Sidebar */}
                        <div className="lg:col-span-4 sticky top-24 space-y-4">
                            <div className="bg-cloud-0 rounded-xl p-5 border border-cloud-200 shadow-sm space-y-4">
                                <h3 className="font-bold text-xs uppercase tracking-wider text-cloud-600 pb-2 border-b border-cloud-100 flex items-center justify-between">
                                    <span>Pilihan Kursi ({passengers.length} Orang)</span>
                                </h3>

                                <div className="space-y-2.5" role="tablist" aria-label="Daftar penumpang">
                                    {passengers.map((p, idx) => (
                                        <button
                                            type="button"
                                            key={idx}
                                            role="tab"
                                            aria-selected={activePassengerIndex === idx}
                                            onClick={() => setActivePassengerIndex(idx)}
                                            className={`w-full p-3 rounded-lg border transition-all flex items-center justify-between cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-600 ${
                                                activePassengerIndex === idx
                                                    ? 'bg-sky-50 border-sky-400 ring-1 ring-sky-200'
                                                    : 'bg-cloud-50 border-cloud-200 hover:bg-cloud-100'
                                            }`}
                                        >
                                            <div className="text-left">
                                                <p className="text-xs font-semibold text-sky-950 truncate max-w-[130px]">
                                                    {p.full_name || `Penumpang ${idx + 1}`}
                                                </p>
                                                <p className="text-[10px] text-cloud-600">
                                                    {p.title || 'Tn.'}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-1.5">
                                                <span className="text-[10px] text-cloud-600">Kursi:</span>
                                                {p.seat_number ? (
                                                    <span className="font-mono text-xs font-bold px-2 py-0.5 bg-sky-600 text-white rounded">
                                                        {p.seat_number}
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] text-beacon-ink bg-beacon-bg px-1.5 py-0.5 rounded font-medium">
                                                        Otomatis
                                                    </span>
                                                )}
                                            </div>
                                        </button>
                                    ))}
                                </div>

                                <div className="pt-2 border-t border-cloud-100">
                                    <button
                                        type="button"
                                        id="btn-next-to-summary"
                                        onClick={handleContinue}
                                        className="w-full py-2.5 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs sm:text-sm rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                                    >
                                        <span>
                                            {isRoundTrip && activeLeg === 'outbound'
                                                ? 'Lanjut ke Kursi Pulang'
                                                : 'Lanjut ke Ringkasan'}
                                        </span>
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <PriceBar
                totalAmount={totalAmount}
                passengerCount={passengers.length}
                ctaLabel="Lanjut Ringkasan"
                onCtaClick={handleContinue}
            />
        </div>
    );
}
