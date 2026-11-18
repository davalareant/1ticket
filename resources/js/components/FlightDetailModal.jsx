import React from 'react';
import Modal from './ui/Modal';
import AirlineLogo from './AirlineLogo';
import { formatRupiah } from '../utils/formatters';
import {
    Luggage,
    Coffee,
    Zap,
    Tv,
    ShieldCheck,
    RotateCcw,
    Plane,
    Calendar,
    Clock,
    CheckCircle2,
    Info
} from 'lucide-react';

export default function FlightDetailModal({ isOpen, onClose, flight }) {
    if (!flight) return null;

    const aircraftType = flight.aircraft_type || (flight.cabin_class === 'business' ? 'Airbus A330-300' : 'Boeing 737-800');

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Detail & Fasilitas Penerbangan"
            description={`${flight.airline?.name} - No. Penerbangan ${flight.flight_number}`}
            size="lg"
        >
            <div className="space-y-5 font-sans">
                {/* Route & Schedule summary banner with AirlineLogo */}
                <div className="p-4 bg-cloud-50 rounded-xl border border-cloud-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <AirlineLogo airline={flight.airline} size="md" />
                        <div>
                            <span className="font-mono text-xl font-black text-sky-950">
                                {flight.local_departure_time}
                            </span>
                            <p className="font-mono text-xs font-bold text-sky-950">
                                {flight.origin?.iata_code} - {flight.origin?.city}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col items-center px-4">
                        <span className="text-[11px] font-semibold text-cloud-600 mb-1 font-mono">
                            {Math.floor(flight.duration_minutes / 60)}j {flight.duration_minutes % 60}m
                        </span>
                        <div className="flex items-center gap-1 text-sky-600">
                            <div className="w-12 h-0.5 border-b border-dashed border-cloud-300" />
                            <Plane className="w-4 h-4 fill-current" />
                            <div className="w-12 h-0.5 border-b border-dashed border-cloud-300" />
                        </div>
                        <span className="text-[10px] text-go font-bold mt-1">Langsung</span>
                    </div>

                    <div className="text-right">
                        <span className="font-mono text-xl font-black text-sky-950">
                            {flight.local_arrival_time}
                        </span>
                        <p className="font-mono text-xs font-bold text-sky-950">
                            {flight.destination?.iata_code} - {flight.destination?.city}
                        </p>
                    </div>
                </div>

                {/* Aircraft specs */}
                <div className="flex items-center justify-between text-xs p-3 bg-cloud-0 border border-cloud-200 rounded-xl">
                    <span className="text-cloud-600 font-medium flex items-center gap-1.5">
                        <Plane className="w-3.5 h-3.5 text-sky-600" />
                        Tipe Armada Pesawat:
                    </span>
                    <span className="font-bold text-sky-950 font-mono">{aircraftType}</span>
                </div>

                {/* In-flight Facilities Grid */}
                <div>
                    <h4 className="font-bold text-xs uppercase tracking-wider text-cloud-600 mb-2.5">
                        Fasilitas Termasuk dalam Tiket
                    </h4>
                    <div className="grid grid-cols-2 gap-2.5">
                        <div className="p-3 bg-cloud-0 border border-cloud-200 rounded-xl flex items-start gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                                <Luggage className="w-4 h-4" />
                            </div>
                            <div>
                                <span className="font-bold text-xs text-sky-950 block">Bagasi Kabin & Tercatat</span>
                                <span className="text-[11px] text-cloud-600">Kabin 7kg + Tercatat 20kg</span>
                            </div>
                        </div>

                        <div className="p-3 bg-cloud-0 border border-cloud-200 rounded-xl flex items-start gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-beacon-bg text-beacon-ink flex items-center justify-center shrink-0">
                                <Coffee className="w-4 h-4" />
                            </div>
                            <div>
                                <span className="font-bold text-xs text-sky-950 block">Makanan & Minuman</span>
                                <span className="text-[11px] text-cloud-600">Snack & mineral gratis</span>
                            </div>
                        </div>

                        <div className="p-3 bg-cloud-0 border border-cloud-200 rounded-xl flex items-start gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                                <Zap className="w-4 h-4" />
                            </div>
                            <div>
                                <span className="font-bold text-xs text-sky-950 block">USB & Daya</span>
                                <span className="text-[11px] text-cloud-600">Port daya di bawah kursi</span>
                            </div>
                        </div>

                        <div className="p-3 bg-cloud-0 border border-cloud-200 rounded-xl flex items-start gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-go-bg text-go flex items-center justify-center shrink-0">
                                <Tv className="w-4 h-4" />
                            </div>
                            <div>
                                <span className="font-bold text-xs text-sky-950 block">Hiburan Nirkabel</span>
                                <span className="text-[11px] text-cloud-600">Streaming di perangkat</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Reschedule & Refund Policy */}
                <div className="p-3.5 bg-go-bg border border-go/20 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-2 text-go font-bold text-xs">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Jaminan Fleksibilitas Penerbangan</span>
                    </div>
                    <ul className="text-[11px] text-cloud-700 space-y-0.5 list-disc list-inside">
                        <li><strong>Bisa Reschedule:</strong> Pengajuan perubahan paling lambat 24 jam sebelum terbang.</li>
                        <li><strong>Bisa Refund:</strong> Pembatalan dengan pengembalian dana sesuai regulasi maskapai.</li>
                    </ul>
                </div>

                {/* Fare Summary */}
                <div className="pt-2 border-t border-cloud-200 flex items-center justify-between">
                    <div>
                        <span className="text-xs text-cloud-600 block">Total Bersih per Orang (PM 20/2019)</span>
                        <span className="font-mono text-xl sm:text-2xl font-black text-sky-950">
                            {formatRupiah(flight.price)}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                    >
                        Tutup Rincian
                    </button>
                </div>
            </div>
        </Modal>
    );
}
