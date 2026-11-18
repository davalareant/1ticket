import React from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    LayoutDashboard,
    Plane,
    Ticket,
    Database,
    LogOut,
    ArrowLeft,
    Shield,
    Menu,
    X,
    User
} from 'lucide-react';

export default function AdminLayout({ children }) {
    const { user, isAuthenticated, loading } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = React.useState(false);

    if (loading) {
        return (
            <div className="min-h-screen bg-sky-25 flex items-center justify-center text-sm font-semibold text-sky-950">
                Memverifikasi otorisasi admin...
            </div>
        );
    }

    if (!isAuthenticated || user?.role !== 'admin') {
        return (
            <div className="min-h-screen bg-sky-25 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-cloud-0 rounded-2xl p-6 border border-cloud-200 shadow-lg text-center">
                    <div className="w-12 h-12 rounded-full bg-stop-bg text-stop flex items-center justify-center mx-auto mb-3">
                        <Shield className="w-6 h-6" />
                    </div>
                    <h2 className="text-lg font-bold text-sky-950 font-display">Akses Khusus Administrator</h2>
                    <p className="text-xs text-cloud-600 mt-1 mb-5 leading-relaxed">
                        Halaman ini dilindungi oleh otorisasi tingkat tinggi (RBAC). Anda wajib masuk menggunakan akun yang memiliki peran <strong>Admin</strong>.
                    </p>
                    <div className="space-y-2">
                        <button
                            onClick={() => navigate('/masuk?redirect=/admin')}
                            className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold"
                        >
                            Masuk Akun Admin
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className="w-full py-2 text-cloud-600 hover:text-sky-950 text-xs font-medium"
                        >
                            Kembali ke Beranda
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const navigation = [
        { name: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
        { name: 'Jadwal Penerbangan', to: '/admin/flights', icon: Plane, end: false },
        { name: 'Data Pemesanan', to: '/admin/bookings', icon: Ticket, end: false },
        { name: 'Master Data & Voucher', to: '/admin/master', icon: Database, end: false },
    ];

    return (
        <div className="min-h-screen bg-cloud-50 flex font-sans">
            {/* Mobile Sidebar Backdrop */}
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-sky-950/50 backdrop-blur-xs lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-cloud-0 border-r border-cloud-200 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div>
                    {/* Brand Header */}
                    <div className="h-16 px-5 border-b border-cloud-100 flex items-center justify-between">
                        <Link to="/admin" className="flex items-center gap-2">
                            <span className="font-display font-black text-xl text-sky-950 tracking-tight">
                                1Tiket<span className="text-sky-600 font-sans text-xs ml-1 uppercase bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200">Admin</span>
                            </span>
                        </Link>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden p-1 text-cloud-400 hover:text-sky-950"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Nav Links */}
                    <nav className="p-3 space-y-1">
                        {navigation.map((item) => (
                            <NavLink
                                key={item.name}
                                to={item.to}
                                end={item.end}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) =>
                                    `flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                                        isActive
                                            ? 'bg-sky-600 text-white shadow-xs'
                                            : 'text-cloud-700 hover:bg-sky-25 hover:text-sky-950'
                                    }`
                                }
                            >
                                <item.icon className="w-4 h-4" />
                                <span>{item.name}</span>
                            </NavLink>
                        ))}
                    </nav>
                </div>

                {/* Bottom User & Switch */}
                <div className="p-3 border-t border-cloud-100 space-y-2">
                    <div className="p-2.5 bg-sky-25 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-sky-600 text-white flex items-center justify-center text-xs font-bold">
                                A
                            </div>
                            <div className="text-left">
                                <span className="text-xs font-semibold text-sky-950 block leading-tight">{user.name}</span>
                                <span className="text-[10px] text-cloud-600 font-mono">admin@1tiket</span>
                            </div>
                        </div>
                    </div>

                    <Link
                        to="/"
                        className="w-full py-2 px-3 text-xs font-medium text-cloud-700 hover:text-sky-600 flex items-center gap-1.5 transition-colors rounded-lg hover:bg-cloud-100"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Ke Situs Pelanggan</span>
                    </Link>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
                {/* Topbar */}
                <header className="h-16 bg-cloud-0 border-b border-cloud-200 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-1.5 text-cloud-600 hover:text-sky-950"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        <h1 className="text-sm sm:text-base font-bold text-sky-950 font-display">
                            Portal Pengelolaan Operasional
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-go font-medium bg-go-bg px-2.5 py-1 rounded-full border border-go/20">
                            Sistem Online
                        </span>
                    </div>
                </header>

                {/* Page Body */}
                <main className="p-4 sm:p-8 flex-1">
                    {children}
                </main>
            </div>
        </div>
    );
}

