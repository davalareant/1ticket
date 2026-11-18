import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import AdminLayout from '../../components/admin/AdminLayout';
import { MapPin, Plane, Tag, Plus, Trash2, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';

export default function AdminMasterDataPage() {
    const [activeTab, setActiveTab] = useState('airports'); // airports | airlines | vouchers
    const [airports, setAirports] = useState([]);
    const [airlines, setAirlines] = useState([]);
    const [vouchers, setVouchers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [modalOpen, setModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Form inputs
    const [airportForm, setAirportForm] = useState({ iata_code: '', name: '', city: '', timezone: 'Asia/Jakarta', latitude: 0, longitude: 0 });
    const [airlineForm, setAirlineForm] = useState({ code: '', name: '', brand_color: '#1A66AE' });
    const [voucherForm, setVoucherForm] = useState({ code: '', name: '', discount_type: 'percent', discount_value: 20, min_subtotal: 500000, max_discount: 150000, is_active: true });

    const loadData = async () => {
        setLoading(true);
        try {
            const [ap, al, vc] = await Promise.all([
                api.adminGetAirports().catch(() => api.getAirports()),
                api.adminGetAirlines().catch(() => []),
                api.adminGetVouchers().catch(() => []),
            ]);
            setAirports(ap?.data || ap || []);
            setAirlines(al?.data || al || []);
            setVouchers(vc?.data || vc || []);
        } catch (err) {
            setError(err.message || 'Gagal memuat master data.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleCreateAirport = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.adminCreateAirport(airportForm);
            setSuccessMsg('Bandara baru berhasil ditambahkan.');
            setModalOpen(false);
            loadData();
            setTimeout(() => setSuccessMsg(''), 3000);
        } catch (err) {
            alert(err.message || 'Gagal menambahkan bandara.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCreateAirline = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.adminCreateAirline(airlineForm);
            setSuccessMsg('Maskapai baru berhasil ditambahkan.');
            setModalOpen(false);
            loadData();
            setTimeout(() => setSuccessMsg(''), 3000);
        } catch (err) {
            alert(err.message || 'Gagal menambahkan maskapai.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCreateVoucher = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.adminCreateVoucher(voucherForm);
            setSuccessMsg('Voucher promo baru berhasil ditambahkan.');
            setModalOpen(false);
            loadData();
            setTimeout(() => setSuccessMsg(''), 3000);
        } catch (err) {
            alert(err.message || 'Gagal menambahkan voucher.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold font-display text-sky-950">
                            Pengelolaan Master Data & Voucher
                        </h2>
                        <p className="text-xs text-cloud-600">
                            Konfigurasi daftar bandara, maskapai penerbangan, dan kode kupon promosi.
                        </p>
                    </div>

                    <button
                        onClick={() => setModalOpen(true)}
                        className="py-2.5 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Tambah {activeTab === 'airports' ? 'Bandara' : activeTab === 'airlines' ? 'Maskapai' : 'Voucher'}</span>
                    </button>
                </div>

                {successMsg && (
                    <div className="p-3 bg-go-bg border border-go/30 text-go text-xs font-semibold rounded-lg flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{successMsg}</span>
                    </div>
                )}

                {/* Tabs */}
                <div className="flex items-center gap-2 border-b border-cloud-200">
                    <button
                        onClick={() => setActiveTab('airports')}
                        className={`py-2.5 px-4 font-semibold text-xs border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
                            activeTab === 'airports'
                                ? 'border-sky-600 text-sky-600'
                                : 'border-transparent text-cloud-600 hover:text-sky-950'
                        }`}
                    >
                        <MapPin className="w-4 h-4" />
                        <span>Bandara ({airports.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('airlines')}
                        className={`py-2.5 px-4 font-semibold text-xs border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
                            activeTab === 'airlines'
                                ? 'border-sky-600 text-sky-600'
                                : 'border-transparent text-cloud-600 hover:text-sky-950'
                        }`}
                    >
                        <Plane className="w-4 h-4" />
                        <span>Maskapai ({airlines.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('vouchers')}
                        className={`py-2.5 px-4 font-semibold text-xs border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
                            activeTab === 'vouchers'
                                ? 'border-sky-600 text-sky-600'
                                : 'border-transparent text-cloud-600 hover:text-sky-950'
                        }`}
                    >
                        <Tag className="w-4 h-4" />
                        <span>Voucher Promo ({vouchers.length})</span>
                    </button>
                </div>

                {/* Content Tables */}
                <div className="bg-cloud-0 rounded-xl border border-cloud-200 overflow-hidden shadow-xs">
                    {activeTab === 'airports' && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                    <tr className="bg-cloud-50 border-b border-cloud-200 text-cloud-700 font-semibold uppercase font-mono">
                                        <th className="py-3 px-4">IATA</th>
                                        <th className="py-3 px-4">Nama Bandara</th>
                                        <th className="py-3 px-4">Kota</th>
                                        <th className="py-3 px-4">Zona Waktu</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-cloud-100">
                                    {airports.map((ap) => (
                                        <tr key={ap.id} className="hover:bg-sky-25">
                                            <td className="py-3 px-4 font-mono font-bold text-sky-950">{ap.iata_code}</td>
                                            <td className="py-3 px-4 font-medium text-cloud-800">{ap.name}</td>
                                            <td className="py-3 px-4 text-cloud-700">{ap.city}</td>
                                            <td className="py-3 px-4 font-mono text-cloud-600">{ap.timezone}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'airlines' && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                    <tr className="bg-cloud-50 border-b border-cloud-200 text-cloud-700 font-semibold uppercase font-mono">
                                        <th className="py-3 px-4">Kode</th>
                                        <th className="py-3 px-4">Nama Maskapai</th>
                                        <th className="py-3 px-4">Warna Brand</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-cloud-100">
                                    {airlines.map((al) => (
                                        <tr key={al.id} className="hover:bg-sky-25">
                                            <td className="py-3 px-4 font-mono font-bold text-sky-950">{al.code}</td>
                                            <td className="py-3 px-4 font-semibold text-cloud-800">{al.name}</td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: al.brand_color || '#1A66AE' }} />
                                                    <span className="font-mono text-[11px] text-cloud-600">{al.brand_color || '#1A66AE'}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'vouchers' && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                    <tr className="bg-cloud-50 border-b border-cloud-200 text-cloud-700 font-semibold uppercase font-mono">
                                        <th className="py-3 px-4">Kode Kupon</th>
                                        <th className="py-3 px-4">Nama Promo</th>
                                        <th className="py-3 px-4">Tipe Diskon</th>
                                        <th className="py-3 px-4">Nilai</th>
                                        <th className="py-3 px-4 text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-cloud-100">
                                    {vouchers.map((vc) => (
                                        <tr key={vc.id} className="hover:bg-sky-25">
                                            <td className="py-3 px-4 font-mono font-bold text-sky-950">{vc.code}</td>
                                            <td className="py-3 px-4 font-semibold text-cloud-800">{vc.name}</td>
                                            <td className="py-3 px-4 uppercase text-[10px] font-mono text-cloud-600">{vc.discount_type}</td>
                                            <td className="py-3 px-4 font-mono font-semibold text-sky-950">
                                                {vc.discount_type === 'percent' ? `${vc.discount_value}%` : formatRupiah(vc.discount_value)}
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${vc.is_active ? 'bg-go-bg text-go' : 'bg-cloud-200 text-cloud-600'}`}>
                                                    {vc.is_active ? 'Aktif' : 'Non-aktif'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Modal Tambah Data */}
                {modalOpen && (
                    <div className="fixed inset-0 z-50 bg-sky-950/50 backdrop-blur-xs flex items-center justify-center p-4">
                        <div className="bg-cloud-0 rounded-2xl max-w-md w-full p-6 border border-cloud-200 shadow-xl">
                            <div className="flex items-center justify-between pb-3 border-b border-cloud-100 mb-4">
                                <h3 className="font-bold text-base text-sky-950 font-display">
                                    Tambah {activeTab === 'airports' ? 'Bandara Baru' : activeTab === 'airlines' ? 'Maskapai Baru' : 'Voucher Baru'}
                                </h3>
                                <button
                                    onClick={() => setModalOpen(false)}
                                    className="text-cloud-400 hover:text-sky-950 p-1"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {activeTab === 'airports' && (
                                <form onSubmit={handleCreateAirport} className="space-y-3 text-xs">
                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Kode IATA (3 Karakter)</label>
                                        <input
                                            type="text"
                                            maxLength={3}
                                            value={airportForm.iata_code}
                                            onChange={(e) => setAirportForm({ ...airportForm, iata_code: e.target.value.toUpperCase() })}
                                            required
                                            placeholder="Contoh: SRG"
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950 font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Nama Bandara</label>
                                        <input
                                            type="text"
                                            value={airportForm.name}
                                            onChange={(e) => setAirportForm({ ...airportForm, name: e.target.value })}
                                            required
                                            placeholder="Bandara Internasional Ahmad Yani"
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Kota</label>
                                        <input
                                            type="text"
                                            value={airportForm.city}
                                            onChange={(e) => setAirportForm({ ...airportForm, city: e.target.value })}
                                            required
                                            placeholder="Semarang"
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950"
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2 pt-3 border-t border-cloud-100">
                                        <button type="button" onClick={() => setModalOpen(false)} className="py-2 px-4 rounded-lg border border-cloud-200 text-cloud-700 font-semibold">Batal</button>
                                        <button type="submit" disabled={submitting} className="py-2 px-5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold">Simpan</button>
                                    </div>
                                </form>
                            )}

                            {activeTab === 'airlines' && (
                                <form onSubmit={handleCreateAirline} className="space-y-3 text-xs">
                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Kode Maskapai (2-3 Karakter)</label>
                                        <input
                                            type="text"
                                            maxLength={3}
                                            value={airlineForm.code}
                                            onChange={(e) => setAirlineForm({ ...airlineForm, code: e.target.value.toUpperCase() })}
                                            required
                                            placeholder="Contoh: IU"
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950 font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Nama Maskapai</label>
                                        <input
                                            type="text"
                                            value={airlineForm.name}
                                            onChange={(e) => setAirlineForm({ ...airlineForm, name: e.target.value })}
                                            required
                                            placeholder="Super Air Jet"
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950"
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2 pt-3 border-t border-cloud-100">
                                        <button type="button" onClick={() => setModalOpen(false)} className="py-2 px-4 rounded-lg border border-cloud-200 text-cloud-700 font-semibold">Batal</button>
                                        <button type="submit" disabled={submitting} className="py-2 px-5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold">Simpan</button>
                                    </div>
                                </form>
                            )}

                            {activeTab === 'vouchers' && (
                                <form onSubmit={handleCreateVoucher} className="space-y-3 text-xs">
                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Kode Kupon</label>
                                        <input
                                            type="text"
                                            value={voucherForm.code}
                                            onChange={(e) => setVoucherForm({ ...voucherForm, code: e.target.value.toUpperCase() })}
                                            required
                                            placeholder="Contoh: AKHIRTAHUN"
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950 font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-cloud-700 mb-1">Nama Promo</label>
                                        <input
                                            type="text"
                                            value={voucherForm.name}
                                            onChange={(e) => setVoucherForm({ ...voucherForm, name: e.target.value })}
                                            required
                                            placeholder="Promo Libur Akhir Tahun"
                                            className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block font-semibold text-cloud-700 mb-1">Tipe</label>
                                            <select
                                                value={voucherForm.discount_type}
                                                onChange={(e) => setVoucherForm({ ...voucherForm, discount_type: e.target.value })}
                                                className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950"
                                            >
                                                <option value="percent">Persentase (%)</option>
                                                <option value="fixed">Nominal Tetap (Rp)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block font-semibold text-cloud-700 mb-1">Nilai Diskon</label>
                                            <input
                                                type="number"
                                                value={voucherForm.discount_value}
                                                onChange={(e) => setVoucherForm({ ...voucherForm, discount_value: parseInt(e.target.value, 10) })}
                                                required
                                                className="w-full h-9 px-3 bg-cloud-0 border border-cloud-300 rounded-lg text-sky-950 font-mono"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-2 pt-3 border-t border-cloud-100">
                                        <button type="button" onClick={() => setModalOpen(false)} className="py-2 px-4 rounded-lg border border-cloud-200 text-cloud-700 font-semibold">Batal</button>
                                        <button type="submit" disabled={submitting} className="py-2 px-5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold">Simpan</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

