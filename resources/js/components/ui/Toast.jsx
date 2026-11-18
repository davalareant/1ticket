import React, { createContext, useContext, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const showToast = (message, type = 'success', duration = 3500) => {
        const id = Date.now() + Math.random();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, duration);
    };

    const removeToast = (id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none font-sans">
                <AnimatePresence>
                    {toasts.map((toast) => (
                        <motion.div
                            key={toast.id}
                            initial={{ opacity: 0, y: 15, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.96 }}
                            transition={{ duration: 0.15 }}
                            className={`pointer-events-auto p-3.5 rounded-xl shadow-card border flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold ${
                                toast.type === 'success'
                                    ? 'bg-sky-950 text-white border-go/40'
                                    : toast.type === 'error'
                                    ? 'bg-stop text-white border-stop/40'
                                    : 'bg-cloud-0 text-sky-950 border-cloud-200'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                {toast.type === 'success' ? (
                                    <CheckCircle2 className="w-4 h-4 text-go shrink-0" />
                                ) : toast.type === 'error' ? (
                                    <AlertCircle className="w-4 h-4 text-white shrink-0" />
                                ) : (
                                    <Info className="w-4 h-4 text-sky-600 shrink-0" />
                                )}
                                <span>{toast.message}</span>
                            </div>

                            <button
                                type="button"
                                onClick={() => removeToast(toast.id)}
                                className="text-white/60 hover:text-white cursor-pointer"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
}

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        return { showToast: (msg) => console.log(msg) };
    }
    return context;
};
