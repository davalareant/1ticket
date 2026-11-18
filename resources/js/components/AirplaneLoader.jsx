import React from 'react';
import { motion } from 'framer-motion';
import { Plane } from 'lucide-react';

export default function AirplaneLoader({ message = 'Mencari penerbangan terbaik untuk Anda…' }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 font-sans">
            <div className="relative w-64 h-16 flex items-center justify-center">
                {/* Horizontal dotted flight line */}
                <div className="absolute top-1/2 left-0 w-full h-0.5 border-b border-dashed border-cloud-300 -translate-y-1/2" />

                {/* Plane gliding loading animation */}
                <motion.div
                    className="relative z-10 w-11 h-11 bg-sky-600 text-white rounded-xl flex items-center justify-center shadow-card"
                    animate={{
                        x: [-80, 80, -80],
                        y: [-3, 3, -3],
                    }}
                    transition={{
                        duration: 2.2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                >
                    <Plane className="w-5 h-5 text-white fill-white rotate-45" />
                </motion.div>
            </div>

            <p className="mt-4 text-sm font-bold text-sky-950 tracking-tight animate-pulse">
                {message}
            </p>
            <p className="text-xs text-cloud-600 mt-1">
                Menghubungkan jadwal dan ketersediaan kursi di seluruh Nusantara
            </p>
        </div>
    );
}
