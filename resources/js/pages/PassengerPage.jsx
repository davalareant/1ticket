import React, { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import RunwayStepper from '../components/aviation/RunwayStepper';
import PriceBar from '../components/PriceBar';
import AirlineLogo from '../components/AirlineLogo';
import { Mail, ArrowRight, Plane, Copy, Check } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

export default function PassengerPage() {
    const { user, isAuthenticated, loading: authLoading } = useAuth();
    const { selectedFlight, passengers, setPassengers, contact, setContact } = useBooking();
    const navigate = useNavigate();

    const [errors, setErrors] = useState({});
    const [copiedIndex, setCopiedIndex] = useState(null);

    // Load draft from sessionStorage on mount
    useEffect(() => {
        try {
            const savedDraft = sessionStorage.getItem('1tiket_passenger_draft');
            if (savedDraft) {
                const parsed = JSON.parse(savedDraft);
                if (parsed.contact) setContact(parsed.contact);
                if (parsed.passengers && Array.isArray(parsed.passengers) && parsed.passengers.length === passengers.length) {
                    setPassengers(parsed.passengers);
                }
            }
        } catch {
            // fallback gracefully
        }
    }, []);

    // Autofill contact from logged in user account
    useEffect(() => {
        if (user) {
            setContact((prev) => ({
                name: prev.name || user.name || '',
                email: prev.email || user.email || '',
                phone: prev.phone || user.phone || '081234567890',
            }));

            setPassengers((prev) => {
                if (prev.length > 0 && !prev[0].full_name) {
                    const next = [...prev];
                    next[0] = {
                        ...next[0],
                        full_name: user.name || '',
                        is_mononym: false,
                    };
                    return next;
                }
                return prev;
            });
        }
    }, [user]);

    // Save draft to sessionStorage when values change
    useEffect(() => {
        try {
            sessionStorage.setItem('1tiket_passenger_draft', JSON.stringify({ contact, passengers }));
        } catch {
            // ignore
        }
    }, [contact, passengers]);

    // Check if flight is chosen
    if (!selectedFlight) {
        return <Navigate to="/cari" replace />;
    }

    // Require login before passenger step
    if (!authLoading && !isAuthenticated) {
        return <Navigate to="/masuk?redirect=/pesan/penumpang" replace />;
    }

    const handlePassengerChange = (index, field, value) => {
        setPassengers((prev) => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            return updated;
        });
    };

    const handleContactChange = (field, value) => {
        setContact((prev) => ({ ...prev, [field]: value }));
    };

    const copyContactToPassenger = (index) => {
        handlePassengerChange(index, 'full_name', contact.name);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 1500);
    };

    const validate = () => {
        const errs = {};
        if (!contact.name?.trim()) errs.contact_name = 'Nama kontak wajib diisi.';
        if (!contact.email?.trim()) errs.contact_email = 'Email kontak wajib diisi.';
        if (!contact.phone?.trim()) errs.contact_phone = 'Nomor telepon kontak wajib diisi.';

        passengers.forEach((p, idx) => {
            if (!p.full_name?.trim()) {
                errs[`pass_${idx}_name`] = `Nama lengkap penumpang ${idx + 1} wajib diisi.`;
            }
        });

        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = (e) => {
        if (e) e.preventDefault();
        if (validate()) {
            navigate('/pesan/kursi');
        }
    };

    const totalAmount = (selectedFlight.price || 0) * passengers.length;

    return (
        <div className="min-h-screen bg-sky-25 pb-32">
            {/* Runway Stepper */}
            <RunwayStepper currentStep={1} />

            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Form: Contact & Passengers */}
                    <div className="lg:col-span-8 space-y-5">
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Contact Details Card */}
                            <div className="bg-cloud-0 rounded-xl p-5 sm:p-6 border border-cloud-200 shadow-sm">
                                <div className="flex items-center gap-3 pb-3 border-b border-cloud-100">
                                    <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center">
                                        <Mail className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-bold text-sky-950 font-display">Data Kontak Pemesan</h3>
                                        <p className="text-xs text-cloud-600">
                                            E-ticket dan notifikasi penerbangan akan dikirimkan ke kontak ini.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-cloud-700 mb-1">
                                            Nama Lengkap Kontak <span className="text-stop">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="input-contact-name"
                                            value={contact.name}
                                            onChange={(e) => handleContactChange('name', e.target.value)}
                                            required
                                            className="w-full h-10 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sm text-sky-950 focus-ring"
                                        />
                                        {errors.contact_name && (
                                            <p className="text-xs text-stop mt-1">{errors.contact_name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-cloud-700 mb-1">
                                            Email Kontak <span className="text-stop">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            id="input-contact-email"
                                            value={contact.email}
                                            onChange={(e) => handleContactChange('email', e.target.value)}
                                            required
                                            className="w-full h-10 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sm text-sky-950 focus-ring"
                                        />
                                        {errors.contact_email && (
                                            <p className="text-xs text-stop mt-1">{errors.contact_email}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-cloud-700 mb-1">
                                            Nomor Telepon <span className="text-stop">*</span>
                                        </label>
                                        <input
                                            type="tel"
                                            id="input-contact-phone"
                                            value={contact.phone}
                                            onChange={(e) => handleContactChange('phone', e.target.value)}
                                            required
                                            className="w-full h-10 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sm text-sky-950 focus-ring"
                                        />
                                        {errors.contact_phone && (
                                            <p className="text-xs text-stop mt-1">{errors.contact_phone}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Passenger Cards */}
                            {passengers.map((p, idx) => (
                                <div key={idx} className="bg-cloud-0 rounded-xl p-5 sm:p-6 border border-cloud-200 shadow-sm space-y-4">
                                    <div className="flex items-center justify-between pb-3 border-b border-cloud-100">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-7 h-7 rounded-lg bg-sky-600 text-white flex items-center justify-center font-bold text-xs">
                                                {idx + 1}
                                            </div>
                                            <div>
                                                <h3 className="text-sm sm:text-base font-bold text-sky-950 font-display">
                                                    Penumpang {idx + 1}
                                                </h3>
                                                <span className="text-[11px] text-cloud-600">Sesuai KTP / Paspor</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {idx === 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => copyContactToPassenger(0)}
                                                    className="text-xs font-medium text-sky-600 hover:text-sky-700 bg-sky-50 px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 cursor-pointer border border-sky-100"
                                                >
                                                    {copiedIndex === 0 ? <Check className="w-3 h-3 text-go" /> : <Copy className="w-3 h-3" />}
                                                    <span>{copiedIndex === 0 ? 'Tersalin' : 'Sama dengan Pemesan'}</span>
                                                </button>
                                            )}
                                            <span className="text-[11px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded">
                                                Dewasa
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 pt-1">
                                        {/* Title / Gelar */}
                                        <div className="sm:col-span-3">
                                            <label className="block text-xs font-semibold text-cloud-700 mb-1">
                                                Gelar
                                            </label>
                                            <select
                                                id={`select-title-${idx}`}
                                                value={p.title || 'Tn'}
                                                onChange={(e) => handlePassengerChange(idx, 'title', e.target.value)}
                                                className="w-full h-10 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sm text-sky-950 focus-ring cursor-pointer"
                                            >
                                                <option value="Tn">Tn. (Tuan)</option>
                                                <option value="Ny">Ny. (Nyonya)</option>
                                                <option value="Nn">Nn. (Nona)</option>
                                            </select>
                                        </div>

                                        {/* Full Name */}
                                        <div className="sm:col-span-9">
                                            <label className="block text-xs font-semibold text-cloud-700 mb-1">
                                                Nama Lengkap Sesuai Identitas <span className="text-stop">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                id={`input-fullname-${idx}`}
                                                placeholder="Contoh: Budi Santoso"
                                                value={p.full_name || ''}
                                                onChange={(e) => handlePassengerChange(idx, 'full_name', e.target.value)}
                                                required
                                                className="w-full h-10 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sm text-sky-950 focus-ring"
                                            />
                                            {errors[`pass_${idx}_name`] && (
                                                <p className="text-xs text-stop mt-1">{errors[`pass_${idx}_name`]}</p>
                                            )}

                                            {/* Mononym Checkbox */}
                                            <label className="flex items-center gap-2 mt-2 cursor-pointer text-xs text-cloud-600">
                                                <input
                                                    type="checkbox"
                                                    checked={!!p.is_mononym}
                                                    onChange={(e) => handlePassengerChange(idx, 'is_mononym', e.target.checked)}
                                                    className="w-4 h-4 rounded text-sky-600 border-cloud-300 focus:ring-sky-500"
                                                />
                                                <span>Penumpang hanya memiliki satu nama (Mononim)</span>
                                            </label>
                                        </div>

                                        {/* Optional NIK / Passport */}
                                        <div className="sm:col-span-12">
                                            <label className="block text-xs font-semibold text-cloud-700 mb-1">
                                                Nomor KTP / Paspor <span className="text-cloud-600 font-normal">(Opsional)</span>
                                            </label>
                                            <input
                                                type="text"
                                                id={`input-idnumber-${idx}`}
                                                placeholder="16 digit NIK (Bisa diisi nanti saat Online Check-in)"
                                                value={p.id_number || ''}
                                                onChange={(e) => handlePassengerChange(idx, 'id_number', e.target.value)}
                                                className="w-full h-10 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sm text-sky-950 font-mono focus-ring"
                                            />
                                            <p className="text-[11px] text-cloud-600 mt-1">
                                                💡 NIK dapat dilengkapi nanti saat melakukan Online Check-in (H-2 sebelum jadwal terbang).
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <div className="pt-2 flex justify-end">
                                <button
                                    type="submit"
                                    id="btn-next-to-seats"
                                    className="px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                                >
                                    <span>Lanjut ke Pemilihan Kursi</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Right Summary Sidebar */}
                    <div className="lg:col-span-4">
                        <div className="bg-cloud-0 rounded-xl p-5 border border-cloud-200 shadow-sm sticky top-24 space-y-4">
                            <h3 className="text-sm font-bold text-sky-950 font-display pb-2.5 border-b border-cloud-100">
                                Ringkasan Penerbangan
                            </h3>

                            <div className="space-y-3 text-xs">
                                <div className="flex items-center gap-2">
                                    <AirlineLogo airline={selectedFlight.airline} size="xs" />
                                    <span className="font-semibold text-sky-950">
                                        {selectedFlight.airline?.name} ({selectedFlight.flight_number})
                                    </span>
                                </div>

                                <div className="bg-sky-25 p-3 rounded-lg border border-cloud-200">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-mono text-lg font-bold text-sky-950">
                                                {selectedFlight.local_departure_time}
                                            </p>
                                            <p className="text-cloud-600 font-medium">
                                                {selectedFlight.origin?.iata_code}
                                            </p>
                                        </div>
                                        <Plane className="w-4 h-4 text-sky-600 rotate-90" />
                                        <div className="text-right">
                                            <p className="font-mono text-lg font-bold text-sky-950">
                                                {selectedFlight.local_arrival_time}
                                            </p>
                                            <p className="text-cloud-600 font-medium">
                                                {selectedFlight.destination?.iata_code}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-between text-cloud-600 pt-1">
                                    <span>Jumlah Penumpang</span>
                                    <span className="font-semibold text-sky-950">{passengers.length} Orang</span>
                                </div>
                                <div className="flex justify-between text-cloud-600">
                                    <span>Tarif Bersih Satuan</span>
                                    <span className="font-mono font-semibold text-sky-950">
                                        {formatRupiah(selectedFlight.price)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* PriceBar Sticky Component */}
            <PriceBar
                totalAmount={totalAmount}
                passengerCount={passengers.length}
                ctaLabel="Pilih Kursi"
                onCtaClick={handleSubmit}
            />
        </div>
    );
}
