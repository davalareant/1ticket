import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import { useBooking } from '../context/BookingContext';
import RouteMap from './aviation/RouteMap';
import {
    ArrowLeftRight,
    Calendar,
    Users,
    Briefcase,
    Search,
    MapPin,
    PlaneTakeoff,
    PlaneLanding,
    Repeat,
    ArrowRight,
    X,
    Navigation,
    Plane,
    ShieldCheck
} from 'lucide-react';

export default function FlightSearchForm({ initialValues, onSearchSubmit, showMap = true }) {
    const navigate = useNavigate();
    const { searchCriteria, setSearchCriteria, updatePassengersCount } = useBooking();

    const [tripType, setTripType] = useState(initialValues?.trip || searchCriteria.trip || 'one_way');
    const [airports, setAirports] = useState([]);
    const [origin, setOrigin] = useState(initialValues?.origin || searchCriteria.origin || 'CGK');
    const [destination, setDestination] = useState(initialValues?.destination || searchCriteria.destination || 'DPS');
    const [date, setDate] = useState(initialValues?.date || searchCriteria.date);
    const [returnDate, setReturnDate] = useState(initialValues?.return_date || searchCriteria.return_date || '');
    const [passengers, setPassengers] = useState(initialValues?.passengers || searchCriteria.passengers || 1);
    const [cabin, setCabin] = useState(initialValues?.cabin || searchCriteria.cabin || 'economy');

    const [originSearch, setOriginSearch] = useState('');
    const [destSearch, setDestSearch] = useState('');
    const [originOpen, setOriginOpen] = useState(false);
    const [destOpen, setDestOpen] = useState(false);

    const [swapRotating, setSwapRotating] = useState(false);
    const [error, setError] = useState('');

    const originRef = useRef(null);
    const destRef = useRef(null);

    // Load airport list
    useEffect(() => {
        api.getAirports()
            .then((data) => setAirports(data))
            .catch((e) => console.error(e));
    }, []);

    // Ensure returnDate is at least date if empty or invalid
    useEffect(() => {
        if (!returnDate && date) {
            const d = new Date(date);
            d.setDate(d.getDate() + 3);
            const yyyy = d.getFullYear();
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const dd = String(d.getDate()).padStart(2, '0');
            setReturnDate(`${yyyy}-${mm}-${dd}`);
        }
    }, [date, returnDate]);

    // Prevent background scrolling when modal is open and handle ESC key
    useEffect(() => {
        if (originOpen || destOpen) {
            document.body.style.overflow = 'hidden';
            const handleKeyDown = (e) => {
                if (e.key === 'Escape') {
                    setOriginOpen(false);
                    setDestOpen(false);
                    setOriginSearch('');
                    setDestSearch('');
                }
            };
            window.addEventListener('keydown', handleKeyDown);
            return () => {
                document.body.style.overflow = '';
                window.removeEventListener('keydown', handleKeyDown);
            };
        } else {
            document.body.style.overflow = '';
        }
    }, [originOpen, destOpen]);

    const originAirport = airports.find((a) => a.iata_code === origin);
    const destAirport = airports.find((a) => a.iata_code === destination);

    const formatAirportDisplay = (airport) => {
        if (!airport) return 'Pilih bandara';
        const cleanCity = airport.city ? airport.city.replace(/\s*\([^)]*\)/g, '').trim() : '';
        const cleanName = airport.name ? airport.name.replace(/^Bandara(\s+Internasional)?\s+/i, '').trim() : '';
        if (cleanCity && cleanName) {
            if (cleanName.toLowerCase() === cleanCity.toLowerCase()) {
                return cleanCity;
            }
            return `${cleanCity} - ${cleanName}`;
        }
        return airport.city || airport.name || 'Pilih bandara';
    };

    // Swap Origin and Destination
    const handleSwap = () => {
        setSwapRotating(true);
        const temp = origin;
        setOrigin(destination);
        setDestination(temp);
        setTimeout(() => setSwapRotating(false), 250);
    };

    // Filtered lists
    const filteredOrigins = airports.filter((a) =>
        a.iata_code.toLowerCase().includes(originSearch.toLowerCase()) ||
        a.city.toLowerCase().includes(originSearch.toLowerCase()) ||
        a.name.toLowerCase().includes(originSearch.toLowerCase())
    );

    const filteredDests = airports.filter((a) =>
        a.iata_code.toLowerCase().includes(destSearch.toLowerCase()) ||
        a.city.toLowerCase().includes(destSearch.toLowerCase()) ||
        a.name.toLowerCase().includes(destSearch.toLowerCase())
    );

    // Min date is today
    const todayStr = new Date().toISOString().split('T')[0];

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (origin === destination) {
            setError('Bandara asal dan tujuan tidak boleh sama.');
            return;
        }

        if (date < todayStr) {
            setError('Tanggal keberangkatan tidak boleh di masa lalu.');
            return;
        }

        if (tripType === 'round_trip' && returnDate < date) {
            setError('Tanggal kepulangan harus sama atau setelah tanggal keberangkatan.');
            return;
        }

        const newCriteria = {
            trip: tripType,
            origin,
            destination,
            date,
            return_date: tripType === 'round_trip' ? returnDate : null,
            passengers: parseInt(passengers, 10),
            cabin,
        };

        setSearchCriteria(newCriteria);
        updatePassengersCount(parseInt(passengers, 10));

        if (onSearchSubmit) {
            onSearchSubmit(newCriteria);
        } else {
            const queryParams = new URLSearchParams({
                trip: tripType,
                origin,
                destination,
                date,
                passengers: passengers.toString(),
                cabin,
            });
            if (tripType === 'round_trip' && returnDate) {
                queryParams.set('return_date', returnDate);
            }
            navigate(`/cari?${queryParams.toString()}`);
        }
    };

    return (
        <div className="bg-cloud-0 rounded-2xl shadow-card border border-cloud-200 p-5 sm:p-7 w-full max-w-[1360px] mx-auto relative z-20">
            {error && (
                <div className="mb-5 p-3.5 bg-stop-bg border border-stop/30 text-stop text-xs font-semibold rounded-xl flex items-center gap-2">
                    <span>⚠️ {error}</span>
                </div>
            )}

            {/* Trip Type Selector (One Way vs Round Trip) */}
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-cloud-100">
                <div className="inline-flex p-1 bg-cloud-50 rounded-xl border border-cloud-200 relative">
                    <button
                        type="button"
                        id="tab-trip-one-way"
                        onClick={() => setTripType('one_way')}
                        className={`relative z-10 px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                            tripType === 'one_way' ? 'bg-sky-600 text-white shadow-xs' : 'text-cloud-700 hover:text-sky-950'
                        }`}
                    >
                        <ArrowRight className="w-3.5 h-3.5" />
                        <span>Satu Arah</span>
                    </button>
                    <button
                        type="button"
                        id="tab-trip-round-trip"
                        onClick={() => {
                            setTripType('round_trip');
                            if (!returnDate && date) {
                                const d = new Date(date);
                                d.setDate(d.getDate() + 3);
                                setReturnDate(d.toISOString().split('T')[0]);
                            }
                        }}
                        className={`relative z-10 px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                            tripType === 'round_trip' ? 'bg-sky-600 text-white shadow-xs' : 'text-cloud-700 hover:text-sky-950'
                        }`}
                    >
                        <Repeat className="w-3.5 h-3.5" />
                        <span>Pulang Pergi</span>
                    </button>
                </div>

                <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-cloud-600">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Transparansi Tarif PM 20/2019</span>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Route Selector (Origin - Swap - Destination) */}
                <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
                    {/* Origin Airport */}
                    <div className="md:col-span-5 relative" ref={originRef}>
                        <label className="block text-xs font-bold uppercase tracking-wider text-cloud-600 mb-1 flex items-center gap-1.5">
                            <PlaneTakeoff className="w-3.5 h-3.5 text-sky-600" />
                            Dari (Asal)
                        </label>
                        <button
                            type="button"
                            id="btn-select-origin"
                            onClick={() => {
                                setOriginOpen(!originOpen);
                                setDestOpen(false);
                            }}
                            className="w-full h-15 px-4 bg-cloud-0 hover:bg-sky-25 border border-cloud-300 hover:border-sky-400 rounded-xl flex items-center justify-between text-left transition-colors cursor-pointer group"
                        >
                            <div className="flex flex-col min-w-0 pr-2">
                                <span className="font-mono text-2xl font-black text-sky-950 tracking-tight group-hover:text-sky-600 transition-colors">
                                    {originAirport ? originAirport.iata_code : origin}
                                </span>
                                <span className="text-xs text-cloud-600 font-semibold truncate max-w-[260px] sm:max-w-[320px]">
                                    {formatAirportDisplay(originAirport)}
                                </span>
                            </div>
                            <MapPin className="w-4 h-4 text-cloud-400 shrink-0" />
                        </button>

                        {/* Autocomplete Picker Dialog */}
                        {originOpen && createPortal(
                            <div
                                className="fixed inset-0 z-[9999] bg-sky-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
                                onClick={() => {
                                    setOriginOpen(false);
                                    setOriginSearch('');
                                }}
                            >
                                <div
                                    className="bg-cloud-0 w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl shadow-2xl border border-cloud-200 p-5 sm:p-6 max-h-[85vh] flex flex-col animate-in fade-in zoom-in-95 duration-150"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div className="flex items-center justify-between pb-3 border-b border-cloud-100 mb-3">
                                        <div className="flex items-center gap-2">
                                            <PlaneTakeoff className="w-4 h-4 text-sky-600" />
                                            <h3 className="font-bold text-sky-950 text-sm">Pilih Bandara Asal</h3>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOriginOpen(false);
                                                setOriginSearch('');
                                            }}
                                            aria-label="Tutup dialog bandara asal"
                                            className="w-7 h-7 rounded-full bg-cloud-50 hover:bg-cloud-100 text-cloud-600 flex items-center justify-center cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-600"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className="relative mb-3">
                                        <Search className="w-4 h-4 text-cloud-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            id="input-search-origin"
                                            placeholder="Ketik kota atau nama bandara..."
                                            value={originSearch}
                                            onChange={(e) => setOriginSearch(e.target.value)}
                                            autoFocus
                                            className="w-full pl-9 pr-3 py-2 bg-cloud-50 border border-cloud-300 rounded-lg text-xs font-semibold text-sky-950 focus:border-sky-600 focus:bg-cloud-0 focus:outline-none"
                                        />
                                    </div>

                                    {/* Popular Airport Chips */}
                                    <div className="mb-3">
                                        <span className="text-[10px] font-bold text-cloud-600 uppercase tracking-wider block mb-1.5">
                                            Bandara Populer
                                        </span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {[
                                                { code: 'CGK', city: 'Jakarta (CGK)' },
                                                { code: 'HLP', city: 'Jakarta (Halim)' },
                                                { code: 'DPS', city: 'Bali (DPS)' },
                                                { code: 'SUB', city: 'Surabaya' },
                                                { code: 'YIA', city: 'Yogyakarta' },
                                                { code: 'KNO', city: 'Medan' },
                                                { code: 'UPG', city: 'Makassar' },
                                                { code: 'BPN', city: 'Balikpapan' },
                                                { code: 'LBJ', city: 'Labuan Bajo' },
                                                { code: 'LOP', city: 'Lombok' },
                                                { code: 'SOQ', city: 'Raja Ampat' },
                                                { code: 'DTB', city: 'Danau Toba' },
                                            ].map((p) => (
                                                <button
                                                    key={p.code}
                                                    type="button"
                                                    onClick={() => {
                                                        setOrigin(p.code);
                                                        setOriginOpen(false);
                                                        setOriginSearch('');
                                                    }}
                                                    className="px-2 py-0.5 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md text-xs font-semibold text-sky-950 cursor-pointer flex items-center gap-1.5"
                                                >
                                                    <span className="font-mono font-bold text-sky-600">{p.code}</span>
                                                    <span>{p.city}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="overflow-y-auto max-h-80 sm:max-h-96 space-y-1 divide-y divide-cloud-100 pr-1">
                                        {filteredOrigins.length === 0 ? (
                                            <p className="text-center py-6 text-xs text-cloud-600">
                                                Bandara tidak ditemukan untuk "{originSearch}".
                                            </p>
                                        ) : (
                                            filteredOrigins.map((a) => (
                                                <button
                                                    key={a.iata_code}
                                                    type="button"
                                                    onClick={() => {
                                                        setOrigin(a.iata_code);
                                                        setOriginOpen(false);
                                                        setOriginSearch('');
                                                    }}
                                                    className="w-full py-2.5 px-3 text-left rounded-lg hover:bg-sky-50 flex items-center justify-between transition-colors cursor-pointer group"
                                                >
                                                    <div className="min-w-0 pr-3">
                                                        <p className="text-xs font-bold text-sky-950 group-hover:text-sky-600 transition-colors">{a.city}</p>
                                                        <p className="text-[11px] text-cloud-600 truncate">{a.name}</p>
                                                    </div>
                                                    <span className="font-mono font-bold text-xs bg-sky-100 text-sky-900 px-2 py-0.5 rounded shrink-0">
                                                        {a.iata_code}
                                                    </span>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>,
                            document.body
                        )}
                    </div>

                    {/* Swap Button */}
                    <div className="md:col-span-1 flex justify-center py-1">
                        <button
                            type="button"
                            id="btn-swap-airports"
                            onClick={handleSwap}
                            aria-label="Tukar bandara asal dan tujuan"
                            className={`w-10 h-10 rounded-full bg-cloud-0 hover:bg-sky-50 border border-cloud-300 hover:border-sky-400 text-sky-600 hover:text-sky-950 flex items-center justify-center shadow-xs transition-all cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-600 ${
                                swapRotating ? 'rotate-180 duration-200' : ''
                            }`}
                            title="Tukar bandara asal dan tujuan"
                        >
                            <ArrowLeftRight className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Destination Airport */}
                    <div className="md:col-span-5 relative" ref={destRef}>
                        <label className="block text-xs font-bold uppercase tracking-wider text-cloud-600 mb-1 flex items-center gap-1.5">
                            <PlaneLanding className="w-3.5 h-3.5 text-sky-600" />
                            Ke (Tujuan)
                        </label>
                        <button
                            type="button"
                            id="btn-select-dest"
                            onClick={() => {
                                setDestOpen(!destOpen);
                                setOriginOpen(false);
                            }}
                            className="w-full h-15 px-4 bg-cloud-0 hover:bg-sky-25 border border-cloud-300 hover:border-sky-400 rounded-xl flex items-center justify-between text-left transition-colors cursor-pointer group"
                        >
                            <div className="flex flex-col min-w-0 pr-2">
                                <span className="font-mono text-2xl font-black text-sky-950 tracking-tight group-hover:text-sky-600 transition-colors">
                                    {destAirport ? destAirport.iata_code : destination}
                                </span>
                                <span className="text-xs text-cloud-600 font-semibold truncate max-w-[260px] sm:max-w-[320px]">
                                    {formatAirportDisplay(destAirport)}
                                </span>
                            </div>
                            <MapPin className="w-4 h-4 text-cloud-400 shrink-0" />
                        </button>

                        {/* Autocomplete Picker Dialog */}
                        {destOpen && createPortal(
                            <div
                                className="fixed inset-0 z-[9999] bg-sky-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
                                onClick={() => {
                                    setDestOpen(false);
                                    setDestSearch('');
                                }}
                            >
                                <div
                                    className="bg-cloud-0 w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl shadow-2xl border border-cloud-200 p-5 sm:p-6 max-h-[85vh] flex flex-col animate-in fade-in zoom-in-95 duration-150"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div className="flex items-center justify-between pb-3 border-b border-cloud-100 mb-3">
                                        <div className="flex items-center gap-2">
                                            <PlaneLanding className="w-4 h-4 text-sky-600" />
                                            <h3 className="font-bold text-sky-950 text-sm">Pilih Bandara Tujuan</h3>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setDestOpen(false);
                                                setDestSearch('');
                                            }}
                                            aria-label="Tutup dialog bandara tujuan"
                                            className="w-7 h-7 rounded-full bg-cloud-50 hover:bg-cloud-100 text-cloud-600 flex items-center justify-center cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-600"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className="relative mb-3">
                                        <Search className="w-4 h-4 text-cloud-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            id="input-search-dest"
                                            placeholder="Ketik kota atau nama bandara..."
                                            value={destSearch}
                                            onChange={(e) => setDestSearch(e.target.value)}
                                            autoFocus
                                            className="w-full pl-9 pr-3 py-2 bg-cloud-50 border border-cloud-300 rounded-lg text-xs font-semibold text-sky-950 focus:border-sky-600 focus:bg-cloud-0 focus:outline-none"
                                        />
                                    </div>

                                    {/* Popular Airport Chips */}
                                    <div className="mb-3">
                                        <span className="text-[10px] font-bold text-cloud-600 uppercase tracking-wider block mb-1.5">
                                            Bandara Populer
                                        </span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {[
                                                { code: 'DPS', city: 'Bali (DPS)' },
                                                { code: 'LBJ', city: 'Labuan Bajo' },
                                                { code: 'CGK', city: 'Jakarta (CGK)' },
                                                { code: 'HLP', city: 'Jakarta (Halim)' },
                                                { code: 'SUB', city: 'Surabaya' },
                                                { code: 'YIA', city: 'Yogyakarta' },
                                                { code: 'KNO', city: 'Medan' },
                                                { code: 'UPG', city: 'Makassar' },
                                                { code: 'LOP', city: 'Lombok' },
                                                { code: 'SOQ', city: 'Raja Ampat' },
                                                { code: 'BPN', city: 'Balikpapan' },
                                                { code: 'DTB', city: 'Danau Toba' },
                                            ].map((p) => (
                                                <button
                                                    key={p.code}
                                                    type="button"
                                                    onClick={() => {
                                                        setDestination(p.code);
                                                        setDestOpen(false);
                                                        setDestSearch('');
                                                    }}
                                                    className="px-2 py-0.5 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md text-xs font-semibold text-sky-950 cursor-pointer flex items-center gap-1.5"
                                                >
                                                    <span className="font-mono font-bold text-sky-600">{p.code}</span>
                                                    <span>{p.city}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="overflow-y-auto max-h-80 sm:max-h-96 space-y-1 divide-y divide-cloud-100 pr-1">
                                        {filteredDests.length === 0 ? (
                                            <p className="text-center py-6 text-xs text-cloud-600">
                                                Bandara tidak ditemukan untuk "{destSearch}".
                                            </p>
                                        ) : (
                                            filteredDests.map((a) => (
                                                <button
                                                    key={a.iata_code}
                                                    type="button"
                                                    onClick={() => {
                                                        setDestination(a.iata_code);
                                                        setDestOpen(false);
                                                        setDestSearch('');
                                                    }}
                                                    className="w-full py-2.5 px-3 text-left rounded-lg hover:bg-sky-50 flex items-center justify-between transition-colors cursor-pointer group"
                                                >
                                                    <div className="min-w-0 pr-3">
                                                        <p className="text-xs font-bold text-sky-950 group-hover:text-sky-600 transition-colors">{a.city}</p>
                                                        <p className="text-[11px] text-cloud-600 truncate">{a.name}</p>
                                                    </div>
                                                    <span className="font-mono font-bold text-xs bg-sky-100 text-sky-900 px-2 py-0.5 rounded shrink-0">
                                                        {a.iata_code}
                                                    </span>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>,
                            document.body
                        )}
                    </div>
                </div>

                {/* Popular Route Presets */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
                    <span className="text-cloud-600 font-bold shrink-0 flex items-center gap-1">
                        <Navigation className="w-3.5 h-3.5 text-sky-600" />
                        Rute Cepat:
                    </span>
                    {[
                        { label: 'Jakarta ➔ Bali', from: 'CGK', to: 'DPS' },
                        { label: 'Jakarta ➔ Surabaya', from: 'CGK', to: 'SUB' },
                        { label: 'Jakarta ➔ Jogja', from: 'CGK', to: 'JOG' },
                        { label: 'Jakarta ➔ Medan', from: 'CGK', to: 'KNO' },
                        { label: 'Surabaya ➔ Bali', from: 'SUB', to: 'DPS' },
                    ].map((r, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => {
                                setOrigin(r.from);
                                setDestination(r.to);
                            }}
                            className={`px-3 py-1 rounded-full border transition-all cursor-pointer shrink-0 font-medium ${
                                origin === r.from && destination === r.to
                                    ? 'bg-sky-600 text-white border-sky-600 shadow-2xs'
                                    : 'bg-cloud-50 hover:bg-cloud-100 text-sky-950 border-cloud-200'
                            }`}
                        >
                            {r.label}
                        </button>
                    ))}
                </div>

                {/* Bottom Row: Departure Date, Return Date, Passengers, Cabin, Search CTA */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
                    {/* Departure Date */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-cloud-600 mb-1 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-sky-600" />
                            Keberangkatan
                        </label>
                        <input
                            type="date"
                            id="input-date"
                            min={todayStr}
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full h-11 px-3 bg-cloud-0 border border-cloud-300 rounded-xl text-xs font-semibold text-sky-950 focus:border-sky-600 focus:outline-none cursor-pointer"
                        />
                    </div>

                    {/* Return Date (if Round Trip) */}
                    {tripType === 'round_trip' ? (
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-cloud-600 mb-1 flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-sky-600" />
                                Kepulangan
                            </label>
                            <input
                                type="date"
                                id="input-return-date"
                                min={date || todayStr}
                                value={returnDate}
                                onChange={(e) => setReturnDate(e.target.value)}
                                className="w-full h-11 px-3 bg-cloud-0 border border-cloud-300 rounded-xl text-xs font-semibold text-sky-950 focus:border-sky-600 focus:outline-none cursor-pointer"
                            />
                        </div>
                    ) : (
                        <div className="hidden lg:block opacity-60">
                            <label className="block text-xs font-bold uppercase tracking-wider text-cloud-400 mb-1">
                                Kepulangan
                            </label>
                            <div className="w-full h-11 px-3 bg-cloud-50 border border-cloud-200 rounded-xl text-xs text-cloud-400 flex items-center justify-between">
                                <span>Satu Arah Saja</span>
                                <span className="text-[10px] text-cloud-400 font-mono">-</span>
                            </div>
                        </div>
                    )}

                    {/* Passenger Count */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-cloud-600 mb-1 flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-sky-600" />
                            Jumlah Penumpang
                        </label>
                        <select
                            id="select-passengers"
                            value={passengers}
                            onChange={(e) => setPassengers(e.target.value)}
                            className="w-full h-11 px-3 bg-cloud-0 border border-cloud-300 rounded-xl text-xs font-semibold text-sky-950 focus:border-sky-600 focus:outline-none cursor-pointer"
                        >
                            <option value="1">1 Penumpang</option>
                            <option value="2">2 Penumpang</option>
                            <option value="3">3 Penumpang</option>
                            <option value="4">4 Penumpang</option>
                            <option value="5">5 Penumpang</option>
                        </select>
                    </div>

                    {/* Cabin Class */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-cloud-600 mb-1 flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-sky-600" />
                            Kelas Kabin
                        </label>
                        <select
                            id="select-cabin"
                            value={cabin}
                            onChange={(e) => setCabin(e.target.value)}
                            className="w-full h-11 px-3 bg-cloud-0 border border-cloud-300 rounded-xl text-xs font-semibold text-sky-950 focus:border-sky-600 focus:outline-none cursor-pointer"
                        >
                            <option value="economy">Ekonomi</option>
                            <option value="business">Bisnis</option>
                        </select>
                    </div>

                    {/* CTA Button */}
                    <div className="sm:col-span-2 lg:col-span-1 flex items-end">
                        <button
                            type="submit"
                            id="btn-search-flights"
                            className="w-full h-11 bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white font-bold rounded-xl shadow-card transition-all flex items-center justify-center gap-2 cursor-pointer text-xs sm:text-sm"
                        >
                            <Search className="w-4 h-4 stroke-[2.2]" />
                            <span>Cari Penerbangan</span>
                        </button>
                    </div>
                </div>

                {/* Interactive Route Map */}
                {showMap && origin !== destination && (
                    <div className="pt-2">
                        <RouteMap
                            originIata={origin}
                            destinationIata={destination}
                            originAirport={originAirport}
                            destAirport={destAirport}
                        />
                    </div>
                )}
            </form>
        </div>
    );
}
