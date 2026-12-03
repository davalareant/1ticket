import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Shield, User, LogIn, ExternalLink, X, Settings } from 'lucide-react';

export default function DemoPanel() {
    const [open, setOpen] = useState(false);
    const { user, login, logout } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const handleLoginAs = async (email, role) => {
        setLoading(true);
        setFeedback(null);
        try {
            await login(email, 'password');
            setFeedback({ type: 'success', message: `Berhasil login sebagai ${role}!` });
            setTimeout(() => {
                setFeedback(null);
                if (role === 'Admin') {
                    navigate('/admin');
                }
            }, 600);
        } catch (err) {
            const details = Object.values(err.errors || {}).flat().filter(Boolean);
            setFeedback({
                type: 'error',
                message: details.join(' ') || err.message || 'Gagal login demo.',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed bottom-4 left-4 z-50 font-sans">
            {open ? (
                <div className="bg-cloud-0 border border-cloud-300 rounded-2xl shadow-xl p-4 w-72 text-sky-950 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between pb-2 mb-3 border-b border-cloud-100">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-sky-950">
                            <Settings className="w-3.5 h-3.5 text-sky-600" />
                            <span>Panel Sandbox & Demo</span>
                        </div>
                        <button
                            onClick={() => setOpen(false)}
                            className="text-cloud-400 hover:text-sky-950 p-1"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {user && (
                        <div className="mb-3 p-2.5 bg-sky-50 rounded-lg text-xs border border-sky-100">
                            <div className="flex items-center justify-between">
                                <span className="font-semibold text-sky-950 truncate max-w-[150px]">{user.name}</span>
                                <span className="font-mono text-[10px] font-bold bg-sky-600 text-white px-1.5 py-0.2 rounded">
                                    {user.role}
                                </span>
                            </div>
                            <span className="text-[11px] text-cloud-600 block">{user.email}</span>
                        </div>
                    )}

                    {feedback && (
                        <div
                            role={feedback.type === 'error' ? 'alert' : 'status'}
                            className={`mb-2 p-2 border text-[11px] font-semibold rounded ${feedback.type === 'error'
                                ? 'bg-stop-bg border-stop/30 text-stop'
                                : 'bg-go-bg border-go/30 text-go'}`}
                        >
                            {feedback.message}
                        </div>
                    )}

                    <div className="space-y-2 text-xs">
                        <button
                            type="button"
                            disabled={loading}
                            onClick={() => handleLoginAs('demo@1tiket.test', 'Customer')}
                            className="w-full py-2 px-3 bg-cloud-50 hover:bg-cloud-100 border border-cloud-200 rounded-lg font-semibold text-left flex items-center justify-between transition-colors cursor-pointer"
                        >
                            <div className="flex items-center gap-2">
                                <User className="w-3.5 h-3.5 text-sky-600" />
                                <span>Akun Pembeli Demo</span>
                            </div>
                            <span className="text-[10px] text-cloud-600">Login</span>
                        </button>

                        <button
                            type="button"
                            disabled={loading}
                            onClick={() => handleLoginAs('admin@1tiket.test', 'Admin')}
                            className="w-full py-2 px-3 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg font-semibold text-left flex items-center justify-between transition-colors cursor-pointer text-sky-950"
                        >
                            <div className="flex items-center gap-2">
                                <Shield className="w-3.5 h-3.5 text-sky-600" />
                                <span>Akun Admin Demo</span>
                            </div>
                            <span className="text-[10px] text-sky-600 font-bold">Portal →</span>
                        </button>

                        {user?.role === 'admin' && (
                            <button
                                type="button"
                                onClick={() => {
                                    setOpen(false);
                                    navigate('/admin');
                                }}
                                className="w-full py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold text-center block transition-colors cursor-pointer"
                            >
                                Buka Dashboard Admin
                            </button>
                        )}

                        {user && (
                            <button
                                type="button"
                                onClick={logout}
                                className="w-full py-1.5 text-cloud-600 hover:text-stop text-[11px] font-medium text-center transition-colors cursor-pointer"
                            >
                                Logout Akun
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <button
                    onClick={() => setOpen(true)}
                    className="px-3 py-1.5 bg-cloud-0 hover:bg-sky-50 border border-cloud-300 rounded-full shadow-md text-xs font-semibold text-sky-950 flex items-center gap-1.5 cursor-pointer transition-all hover:scale-105 active:scale-95"
                >
                    <Settings className="w-3.5 h-3.5 text-sky-600" />
                    <span>Mode Demo</span>
                </button>
            )}
        </div>
    );
}
