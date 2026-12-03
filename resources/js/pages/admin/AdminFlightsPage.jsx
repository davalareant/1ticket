import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../api/client';
import AdminLayout from '../../components/admin/AdminLayout';
import { Plane, Plus, Trash2, Edit2, Search, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';

export default function AdminFlightsPage() {
    const [flights, setFlights] = useState([]);
    const [airports, setAirports] = useState([]);
    const [airlines, setAirlines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [modalOpen, setModalOpen] = useState(false);
    const [editingFlight, setEditingFlight] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState([]);
    const formErrorRef = useRef(null);

    useEffect(() => {
        if (formErrors.length > 0) {
            formErrorRef.current?.focus();
            formErrorRef.current?.scrollIntoView({ block: 'nearest' });
        }
    }, [formErrors]);

    useEffect(() => {
        if (!modalOpen) return;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape' && !submitting) setModalOpen(false);
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [modalOpen, submitting]);

    // Form state
    const [formData, setFormData] = useState({
        airline_id: '',
        flight_number: '',
        origin_airport_id: '',
        destination_airport_id: '',
        departure_at: '',
        arrival_at: '',
        aircraft_type: 'Boeing 737-800',
        is_wide_body: false,
        status: 'scheduled',
        fares: [
            { cabin_class: 'economy', price: 950000, seats_total: 150 },
            { cabin_class: 'business', price: 2100000, seats_total: 12 },
        ],
    });

    const loadData = async () => {
        setLoading(true);
        try {
            const [fRes, apRes, alRes] = await Promise.all([
                api.adminGetFlights(),
                api.getAirports(),
                api.adminGetAirlines().catch(() => []),
            ]);
            setFlights(fRes?.data || fRes || []);
            setAirports(apRes || []);
            setAirlines(alRes?.data || alRes || []);
        } catch (err) {
            setError(err.message || 'Gagal memuat jadwal penerbangan.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const openAddModal = () => {
        setEditingFlight(null);
        setFormErrors([]);
        setFormData({
            airline_id: airlines[0]?.id || '',
            flight_number: '1T-808',
            origin_airport_id: airports[0]?.id || '',
            destination_airport_id: airports[1]?.id || '',
            departure_at: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
            arrival_at: new Date(Date.now() + 93600000).toISOString().slice(0, 16),
            aircraft_type: 'Boeing 737-800',
            is_wide_body: false,
            status: 'scheduled',
            fares: [
                { cabin_class: 'economy', price: 950000, seats_total: 150 },
                { cabin_class: 'business', price: 2100000, seats_total: 12 },
            ],
        });
        setModalOpen(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setFormErrors([]);
        try {
            if (editingFlight) {
                await api.adminUpdateFlight(editingFlight.id, formData);
                setSuccessMsg('Penerbangan berhasil diperbarui.');
            } else {
                await api.adminCreateFlight(formData);
                setSuccessMsg('Penerbangan baru berhasil ditambahkan.');
            }
            setModalOpen(false);
            loadData();
            setTimeout(() => setSuccessMsg(''), 3000);
        } catch (err) {
            const messages = Object.values(err.errors || {}).flat().filter(Boolean);
            setFormErrors(messages.length > 0
                ? [...new Set(messages)]
                : [err.message || 'Gagal menyimpan penerbangan.']);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id, flightNumber) => {
        if (!window.confirm(`Hapus jadwal penerbangan ${flightNumber}?`)) return;
        try {
            await api.adminDeleteFlight(id);
            setSuccessMsg(`Penerbangan ${flightNumber} berhasil dihapus.`);
            loadData();
            setTimeout(() => setSuccessMsg(''), 3000);
        } catch (err) {
            alert(err.message || 'Gagal menghapus penerbangan.');
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold font-display text-sky-950">
                            Manajemen Jadwal Penerbangan
                        </h2>
                        <p className="text-xs text-cloud-600">
                            Kelola jadwal, tipe armada, alokasi kursi, dan tarif kelas maskapai.
                        </p>
                    </div>

                    <button
                        onClick={openAddModal}
                        className="py-2.5 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Tambah Penerbangan</span>
                    </button>
                </div>

                {successMsg && (
                    <div className="p-3 bg-go-bg border border-go/30 text-go text-xs font-semibold rounded-lg flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{successMsg}</span>
                    </div>
                )}

                {error && (
                    <div className="p-3 bg-stop-bg border border-stop/30 text-stop text-xs font-semibold rounded-lg flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Flights Table */}
                <div className="bg-cloud-0 rounded-xl border border-cloud-200 overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="bg-cloud-50 border-b border-cloud-200 text-cloud-700 font-semibold uppercase font-mono tracking-wider">
                                    <th className="py-3 px-4">No. Penerbangan</th>
                                    <th className="py-3 px-4">Maskapai</th>
                                    <th className="py-3 px-4">Rute (Asal → Tujuan)</th>
                                    <th className="py-3 px-4">Jadwal Berangkat</th>
                                    <th className="py-3 px-4">Armada</th>
                                    <th className="py-3 px-4">Tarif Mulai</th>
                                    <th className="py-3 px-4 text-center">Status</th>
                                    <th className="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-cloud-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan="8" className="py-8 text-center text-cloud-600">
                                            Memuat data penerbangan...
                                        </td>
                                    </tr>
                                ) : flights.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="py-8 text-center text-cloud-600">
                                            Belum ada data penerbangan.
                                        </td>
                                    </tr>
                                ) : (
                                    flights.map((f) => {
                                        const ecoFare = f.fares?.find((fare) => fare.cabin_class === 'economy');
                                        return (
                                            <tr key={f.id} className="hover:bg-sky-25 transition-colors">
                                                <td className="py-3 px-4 font-mono font-bold text-sky-950">
                                                    {f.flight_number}
                                                </td>
                                                <td className="py-3 px-4 font-medium text-cloud-800">
                                                    {f.airline?.name || '-'}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className="font-mono font-bold text-sky-950">
                                                        {f.origin_airport?.iata_code || f.origin?.iata_code}
                                                    </span>
                                                    <span className="text-cloud-400 mx-1">→</span>
                                                    <span className="font-mono font-bold text-sky-950">
                                                        {f.destination_airport?.iata_code || f.destination?.iata_code}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-cloud-700 font-mono">
                                                    {new Date(f.departure_at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
                                                </td>
                                                <td className="py-3 px-4 text-cloud-700">
                                                    <span className="bg-sky-50 text-sky-700 px-2 py-0.5 rounded text-[11px] font-medium border border-sky-100">
                                                        {f.aircraft_type || 'B737-800'}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 font-mono font-semibold text-sky-950">
                                                    {formatRupiah(ecoFare?.price || f.price || 0)}
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    <span className="bg-go-bg text-go font-medium px-2 py-0.5 rounded-full text-[10px] capitalize">
                                                        {f.status || 'scheduled'}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(f.id, f.flight_number)}
                                                        className="p-1 text-cloud-400 hover:text-stop rounded transition-colors cursor-pointer"
                                                        title="Hapus Penerbangan"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Modal Form Tambah / Edit */}
                {modalOpen && (
                    <div className="fixed inset-0 z-50 bg-sky-950/50 backdrop-blur-xs flex items-center justify-center p-4">
                        <div role="dialog" aria-modal="true" aria-labelledby="flight-form-title" className="bg-cloud-0 rounded-2xl max-w-lg w-full p-6 border border-cloud-200 shadow-xl max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between pb-3 border-b border-cloud-100 mb-4">
                                <h3 id="flight-form-title" className="font-bold text-base text-sky-950 font-display">
                                    Tambah Jadwal Penerbangan Baru
                                </h3>
                                <button
                                    type="button"
                                    aria-label="Tutup formulir penerbangan"
                                    onClick={() => setModalOpen(false)}
                                    className="text-cloud-400 hover:text-sky-950 p-1"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
                                {formErrors.length > 0 && (
                                    <div ref={formErrorRef} tabIndex={-1} role="alert" className="p-3 bg-stop-bg border border-stop/30 text-stop rounded-lg focus-visible:outline-2 focus-visible:outline-stop">
                                        <p className="font-semibold">Jadwal belum tersimpan.</p>
                                        <ul className="mt-1 list-disc pl-4 space-y-1">
                                            {formErrors.map((message) => <li key={message}>{message}</li>)}
                                        </ul>
                                    </div>
                                )}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Maskapai</label>
                                        <select
                                            value={formData.airline_id}
                                            onChange={(e) => setFormData({ ...formData, airline_id: e.target.value })}
                                            required
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950"
                                        >
                                            <option value="">Pilih Maskapai</option>
                                            {airlines.map((a) => (
                                                <option key={a.id} value={a.id}>{a.name} ({a.code})</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Nomor Penerbangan</label>
                                        <input
                                            type="text"
                                            value={formData.flight_number}
                                            onChange={(e) => setFormData({ ...formData, flight_number: e.target.value.toUpperCase() })}
                                            required
                                            placeholder="Contoh: GA-402"
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950 font-mono"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Bandara Asal</label>
                                        <select
                                            value={formData.origin_airport_id}
                                            onChange={(e) => setFormData({ ...formData, origin_airport_id: e.target.value })}
                                            required
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950"
                                        >
                                            <option value="">Pilih Asal</option>
                                            {airports.map((ap) => (
                                                <option key={ap.id} value={ap.id}>{ap.city} ({ap.iata_code})</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Bandara Tujuan</label>
                                        <select
                                            value={formData.destination_airport_id}
                                            onChange={(e) => setFormData({ ...formData, destination_airport_id: e.target.value })}
                                            required
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950"
                                        >
                                            <option value="">Pilih Tujuan</option>
                                            {airports.map((ap) => (
                                                <option key={ap.id} value={ap.id}>{ap.city} ({ap.iata_code})</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Waktu Keberangkatan (UTC/Lokal)</label>
                                        <input
                                            type="datetime-local"
                                            value={formData.departure_at}
                                            onChange={(e) => setFormData({ ...formData, departure_at: e.target.value })}
                                            required
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950"
                                        />
                                    </div>

                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Waktu Kedatangan (UTC/Lokal)</label>
                                        <input
                                            type="datetime-local"
                                            value={formData.arrival_at}
                                            onChange={(e) => setFormData({ ...formData, arrival_at: e.target.value })}
                                            required
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Tipe Pesawat (Armada)</label>
                                        <select
                                            value={formData.aircraft_type}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                aircraft_type: e.target.value,
                                                is_wide_body: e.target.value === 'Airbus A330' || e.target.value === 'Boeing 777',
                                            })}
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950"
                                        >
                                            <option value="Boeing 737-800">Boeing 737-800 (Narrow 3-3)</option>
                                            <option value="Airbus A320">Airbus A320 (Narrow 3-3)</option>
                                            <option value="Airbus A330">Airbus A330 (Wide-Body)</option>
                                            <option value="ATR 72-600">ATR 72-600 (Propeller 2-2)</option>
                                        </select>
                                    </div>

                                    <div className="flex items-center pt-5">
                                        <label className="flex items-center gap-2 cursor-pointer font-medium text-cloud-700">
                                            <input
                                                type="checkbox"
                                                checked={formData.is_wide_body}
                                                onChange={(e) => setFormData({ ...formData, is_wide_body: e.target.checked })}
                                                className="w-4 h-4 rounded text-sky-600 border-cloud-300"
                                            />
                                            <span>Pesawat Berbadan Lebar (Wide-Body)</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="border-t border-cloud-200 pt-3">
                                    <span className="font-semibold text-sky-950 block mb-2">Pengaturan Tarif & Kuota Kursi</span>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-3 bg-cloud-50 rounded-lg space-y-2 border border-cloud-200">
                                            <span className="font-bold text-sky-700 block">Kelas Ekonomi</span>
                                            <div>
                                                <label className="text-[11px] text-cloud-600 block">Tarif Satuan (Rp)</label>
                                                <input
                                                    type="number"
                                                    value={formData.fares[0].price}
                                                    onChange={(e) => {
                                                        const nextFares = [...formData.fares];
                                                        nextFares[0].price = parseInt(e.target.value, 10);
                                                        setFormData({ ...formData, fares: nextFares });
                                                    }}
                                                    className="w-full h-8 px-2 bg-cloud-0 border border-cloud-300 rounded text-sky-950 font-mono"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[11px] text-cloud-600 block">Kapasitas Kursi</label>
                                                <input
                                                    type="number"
                                                    value={formData.fares[0].seats_total}
                                                    onChange={(e) => {
                                                        const nextFares = [...formData.fares];
                                                        nextFares[0].seats_total = parseInt(e.target.value, 10);
                                                        setFormData({ ...formData, fares: nextFares });
                                                    }}
                                                    className="w-full h-8 px-2 bg-cloud-0 border border-cloud-300 rounded text-sky-950 font-mono"
                                                />
                                            </div>
                                        </div>

                                        <div className="p-3 bg-cloud-50 rounded-lg space-y-2 border border-cloud-200">
                                            <span className="font-bold text-beacon-ink block">Kelas Bisnis</span>
                                            <div>
                                                <label className="text-[11px] text-cloud-600 block">Tarif Satuan (Rp)</label>
                                                <input
                                                    type="number"
                                                    value={formData.fares[1].price}
                                                    onChange={(e) => {
                                                        const nextFares = [...formData.fares];
                                                        nextFares[1].price = parseInt(e.target.value, 10);
                                                        setFormData({ ...formData, fares: nextFares });
                                                    }}
                                                    className="w-full h-8 px-2 bg-cloud-0 border border-cloud-300 rounded text-sky-950 font-mono"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[11px] text-cloud-600 block">Kapasitas Kursi</label>
                                                <input
                                                    type="number"
                                                    value={formData.fares[1].seats_total}
                                                    onChange={(e) => {
                                                        const nextFares = [...formData.fares];
                                                        nextFares[1].seats_total = parseInt(e.target.value, 10);
                                                        setFormData({ ...formData, fares: nextFares });
                                                    }}
                                                    className="w-full h-8 px-2 bg-cloud-0 border border-cloud-300 rounded text-sky-950 font-mono"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-2 pt-3 border-t border-cloud-100">
                                    <button
                                        type="button"
                                        onClick={() => setModalOpen(false)}
                                        className="py-2 px-4 rounded-lg border border-cloud-200 text-cloud-700 hover:bg-cloud-100 font-semibold"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="py-2 px-5 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg shadow-sm"
                                    >
                                        {submitting ? 'Menyimpan...' : 'Simpan Jadwal'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
