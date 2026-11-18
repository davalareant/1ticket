import React from 'react';
import { motion } from 'framer-motion';
import { Check, Plane } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const STEPS = [
    { number: 1, label: 'Data Penumpang', path: '/pesan/penumpang' },
    { number: 2, label: 'Pilih Kursi', path: '/pesan/kursi' },
    { number: 3, label: 'Rincian & Add-on', path: '/pesan/ringkasan' },
    { number: 4, label: 'Pembayaran', path: null },
];

export default function RunwayStepper({ currentStep = 1 }) {
    const navigate = useNavigate();

    return (
        <div className="w-full bg-cloud-0 border-b border-cloud-200 py-3.5 px-4 mb-6 sticky top-16 z-20 shadow-[0_1px_3px_rgba(15,60,105,0.04)]">
            <div className="max-w-4xl mx-auto">
                {/* Mobile View: Compact Runway Bar */}
                <div className="sm:hidden flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-mono text-cloud-600 uppercase tracking-wider block">
                            Langkah {currentStep} dari 4
                        </span>
                        <span className="text-sm font-semibold text-sky-950">
                            {STEPS[currentStep - 1]?.label}
                        </span>
                    </div>

                    {/* Compact Runway Track */}
                    <div className="w-36 h-2 bg-cloud-100 rounded-full overflow-hidden relative border border-cloud-200">
                        <motion.div
                            className="h-full bg-sky-600 rounded-full"
                            initial={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                            animate={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                            transition={{ duration: 0.3 }}
                        />
                    </div>
                </div>

                {/* Desktop View: Full Runway Stepper with Plane Indicator */}
                <div className="hidden sm:block relative">
                    {/* Runway Centerline Track */}
                    <div className="absolute top-1/2 left-8 right-8 -translate-y-1/2 h-1 bg-cloud-200 rounded border-t border-b border-dashed border-cloud-300 z-0">
                        <motion.div
                            className="h-full bg-sky-600"
                            initial={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                            animate={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                            transition={{ duration: 0.4, ease: [0.3, 0, 0, 1] }}
                        />
                    </div>

                    <ol className="relative z-10 flex items-center justify-between">
                        {STEPS.map((step) => {
                            const isCompleted = step.number < currentStep;
                            const isActive = step.number === currentStep;

                            return (
                                <li
                                    key={step.number}
                                    className="flex flex-col items-center cursor-pointer group"
                                    onClick={() => {
                                        if (isCompleted && step.path) {
                                            navigate(step.path);
                                        }
                                    }}
                                >
                                    <div
                                        className={`w-9 h-9 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all ${
                                            isActive
                                                ? 'bg-sky-600 text-white ring-4 ring-sky-100 shadow-md scale-110'
                                                : isCompleted
                                                ? 'bg-sky-600 text-white'
                                                : 'bg-cloud-0 border-2 border-cloud-300 text-cloud-600'
                                        }`}
                                    >
                                        {isActive ? (
                                            <Plane className="w-4 h-4 rotate-45 text-white" />
                                        ) : isCompleted ? (
                                            <Check className="w-4 h-4 text-white stroke-[2.5]" />
                                        ) : (
                                            step.number
                                        )}
                                    </div>

                                    <span
                                        className={`mt-2 text-xs font-medium tracking-tight ${
                                            isActive
                                                ? 'text-sky-950 font-semibold'
                                                : isCompleted
                                                ? 'text-sky-700'
                                                : 'text-cloud-600'
                                        }`}
                                    >
                                        {step.label}
                                    </span>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            </div>
        </div>
    );
}

