import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plane, Calendar, Clock, MapPin, CheckCircle, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import AirlineLogo from './AirlineLogo';
import { formatDate } from '../utils/formatters';

export default function BoardingPassCard({
    booking,
    passenger,
    index = 0,
    isReturn = false,
}) {
    const [stubHovered, setStubHovered] = useState(false);

    const flight = isReturn
        ? (booking.return_flight || booking.returnFlight || booking.flight)
        : booking.flight;

    if (!flight) return null;

    const airline = flight.airline;
    const origin = flight.origin;
    const destination = flight.destination;
    const seatNumber = isReturn ? (passenger.return_seat_number || '12B') : (passenger.seat_number || '12A');
    const isBusiness = (isReturn ? booking.return_cabin_class : booking.cabin_class) === 'business';

    const depDate = flight.departure_at ? formatDate(flight.departure_at.slice(0, 10)) : 'Hari Ini';
    const ticketNumber = `1TK-${isReturn ? 'RTN' : 'OBD'}-${booking.booking_code}-${passenger.id || index + 1}`;
    const qrData = JSON.stringify({
        pnr: booking.booking_code,
        flight: flight.flight_number,
        pax: passenger.full_name,
        seat: seatNumber,
        leg: isReturn ? 'RETURN' : 'OUTBOUND',
    });

    const depTime = flight.local_departure_time || '08:00';
    const arrTime = flight.local_arrival_time || '10:00';

    return (
        <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
                duration: 0.4,
                delay: index * 0.1,
                ease: [0.2, 0, 0, 1],
            }}
            className="w-full max-w-[1200px] mx-auto my-6 bg-cloud-0 rounded-2xl shadow-card border border-cloud-200 overflow-hidden flex flex-col md:flex-row relative print:shadow-none print:border-black font-sans"
        >
            {/* Top/Left Boarding Pass Header Color Accent */}
            <div
                className={`w-full md:w-3.5 h-2 md:h-auto shrink-0 ${
                    isReturn ? 'bg-go' : 'bg-sky-600'
                }`}
            />

            {/* Main Boarding Pass Body (Left Side) */}
            <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between gap-6">
                {/* Header: Airline, Class & Status */}
                <div className="flex items-center justify-between border-b border-cloud-100 pb-3">
                    <div className="flex items-center gap-3">
                        <AirlineLogo airline={airline} size="md" />
                        <div>
                            <div className="flex items-center gap-2">
                                <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                                    isReturn ? 'bg-go-bg text-go' : 'bg-sky-50 text-sky-800'
                                }`}>
                                    {isReturn ? 'Boarding Pass Pulang' : 'Boarding Pass Pergi'}
                                </span>
                            </div>
                            <h3 className="text-base font-bold text-sky-950 leading-tight mt-0.5">
                                {airline?.name || '1Tiket Air'}
                            </h3>
                        </div>
                    </div>

                    <div className="text-right">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                            isBusiness
                                ? 'bg-beacon-bg text-beacon-ink border border-beacon/30'
                                : 'bg-sky-50 text-sky-950 border border-sky-200'
                        }`}>
                            Kelas {isBusiness ? 'Bisnis' : 'Ekonomi'}
                        </span>
                        <div className="mt-1 flex items-center justify-end gap-1 text-xs font-bold text-go">
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Terkonfirmasi</span>
                        </div>
                    </div>
                </div>

                {/* Route Big Display */}
                <div className="grid grid-cols-7 items-center gap-3">
                    <div className="col-span-3">
                        <span className="font-mono text-3xl sm:text-4xl font-black text-sky-950 tracking-tight">
                            {origin?.iata_code}
                        </span>
                        <p className="font-mono text-lg sm:text-xl font-bold text-sky-950 mt-0.5">
                            {depTime}
                        </p>
                        <p className="text-xs text-cloud-600 font-semibold truncate mt-0.5">
                            {origin?.city} ({origin?.name})
                        </p>
                    </div>

                    <div className="col-span-1 flex flex-col items-center justify-center">
                        <span className="text-[10px] text-cloud-600 font-bold mb-1">
                            {isReturn ? 'PULANG' : 'PERGI'}
                        </span>
                        <Plane className={`w-5 h-5 ${isReturn ? 'text-go' : 'text-sky-600'}`} />
                        <span className="text-[9px] text-cloud-600 font-semibold mt-1">LANGSUNG</span>
                    </div>

                    <div className="col-span-3 text-right">
                        <span className="font-mono text-3xl sm:text-4xl font-black text-sky-950 tracking-tight">
                            {destination?.iata_code}
                        </span>
                        <p className="font-mono text-lg sm:text-xl font-bold text-sky-950 mt-0.5">
                            {arrTime}
                        </p>
                        <p className="text-xs text-cloud-600 font-semibold truncate mt-0.5">
                            {destination?.city} ({destination?.name})
                        </p>
                    </div>
                </div>

                {/* Passenger Info Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-cloud-50 rounded-xl border border-cloud-200">
                    <div>
                        <span className="text-[10px] uppercase font-bold text-cloud-600 block">
                            Nama Penumpang
                        </span>
                        <span className="font-bold text-xs sm:text-sm text-sky-950 block truncate">
                            {passenger.full_name}
                        </span>
                    </div>

                    <div>
                        <span className="text-[10px] uppercase font-bold text-cloud-600 block">
                            No. Penerbangan
                        </span>
                        <span className="font-mono font-bold text-xs sm:text-sm text-sky-950 block">
                            {flight.flight_number}
                        </span>
                    </div>

                    <div>
                        <span className="text-[10px] uppercase font-bold text-cloud-600 block">
                            Tanggal Terbang
                        </span>
                        <span className="font-mono font-bold text-xs sm:text-sm text-sky-950 block">
                            {depDate}
                        </span>
                    </div>

                    <div>
                        <span className="text-[10px] uppercase font-bold text-cloud-600 block">
                            Nomor Kursi
                        </span>
                        <span className="font-mono font-black text-base text-sky-600 block">
                            {seatNumber}
                        </span>
                    </div>
                </div>

                {/* Bottom Bar: Booking Code & E-Ticket Number */}
                <div className="flex items-center justify-between text-xs text-cloud-600 pt-2 border-t border-cloud-100">
                    <span className="font-mono">
                        PNR: <strong className="text-sky-950">{booking.booking_code}</strong>
                    </span>
                    <span className="font-mono">
                        ETIKET: {ticketNumber}
                    </span>
                    <span className="font-mono text-[10px] hidden sm:inline text-cloud-600">
                        GATE D4 / BOARDING 30M SEBELUM BERANGKAT
                    </span>
                </div>
            </div>

            {/* Perforation Line & Notches */}
            <div className="relative flex md:flex-col items-center justify-center">
                <div className="hidden md:block w-px h-full border-r border-dashed border-cloud-300" />
                <div className="md:hidden w-full h-px border-b border-dashed border-cloud-300" />

                {/* Top Notch */}
                <div className="hidden md:block absolute -top-3 w-6 h-6 bg-cloud-50 rounded-full border-b border-cloud-200" />
                {/* Bottom Notch */}
                <div className="hidden md:block absolute -bottom-3 w-6 h-6 bg-cloud-50 rounded-full border-t border-cloud-200" />
            </div>

            {/* Tearable Stub (Right Side) */}
            <div
                onMouseEnter={() => setStubHovered(true)}
                onMouseLeave={() => setStubHovered(false)}
                className="w-full md:w-60 p-5 bg-cloud-50 flex flex-col justify-between items-center text-center shrink-0 cursor-pointer"
                title="Stub Boarding Pass"
            >
                <div className="w-full">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-cloud-600">
                        PASSENGER STUB
                    </span>
                    <h4 className="font-bold text-xs text-sky-950 mt-0.5 truncate">
                        {passenger.full_name}
                    </h4>
                    <p className="font-mono text-xs text-cloud-600">
                        {origin?.iata_code} → {destination?.iata_code}
                    </p>
                </div>

                {/* QR Code */}
                <div className="my-3 p-2.5 bg-cloud-0 rounded-xl shadow-2xs border border-cloud-200 relative group">
                    <QRCodeSVG
                        value={qrData}
                        size={100}
                        level="M"
                        includeMargin={false}
                    />
                </div>

                <div className="w-full">
                    <div className="bg-cloud-0 p-1.5 rounded-lg border border-cloud-200 text-center mb-1">
                        <span className="text-[10px] text-cloud-600 uppercase block">Kursi</span>
                        <span className="font-mono text-lg font-black text-sky-600">
                            {seatNumber}
                        </span>
                    </div>

                    <span className="font-mono text-[10px] text-cloud-600 block truncate">
                        {ticketNumber}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}
