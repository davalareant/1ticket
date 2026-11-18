import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useBooking } from '../context/BookingContext';
import FlightCard from '../components/FlightCard';
import AirlineLogo from '../components/AirlineLogo';
import AirplaneLoader from '../components/AirplaneLoader';
import FlightSearchForm from '../components/FlightSearchForm';
import EmptyState from '../components/ui/EmptyState';
import {
    Filter,
    ArrowUpDown,
    Calendar,
    AlertCircle,
    ChevronDown,
    RefreshCw,
    CheckCircle2,
    SlidersHorizontal,
    PlaneTakeoff,
    PlaneLanding,
    Repeat,
    ArrowRight,
    Edit3
} from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

export default function SearchPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const { setSelectedFlight, setReturnFlight, selectedFlight, returnFlight, setSearchCriteria } = useBooking();

    const trip = searchParams.get('trip') || 'one_way';
    const origin = searchParams.get('origin') || 'CGK';
    const destination = searchParams.get('destination') || 'DPS';
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const returnDateParam = searchParams.get('return_date') || '';
    const passengers = parseInt(searchParams.get('passengers') || '1', 10);
    const cabin = searchParams.get('cabin') || 'economy';

    // Step in round trip: 'outbound' (1. Pergi) or 'return' (2. Pulang)
    const [selectionStep, setSelectionStep] = useState('outbound');

    const [loading, setLoading] = useState(true);
    const [searchResult, setSearchResult] = useState(null);
    const [error, setError] = useState('');

    // Filter & Sort states
    const [sortBy, setSortBy] = useState('price_asc'); // price_asc, departure_asc, duration_asc
    const [selectedAirline, setSelectedAirline] = useState('');
    const [selectedTimeSlot, setSelectedTimeSlot] = useState(''); // pagi, siang, sore, malam
    const [maxPrice, setMaxPrice] = useState(5000000);
    const [showTotalPrice, setShowTotalPrice] = useState(false);

    const [showEditSearch, setShowEditSearch] = useState(false);
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

    // Active query direction depends on step
    const currentOrigin = selectionStep === 'return' ? destination : origin;
    const currentDestination = selectionStep === 'return' ? origin : destination;
    const currentDate = selectionStep === 'return' ? (returnDateParam || date) : date;

    const fetchFlights = (targetDate = currentDate) => {
        setLoading(true);
        setError('');

        const params = {
            origin: currentOrigin,
            destination: currentDestination,
            date: targetDate,
            passengers,
            cabin,
            sort: sortBy,
        };

        if (selectedAirline) params.airline_id = selectedAirline;
        if (selectedTimeSlot) params.time_filter = selectedTimeSlot;

        const minTimePromise = new Promise((resolve) => setTimeout(resolve, 350));
        const apiPromise = api.searchFlights(params);

        Promise.all([apiPromise, minTimePromise])
            .then(([res]) => {
                setSearchResult(res);
            })
            .catch((err) => {
                setError(err.message || 'Gagal memuat jadwal penerbangan.');
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchFlights(currentDate);
    }, [currentOrigin, currentDestination, currentDate, passengers, cabin, sortBy, selectedAirline, selectedTimeSlot]);

    const handleDateStripClick = (newDate) => {
        if (selectionStep === 'return') {
            setSearchParams({
                trip,
                origin,
                destination,
                date,
                return_date: newDate,
                passengers: String(passengers),
                cabin,
            });
        } else {
            setSearchParams({
                trip,
                origin,
                destination,
                date: newDate,
                ...(returnDateParam ? { return_date: returnDateParam } : {}),
                passengers: String(passengers),
                cabin,
            });
        }
    };

    const handleSelectFlight = (flight) => {
        if (trip === 'round_trip' && selectionStep === 'outbound') {
            setSelectedFlight(flight);
            setSelectionStep('return');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (trip === 'round_trip' && selectionStep === 'return') {
            setReturnFlight(flight);
            setSearchCriteria({
                trip,
                origin,
                destination,
                date,
                return_date: returnDateParam,
                passengers,
                cabin,
            });
            navigate('/pesan/penumpang');
        } else {
            setSelectedFlight(flight);
            setReturnFlight(null);
            setSearchCriteria({
                trip,
                origin,
                destination,
                date,
                passengers,
                cabin,
            });
            navigate('/pesan/penumpang');
        }
    };

    // Filter flights by max price locally if specified
    const filteredFlights = (searchResult?.flights || []).filter((f) => {
        if (f.price > maxPrice) return false;
        return true;
    });

    // Unique airlines from flights for filter
    const airlines = searchResult?.flights
        ? Array.from(new Map(searchResult.flights.map((f) => [f.airline.id, f.airline])).values())
        : [];

    return (
        <div className="min-h-screen bg-cloud-50 pb-24">
            {/* Search Summary Header */}
            <div className="bg-sky-950 text-white py-6 border-b border-sky-900">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        {/* Step indicator for Round Trip */}
                        {trip === 'round_trip' && (
                            <div className="flex items-center gap-2 mb-2">
                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                                    selectionStep === 'outbound'
                                        ? 'bg-sky-600 text-white'
                                        : 'bg-go text-white'
                                }`}>
                                    {selectionStep === 'outbound' ? 'Langkah 1: Pilih Tiket Pergi' : 'Langkah 2: Pilih Tiket Pulang'}
                                </span>
                                <span className="text-xs text-sky-200/70">
                                    {trip === 'round_trip' ? 'Pulang Pergi' : 'Satu Arah'}
                                </span>
                            </div>
                        )}

                        <div className="flex items-center gap-3">
                            <span className="font-mono text-2xl sm:text-3xl font-black text-white">
                                {currentOrigin}
                            </span>
                            <span className="text-xl text-sky-400">✈</span>
                            <span className="font-mono text-2xl sm:text-3xl font-black text-white">
                                {currentDestination}
                            </span>
                        </div>
                        <p className="text-xs text-sky-200/80 mt-1 font-mono">
                            {currentDate} / {passengers} Penumpang / Kelas {cabin === 'business' ? 'Bisnis' : 'Ekonomi'}
                        </p>
                    </div>

                    <button
                        type="button"
                        id="btn-edit-search"
                        onClick={() => setShowEditSearch(!showEditSearch)}
                        className="px-4 py-2 bg-sky-900/60 hover:bg-sky-900 border border-sky-800 rounded-xl text-xs font-bold text-white transition-all cursor-pointer flex items-center gap-1.5"
                    >
                        <span>{showEditSearch ? 'Tutup Form' : 'Ubah Pencarian'}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showEditSearch ? 'rotate-180' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Selected Outbound Summary Banner when on Return step */}
            {trip === 'round_trip' && selectionStep === 'return' && selectedFlight && (
                <div className="bg-go-bg border-b border-go/20 py-3.5 px-4 sm:px-8">
                    <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-go text-white flex items-center justify-center font-bold text-xs">
                                ✓
                            </div>
                            <div>
                                <span className="text-xs font-bold text-sky-950 block">
                                    Tiket Pergi Terpilih: {selectedFlight.airline?.name} ({selectedFlight.flight_number})
                                </span>
                                <span className="text-[11px] text-cloud-700 font-mono">
                                    {origin} → {destination} / {selectedFlight.local_departure_time} - {selectedFlight.local_arrival_time} / {formatRupiah(selectedFlight.price)}/pax
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                setSelectionStep('outbound');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="px-3.5 py-1.5 bg-cloud-0 text-go hover:bg-go-bg border border-go/30 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Ganti Tiket Pergi</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Collapsible Edit Form */}
            {showEditSearch && (
                <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-6">
                    <FlightSearchForm
                        initialValues={{
                            trip,
                            origin,
                            destination,
                            date,
                            return_date: returnDateParam,
                            passengers,
                            cabin
                        }}
                        showMap={false}
                        onSearchSubmit={(newCriteria) => {
                            setShowEditSearch(false);
                            const params = {
                                trip: newCriteria.trip || 'one_way',
                                origin: newCriteria.origin,
                                destination: newCriteria.destination,
                                date: newCriteria.date,
                                passengers: String(newCriteria.passengers),
                                cabin: newCriteria.cabin,
                            };
                            if (newCriteria.return_date) {
                                params.return_date = newCriteria.return_date;
                            }
                            setSearchParams(params);
                            setSelectionStep('outbound');
                        }}
                    />
                </div>
            )}

            {/* Low Fare Calendar Strip (7 days with Lowest Price) */}
            {searchResult?.date_strip && (
                <div className="bg-cloud-0 border-b border-cloud-200 py-3 shadow-2xs sticky top-16 z-30">
                    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                            {searchResult.date_strip.map((strip) => {
                                const isCurrent = strip.is_selected;
                                return (
                                    <button
                                        key={strip.date}
                                        onClick={() => handleDateStripClick(strip.date)}
                                        className={`flex-1 min-w-[120px] p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                                            isCurrent
                                                ? 'bg-sky-600 text-white border-sky-600 shadow-xs font-bold'
                                                : 'bg-cloud-0 hover:bg-sky-25 border-cloud-200 text-sky-950'
                                        }`}
                                    >
                                        <span className={`text-[11px] block ${isCurrent ? 'text-sky-100' : 'text-cloud-600'}`}>
                                            {strip.day_name}, {strip.formatted}
                                        </span>
                                        <span className={`font-mono text-xs font-bold block mt-0.5 tabular-nums ${
                                            isCurrent ? 'text-white' : strip.min_price ? 'text-sky-950' : 'text-cloud-400'
                                        }`}>
                                            {strip.min_price
                                                ? formatRupiah(strip.min_price)
                                                : 'Habis'}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* Main 2-Column Responsive Layout */}
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left Sticky Filter Sidebar (Desktop) */}
                    <aside className="hidden lg:block lg:col-span-3 sticky top-36 space-y-6">
                        <div className="bg-cloud-0 rounded-2xl border border-cloud-200 p-5 shadow-card space-y-5">
                            <div className="flex items-center justify-between pb-3 border-b border-cloud-100">
                                <h3 className="font-bold text-xs uppercase tracking-wider text-sky-950 flex items-center gap-2">
                                    <SlidersHorizontal className="w-4 h-4 text-sky-600" />
                                    Filter Penerbangan
                                </h3>
                                {(selectedAirline || selectedTimeSlot || maxPrice < 5000000) && (
                                    <button
                                        onClick={() => {
                                            setSelectedAirline('');
                                            setSelectedTimeSlot('');
                                            setMaxPrice(5000000);
                                        }}
                                        className="text-xs text-sky-600 hover:text-sky-700 font-semibold cursor-pointer"
                                    >
                                        Reset
                                    </button>
                                )}
                            </div>

                            {/* Max Price Slider */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-bold text-cloud-600 uppercase tracking-wider">
                                        Harga Maksimal
                                    </span>
                                    <span className="font-mono text-xs font-black text-sky-950">
                                        {formatRupiah(maxPrice)}
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min="400000"
                                    max="5000000"
                                    step="50000"
                                    value={maxPrice}
                                    onChange={(e) => setMaxPrice(parseInt(e.target.value, 10))}
                                    className="w-full accent-sky-600 cursor-pointer"
                                />
                            </div>

                            {/* Time Slot Filter */}
                            <div>
                                <label className="block text-xs font-bold text-cloud-600 uppercase tracking-wider mb-2">
                                    Waktu Keberangkatan
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                        { id: 'pagi', label: 'Pagi', time: '04:00 - 11:00' },
                                        { id: 'siang', label: 'Siang', time: '11:00 - 15:00' },
                                        { id: 'sore', label: 'Sore', time: '15:00 - 18:30' },
                                        { id: 'malam', label: 'Malam', time: '18:30 - 24:00' },
                                    ].map((slot) => {
                                        const isSelected = selectedTimeSlot === slot.id;
                                        return (
                                            <button
                                                key={slot.id}
                                                type="button"
                                                onClick={() => setSelectedTimeSlot(isSelected ? '' : slot.id)}
                                                className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                                                    isSelected
                                                        ? 'bg-sky-600 text-white border-sky-600 font-bold shadow-2xs'
                                                        : 'bg-cloud-0 hover:bg-sky-25 border-cloud-200 text-sky-950'
                                                }`}
                                            >
                                                <span className="block text-xs">{slot.label}</span>
                                                <span className={`block text-[10px] ${isSelected ? 'text-sky-100' : 'text-cloud-600'}`}>
                                                    {slot.time}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Airline Filter */}
                            <div>
                                <label className="block text-xs font-bold text-cloud-600 uppercase tracking-wider mb-2">
                                    Maskapai
                                </label>
                                <div className="space-y-1">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedAirline('')}
                                        className={`w-full px-3 py-1.5 rounded-lg text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                                            !selectedAirline ? 'bg-sky-600 text-white' : 'hover:bg-cloud-50 text-sky-950'
                                        }`}
                                    >
                                        <span>Semua Maskapai</span>
                                    </button>
                                    {airlines.map((a) => {
                                        const isSelected = selectedAirline === String(a.id);
                                        return (
                                            <button
                                                key={a.id}
                                                type="button"
                                                onClick={() => setSelectedAirline(isSelected ? '' : String(a.id))}
                                                className={`w-full px-3 py-1.5 rounded-lg text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                                                    isSelected ? 'bg-sky-600 text-white' : 'hover:bg-cloud-50 text-sky-950'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <AirlineLogo airline={a} size="xs" />
                                                    <span>{a.name}</span>
                                                </div>
                                                <span className="font-mono text-[10px] bg-cloud-100 text-sky-950 px-1.5 py-0.5 rounded">
                                                    {a.code}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Right Main Content (Flight list) */}
                    <div className="lg:col-span-9 space-y-4">
                        {/* Sort & Quick Filter Bar */}
                        <div className="bg-cloud-0 rounded-xl border border-cloud-200 p-3.5 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-cloud-600 uppercase tracking-wider">
                                    Urutkan:
                                </span>
                                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                                    {[
                                        { id: 'price_asc', label: 'Termurah' },
                                        { id: 'departure_asc', label: 'Terawal' },
                                        { id: 'duration_asc', label: 'Tercepat' },
                                    ].map((s) => (
                                        <button
                                            key={s.id}
                                            type="button"
                                            onClick={() => setSortBy(s.id)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                                sortBy === s.id
                                                    ? 'bg-sky-600 text-white shadow-2xs'
                                                    : 'bg-cloud-50 text-cloud-700 hover:bg-cloud-100 hover:text-sky-950'
                                            }`}
                                        >
                                            {s.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-sky-950 bg-sky-50 px-3 py-1.5 rounded-lg border border-sky-200">
                                    <input
                                        type="checkbox"
                                        checked={showTotalPrice}
                                        onChange={(e) => setShowTotalPrice(e.target.checked)}
                                        className="w-3.5 h-3.5 rounded text-sky-600 border-cloud-300 focus:ring-sky-500"
                                    />
                                    <span>Total {passengers} Penumpang</span>
                                </label>
                                <span className="text-xs font-semibold text-cloud-600 hidden sm:inline">
                                    Menampilkan <strong>{filteredFlights.length}</strong> tiket
                                </span>
                            </div>
                        </div>

                        {/* Flights Rendering */}
                        {loading ? (
                            <div className="py-16">
                                <AirplaneLoader message={`Mencari jadwal penerbangan ${currentOrigin} → ${currentDestination}...`} />
                            </div>
                        ) : error ? (
                            <div className="p-6 bg-stop-bg border border-stop/30 rounded-2xl text-center space-y-3">
                                <AlertCircle className="w-8 h-8 text-stop mx-auto" />
                                <p className="text-sm font-bold text-stop">{error}</p>
                                <button
                                    onClick={() => fetchFlights(currentDate)}
                                    className="px-4 py-2 bg-stop text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 hover:bg-stop/90 transition-colors"
                                >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                    <span>Coba Lagi</span>
                                </button>
                            </div>
                        ) : filteredFlights.length === 0 ? (
                            <EmptyState
                                icon={AlertCircle}
                                title="Penerbangan Tidak Ditemukan"
                                description="Tidak ada jadwal penerbangan untuk rute atau kriteria filter yang Anda pilih. Silakan ubah tanggal atau bersihkan filter."
                                actionLabel="Bersihkan Filter"
                                onAction={() => {
                                    setSelectedAirline('');
                                    setSelectedTimeSlot('');
                                    setMaxPrice(5000000);
                                }}
                            />
                        ) : (
                            <div className="space-y-4">
                                {filteredFlights.map((flight, idx) => (
                                    <FlightCard
                                        key={flight.id}
                                        flight={flight}
                                        index={idx}
                                        passengerCount={passengers}
                                        showTotalPrice={showTotalPrice}
                                        onSelectFlight={handleSelectFlight}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
