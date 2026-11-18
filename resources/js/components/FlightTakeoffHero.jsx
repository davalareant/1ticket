import React from 'react';

export default function FlightTakeoffHero() {
    return (
        <section className="relative overflow-hidden pt-24 sm:pt-32 md:pt-36 pb-16 sm:pb-24 border-b border-cloud-200/60">
            {/* Background Clouds Layer (Subtle & Clean Vector - 3 Layers with Locomotive Parallax) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true" data-scroll data-scroll-speed="-0.35">
                {/* Cloud layer 1 - Slow Top */}
                <div className="absolute -top-10 -left-16 w-[125%] opacity-40 animate-cloud-slow">
                    <svg viewBox="0 0 1000 200" fill="none" className="w-full h-auto text-white fill-current">
                        <path d="M120 160 C140 100, 220 90, 260 130 C300 90, 390 100, 410 160 C440 140, 500 150, 520 180 L80 180 Z" />
                        <path d="M620 140 C650 90, 740 80, 780 120 C820 80, 910 90, 930 150 L580 150 Z" />
                    </svg>
                </div>
                {/* Cloud layer 2 - Medium Mid */}
                <div className="absolute top-24 -right-16 w-[115%] opacity-50 animate-cloud-medium">
                    <svg viewBox="0 0 1000 200" fill="none" className="w-full h-auto text-white fill-current">
                        <path d="M220 150 C240 110, 310 100, 340 130 C370 100, 450 110, 470 150 L180 150 Z" />
                        <path d="M720 160 C740 120, 810 110, 840 140 C870 110, 950 120, 970 160 L680 160 Z" />
                    </svg>
                </div>
            </div>

            {/* Hero Content */}
            <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-2 sm:pt-4 reveal-on-scroll">
                <h1 className="font-display font-black text-3xl sm:text-5xl md:text-6xl text-sky-950 tracking-tight leading-tight">
                    Boarding Pass di Bawah{' '}
                    <span className="text-sky-600 inline-block">Langit</span> Indonesia
                </h1>

                <p className="mt-4 text-sm sm:text-base md:text-lg text-cloud-700 max-w-2xl mx-auto leading-relaxed font-sans">
                    Cari jadwal antar kota, pilih kursi di denah pesawat, dan lihat total tarif resmi tanpa biaya tersembunyi.
                </p>
            </div>
        </section>
    );
}
