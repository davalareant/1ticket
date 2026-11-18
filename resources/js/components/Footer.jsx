import React from 'react';

export default function Footer() {
    return (
        <footer className="bg-sky-950 text-white pt-14 pb-10 mt-auto border-t border-sky-900">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-sky-900">
                    <div className="space-y-3 md:col-span-2">
                        <div className="flex items-center gap-2">
                            <div className="flex items-center justify-center w-8 h-8 bg-sky-600 rounded-lg text-white font-mono font-bold text-base shadow-2xs">
                                1
                            </div>
                            <span className="font-display text-2xl font-black tracking-tight">
                                1<span className="text-beacon">Tiket</span>
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-sky-200/80 max-w-md leading-relaxed font-sans">
                            Platform pemesanan tiket pesawat online terpercaya untuk seluruh destinasi domestik Indonesia. Nikmati kemudahan mencari jadwal penerbangan terbaik, pilihan kursi favorit, dan kepastian harga transparan tanpa biaya tersembunyi.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-sky-100 mb-3 font-mono">
                            Rute Populer
                        </h4>
                        <ul className="space-y-1.5 text-xs text-sky-200/70 font-medium">
                            <li>Jakarta (CGK) → Bali (DPS)</li>
                            <li>Jakarta (CGK) → Medan (KNO)</li>
                            <li>Surabaya (SUB) → Makassar (UPG)</li>
                            <li>Jakarta (CGK) → Surabaya (SUB)</li>
                            <li>Bali (DPS) → Lombok (LOP)</li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-sky-100 mb-3 font-mono">
                            Kredensial Akses
                        </h4>
                        <div className="bg-sky-900/50 p-3.5 rounded-xl border border-sky-800 text-xs space-y-1.5 font-mono">
                            <p className="text-sky-200/70">Admin: <span className="text-white font-semibold">admin@1tiket.test</span></p>
                            <p className="text-sky-200/70">Customer: <span className="text-white font-semibold">demo@1tiket.test</span></p>
                            <p className="text-sky-200/70">Password: <span className="text-white font-semibold">password</span></p>
                            <p className="text-[11px] text-beacon font-sans pt-1">Gunakan Demo Panel di pojok kiri bawah untuk login instan.</p>
                        </div>
                    </div>
                </div>

                <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-sky-300/60 gap-4">
                    <p>© 2026 1Ticket.</p>
                    <div className="flex items-center gap-4 text-sky-300/60">
                        <span>Penerbangan Domestik Indonesia</span>
                        <span className="text-sky-400/40">/</span>
                        <span>Layanan 24/7</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
