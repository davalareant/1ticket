import React from 'react';
import { Luggage, Utensils, Shield, Check } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

const BAGGAGE_OPTIONS = [
    { kg: 0, label: 'Hanya Bagasi Kabin (7kg Gratis)', price: 0 },
    { kg: 10, label: '+10 kg Bagasi Terdaftar', price: 120000 },
    { kg: 20, label: '+20 kg Bagasi Terdaftar (Populer)', price: 230000 },
    { kg: 30, label: '+30 kg Bagasi Terdaftar (Maksimal)', price: 340000 },
];

const MEAL_OPTIONS = [
    { id: 'padang', name: 'Nasi Padang Rendang Daging', desc: 'Rendang daging sapi khas Minang dengan sambal ijo', price: 55000 },
    { id: 'miegoreng', name: 'Mie Goreng Spesial Nusantara', desc: 'Mie goreng telur mata sapi, sate ayam, dan acar segar', price: 45000 },
    { id: 'snack', name: 'Roti Panggang & Kopi Toraja', desc: 'Roti bakar keju leleh ditemani seduhan kopi Toraja hangat', price: 35000 },
];

export default function FlightAddonsSection({ addons = {}, setAddons, onChange, passengerCount = 1 }) {
    const updateAddons = setAddons || onChange || (() => {});

    const safeAddons = {
        baggage_kg: addons?.baggage_kg || 0,
        meals: addons?.meals || [],
        insurance: !!addons?.insurance,
    };

    const handleBaggageSelect = (kg) => {
        updateAddons((prev) => ({ ...(prev || safeAddons), baggage_kg: kg }));
    };

    const handleMealToggle = (meal) => {
        updateAddons((prev) => {
            const currentMeals = prev?.meals || safeAddons.meals || [];
            const exists = currentMeals.some((m) => m.id === meal.id);
            const nextMeals = exists
                ? currentMeals.filter((m) => m.id !== meal.id)
                : [...currentMeals, meal];
            return { ...(prev || safeAddons), meals: nextMeals };
        });
    };

    const handleInsuranceToggle = () => {
        updateAddons((prev) => ({ ...(prev || safeAddons), insurance: !prev?.insurance }));
    };

    return (
        <div className="bg-cloud-0 rounded-2xl p-5 sm:p-6 border border-cloud-200 shadow-card space-y-6 font-sans">
            <div className="pb-3 border-b border-cloud-100">
                <h3 className="font-display text-base sm:text-lg font-bold text-sky-950">
                    Fasilitas Tambahan Penerbangan (Add-ons)
                </h3>
                <p className="text-xs text-cloud-600 mt-0.5">
                    Tambahkan kenyamanan perjalanan dengan ekstra bagasi, hidangan kabin, dan perlindungan asuransi.
                </p>
            </div>

            {/* 1. Baggage Add-on */}
            <div>
                <div className="flex items-center gap-2 mb-2.5">
                    <Luggage className="w-4 h-4 text-sky-600" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-sky-950">
                        Bagasi Tambahan
                    </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {BAGGAGE_OPTIONS.map((opt) => {
                        const isSelected = (addons.baggage_kg || 0) === opt.kg;
                        return (
                            <button
                                key={opt.kg}
                                type="button"
                                onClick={() => handleBaggageSelect(opt.kg)}
                                className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                                    isSelected
                                        ? 'bg-sky-600 text-white border-sky-600 shadow-2xs'
                                        : 'bg-cloud-50 hover:bg-sky-25 border-cloud-200 text-sky-950'
                                }`}
                            >
                                <div>
                                    <p className="text-xs font-bold leading-tight">{opt.label}</p>
                                    <span className={`text-[11px] font-mono mt-0.5 block ${isSelected ? 'text-sky-100' : 'text-cloud-600'}`}>
                                        {opt.price === 0 ? 'Gratis' : formatRupiah(opt.price)}
                                    </span>
                                </div>
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ml-2 ${
                                    isSelected ? 'border-white bg-white' : 'border-cloud-300'
                                }`}>
                                    {isSelected && <Check className="w-2.5 h-2.5 text-sky-600 stroke-[3]" />}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* 2. In-flight Meals Add-on */}
            <div className="pt-4 border-t border-cloud-100">
                <div className="flex items-center gap-2 mb-2.5">
                    <Utensils className="w-4 h-4 text-sky-600" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-sky-950">
                        Makanan & Minuman di Pesawat
                    </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {MEAL_OPTIONS.map((meal) => {
                        const isSelected = (addons.meals || []).some((m) => m.id === meal.id);
                        return (
                            <button
                                key={meal.id}
                                type="button"
                                role="checkbox"
                                aria-checked={isSelected}
                                onClick={() => handleMealToggle(meal)}
                                className={`p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1 ${
                                    isSelected
                                        ? 'bg-sky-50 border-sky-600 ring-1 ring-sky-600'
                                        : 'bg-cloud-50 hover:bg-sky-25 border-cloud-200'
                                }`}
                            >
                                <div>
                                    <p className="text-xs font-bold text-sky-950 leading-tight">{meal.name}</p>
                                    <p className="text-[10px] text-cloud-600 mt-1 leading-snug">{meal.desc}</p>
                                </div>
                                <div className="mt-3 pt-2 border-t border-cloud-200 flex items-center justify-between">
                                    <span className="font-mono text-xs font-bold text-sky-950">
                                        {formatRupiah(meal.price)}
                                    </span>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                        isSelected ? 'bg-sky-600 text-white' : 'bg-cloud-0 border border-cloud-300 text-sky-950'
                                    }`}>
                                        {isSelected ? 'Dipilih' : '+ Tambah'}
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* 3. Travel Insurance Add-on */}
            <div className="pt-4 border-t border-cloud-100">
                <button
                    type="button"
                    role="checkbox"
                    aria-checked={addons.insurance}
                    onClick={handleInsuranceToggle}
                    className={`w-full p-3.5 rounded-xl border transition-all flex items-start justify-between cursor-pointer text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1 ${
                        addons.insurance
                            ? 'bg-sky-50 border-sky-600 ring-1 ring-sky-600'
                            : 'bg-cloud-50 hover:bg-sky-25 border-cloud-200'
                    }`}
                >
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                            <Shield className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h4 className="text-xs font-bold text-sky-950">
                                    Asuransi Perjalanan Komprehensif 1Tiket Care
                                </h4>
                                <span className="text-[10px] bg-go-bg text-go font-bold px-2 py-0.5 rounded-md">
                                    Rekomendasi
                                </span>
                            </div>
                            <p className="text-[11px] text-cloud-600 mt-0.5 leading-relaxed">
                                Jaminan santunan keterlambatan dan perlindungan bagasi selama penerbangan.
                            </p>
                        </div>
                    </div>

                    <div className="text-right shrink-0 ml-4">
                        <span className="font-mono text-xs font-bold text-sky-950 block">
                            {formatRupiah(35000)} / orang
                        </span>
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md mt-1 inline-block ${
                            addons.insurance ? 'bg-sky-600 text-white' : 'bg-cloud-0 border border-cloud-300 text-sky-950'
                        }`}>
                            {addons.insurance ? 'Terpasang' : 'Aktifkan'}
                        </span>
                    </div>
                </button>
            </div>
        </div>
    );
}
