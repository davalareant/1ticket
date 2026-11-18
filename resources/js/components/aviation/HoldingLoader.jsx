import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plane } from 'lucide-react';

export default function HoldingLoader({ message = 'Memproses pesanan...' }) {
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setElapsed((prev) => prev + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    let statusText = message;
    if (elapsed >= 6) {
        statusText = 'Hampir selesai, pesanan sedang dikunci di sistem reservasi...';
    } else if (elapsed >= 3) {
        statusText = 'Menghubungkan ke sistem reservasi maskapai...';
    } else {
        statusText = 'Sedang memverifikasi ketersediaan kursi & tarif...';
    }

    return (
        <div className="flex flex-col items-center justify-center p-8 text-center" role="status" aria-live="polite">
            {/* Racetrack SVG Oval with Flying Plane */}
            <div className="relative w-36 h-20 mb-4 flex items-center justify-center">
                <svg viewBox="0 0 148 64" className="w-full h-full">
                    {/* Holding pattern oval racetrack path */}
                    <path
                        d="M28 10 H120 A22 22 0 0 1 120 54 H28 A22 22 0 0 1 28 10 Z"
                        fill="none"
                        stroke="#BDD9F2"
                        strokeWidth="2.5"
                        strokeDasharray="4 4"
                    />
                </svg>

                {/* Animated Plane orbiting the holding pattern */}
                <motion.div
                    className="absolute text-sky-600"
                    animate={{
                        rotate: [0, 180, 360],
                    }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                >
                    <Plane className="w-6 h-6 transform -rotate-45" />
                </motion.div>
            </div>

            <p className="text-sm font-semibold text-sky-950 mb-1">
                {statusText}
            </p>
            <p className="text-xs text-cloud-600">
                Mohon jangan tutup atau muat ulang halaman ini.
            </p>
        </div>
    );
}

