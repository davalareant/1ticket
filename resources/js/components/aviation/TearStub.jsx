import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Scissors } from 'lucide-react';

export default function TearStub({ onCheckIn, isCheckedIn = false, seatNumber = '14A' }) {
    const [torn, setTorn] = useState(isCheckedIn);

    const handleTear = () => {
        if (!torn && !isCheckedIn) {
            setTorn(true);
            if (onCheckIn) onCheckIn();
        }
    };

    if (isCheckedIn || torn) {
        return (
            <div className="w-full bg-go-bg border border-go/30 rounded-xl p-4 flex items-center justify-between text-go">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-go text-white flex items-center justify-center font-bold">
                        <Check className="w-5 h-5 stroke-[3]" />
                    </div>
                    <div>
                        <span className="font-semibold text-sm block">Check-in Selesai</span>
                        <span className="text-xs text-go/80">Boarding pass aktif · Kursi {seatNumber}</span>
                    </div>
                </div>
                <span className="text-xs font-mono font-bold bg-go text-white px-2.5 py-1 rounded">
                    GATE D4
                </span>
            </div>
        );
    }

    return (
        <div className="w-full bg-cloud-0 border border-cloud-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
                <div>
                    <h4 className="text-sm font-semibold text-sky-950">Online Check-in Mandiri</h4>
                    <p className="text-xs text-cloud-600">Konfirmasi penerbangan Anda untuk menerbitkan boarding pass</p>
                </div>
                <span className="text-xs font-mono bg-sky-100 text-sky-700 px-2 py-0.5 rounded font-semibold">
                    KURS {seatNumber}
                </span>
            </div>

            {/* Accessible Direct Button */}
            <button
                onClick={handleTear}
                className="w-full py-2.5 px-4 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2 mb-2"
            >
                <Scissors className="w-4 h-4" />
                Check-in Sekarang
            </button>
            <p className="text-[11px] text-cloud-600 text-center">
                Deklarasi barang berbahaya telah disetujui sesuai regulasi penerbangan sipil.
            </p>
        </div>
    );
}

