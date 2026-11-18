import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plane, ArrowRight, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';
import FlightDetailModal from './FlightDetailModal';
import AirlineLogo from './AirlineLogo';

export default function FlightCard({
    flight,
    index = 0,
    passengerCount = 1,
    showTotalPrice = false,
    onSelectFlight
}) {
    const [detailOpen, setDetailOpen] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const delay = Math.min(index, 6) * 0.035;
    const isLowSeats = flight.seats_left <= 5;

    // Unit vs Total price calculation
    const unitPrice = flight.price || 0;
    const displayPrice = showTotalPrice ? unitPrice * passengerCount : unitPrice;

    // Transit details
    const isTransit = !!flight.transit_airport_id;
    const transitInfo = isTransit
        ? `Transit ${Math.floor((flight.transit_duration_minutes || 60) / 60)}j ${(flight.transit_duration_minutes || 60) % 60}m di ${flight.transit_airport?.iata_code || 'SUB'}`
        : 'Langsung';

    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay, ease: [0.2, 0, 0, 1] }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="group relative bg-cloud-0 rounded-xl border border-cloud-200 hover:border-sky-300 shadow-[0_1px_3px_rgba(15,60,105,0.06)] hover:shadow-[0_4px_16px_rgba(15,60,105,0.1)] transition-all duration-200 p-4 sm:p-5 flex flex-col md:flex-row items-stretch justify-between gap-4"
            >
                {/* Left/Middle Content */}
                <div className="flex-1 flex flex-col justify-between gap-4">
                    {/* Header: Airline, Flight Number, Aircraft, Status Badges */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cloud-100 pb-3">
                        <div className="flex items-center gap-3">
                            <AirlineLogo airline={flight.airline} size="sm" />
                            <div>
                                <h3 className="font-semibold text-sm sm:text-base text-sky-950 leading-tight">
                                    {flight.airline?.name}
                                </h3>
                                <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-cloud-600">
                                    <span className="font-mono font-medium">{flight.flight_number}</span>
                                    <span className="font-sans text-[11px] bg-sky-50 text-sky-700 px-1.5 py-0.5 rounded font-medium">
                                        {flight.aircraft_type || 'Boeing 737-800'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Badges: Low Seats & Reschedule */}
                        <div className="flex items-center gap-2">
                            {isLowSeats && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-beacon-bg text-beacon-ink border border-beacon/30 px-2 py-0.5 rounded-full">
                                    <AlertCircle className="w-3 h-3 text-beacon" />
                                    Sisa {flight.seats_left} kursi
                                </span>
                            )}
                            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-go bg-go-bg px-2 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3 h-3" />
                                Bagasi 20 kg
                            </span>
                        </div>
                    </div>

                    {/* Schedule: Departure, Duration, Arrival */}
                    <div className="grid grid-cols-7 items-center gap-2 py-1">
                        {/* Departure */}
                        <div className="col-span-2 text-left">
                            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-sky-950">
                                {flight.local_departure_time}
                            </span>
                            <div className="mt-0.5">
                                <span className="font-mono font-bold text-xs sm:text-sm text-sky-950 mr-1">
                                    {flight.origin?.iata_code}
                                </span>
                                <span className="text-xs text-cloud-600 truncate block sm:inline">
                                    {flight.origin?.city}
                                </span>
                            </div>
                        </div>

                        {/* Duration Line with Flight Progress */}
                        <div className="col-span-3 flex flex-col items-center justify-center px-1">
                            <span className="text-[11px] font-medium text-cloud-600 mb-1 tabular-nums text-center">
                                {Math.floor(flight.duration_minutes / 60)}j {flight.duration_minutes % 60}m · {transitInfo}
                            </span>

                            <div className="relative w-full flex items-center justify-center">
                                <div className="w-full h-0.5 border-b border-dashed border-cloud-300" />
                                <motion.div
                                    className="absolute"
                                    animate={{ x: isHovered ? 6 : 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <Plane className="w-3.5 h-3.5 rotate-45 text-sky-600 fill-sky-600" />
                                </motion.div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setDetailOpen(true)}
                                className="mt-1.5 text-[11px] font-medium text-sky-600 hover:text-sky-700 flex items-center gap-1 transition-colors cursor-pointer"
                            >
                                <Info className="w-3 h-3" />
                                <span>Detail & Fasilitas</span>
                            </button>
                        </div>

                        {/* Arrival */}
                        <div className="col-span-2 text-right">
                            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-sky-950">
                                {flight.local_arrival_time}
                            </span>
                            <div className="mt-0.5">
                                <span className="font-mono font-bold text-xs sm:text-sm text-sky-950 mr-1">
                                    {flight.destination?.iata_code}
                                </span>
                                <span className="text-xs text-cloud-600 truncate block sm:inline">
                                    {flight.destination?.city}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Action Column */}
                <div className="w-full md:w-56 pt-3 md:pt-0 md:pl-5 border-t md:border-t-0 md:border-l border-cloud-200 flex flex-row md:flex-col justify-between items-center md:items-end text-left md:text-right shrink-0 gap-3">
                    <div>
                        <span className="text-[11px] text-cloud-600 font-medium block">
                            {showTotalPrice ? `Total ${passengerCount} Penumpang` : 'Harga per orang'}
                        </span>
                        <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-sky-950 mt-0.5">
                            {formatRupiah(displayPrice)}
                        </p>
                        <span className="text-[10px] text-cloud-600 hidden sm:block">
                            Sudah termasuk PJP2U & PPN
                        </span>
                    </div>

                    <button
                        type="button"
                        id={`btn-select-flight-${flight.id}`}
                        onClick={() => onSelectFlight(flight)}
                        className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer whitespace-nowrap"
                    >
                        <span>Pilih Tiket</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            </motion.div>

            <FlightDetailModal
                isOpen={detailOpen}
                onClose={() => setDetailOpen(false)}
                flight={flight}
            />
        </>
    );
}
