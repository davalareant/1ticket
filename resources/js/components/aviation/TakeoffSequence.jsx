import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plane, CheckCircle2 } from 'lucide-react';

export default function TakeoffSequence({ onComplete }) {
    useEffect(() => {
        // Auto-complete after 1.8 seconds
        const timer = setTimeout(() => {
            if (onComplete) onComplete();
        }, 1800);

        const handleKeyDown = (e) => {
            if (e.key === 'Escape' || e.key === 'Enter') {
                if (onComplete) onComplete();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onComplete]);

    return (
        <div className="fixed inset-0 z-50 bg-sky-950/85 backdrop-blur-sm flex flex-col items-center justify-center text-white px-4">
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="text-center max-w-sm"
            >
                <div className="w-16 h-16 bg-go rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-go/30">
                    <CheckCircle2 className="w-10 h-10 text-white" />
                </div>

                <h2 className="text-2xl font-bold font-display mb-1 text-white">
                    Pembayaran Berhasil!
                </h2>
                <p className="text-sm text-sky-200 mb-6">
                    Pesanan telah dikonfirmasi dan e-ticket siap diterbitkan.
                </p>

                {/* Runway Takeoff Visual */}
                <div className="w-full h-12 bg-sky-900 rounded-lg border border-sky-700 relative overflow-hidden flex items-center px-4 mb-6">
                    {/* Runway Line */}
                    <div className="w-full h-0.5 border-b border-dashed border-sky-400"></div>

                    {/* Plane Taking Off */}
                    <motion.div
                        className="absolute text-white"
                        initial={{ left: '5%', y: 0, rotate: 0 }}
                        animate={{ left: '90%', y: -25, rotate: -20 }}
                        transition={{ duration: 1.4, ease: [0.55, 0, 1, 0.45] }}
                    >
                        <Plane className="w-6 h-6 rotate-45 text-white" />
                    </motion.div>
                </div>

                {/* Instant Skip Button */}
                <button
                    onClick={onComplete}
                    className="text-xs text-sky-300 hover:text-white underline font-mono tracking-wider transition-colors"
                >
                    Tekan di sini untuk langsung membuka tiket [Esc]
                </button>
            </motion.div>
        </div>
    );
}

