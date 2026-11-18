import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import LocomotiveScroll from 'locomotive-scroll';
import 'locomotive-scroll/dist/locomotive-scroll.css';

import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { ToastProvider } from './components/ui/Toast';
import { SceneProvider } from './scenes/SceneProvider';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BottomNav from './components/BottomNav';
import DemoPanel from './components/demo/DemoPanel';

// Customer Pages
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import PassengerPage from './pages/PassengerPage';
import SeatSelectionPage from './pages/SeatSelectionPage';
import SummaryPage from './pages/SummaryPage';
import PaymentPage from './pages/PaymentPage';
import TicketPage from './pages/TicketPage';
import MyBookingsPage from './pages/MyBookingsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminFlightsPage from './pages/admin/AdminFlightsPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminMasterDataPage from './pages/admin/AdminMasterDataPage';

// Locomotive Scroll Smooth Manager
let locomotiveScrollInstance = null;

export function getLocomotiveScroll() {
    return locomotiveScrollInstance;
}

function SmoothScrollManager() {
    const { pathname } = useLocation();
    const scrollRef = useRef(null);

    useEffect(() => {
        let scroll = null;

        // Hitung translasi elemen parallax
        const updateParallax = () => {
            const parallaxEls = document.querySelectorAll('[data-scroll-speed]');
            if (!parallaxEls.length) return;

            const windowHeight = window.innerHeight;
            const windowCenter = windowHeight / 2;

            parallaxEls.forEach((el) => {
                const speed = parseFloat(el.getAttribute('data-scroll-speed')) || 0;
                if (speed === 0) return;
                const rect = el.getBoundingClientRect();
                // Compute whenever element is near viewport
                if (rect.bottom >= -200 && rect.top <= windowHeight + 200) {
                    const elCenter = rect.top + rect.height / 2;
                    const diff = elCenter - windowCenter;
                    const translateY = diff * speed * 0.15;
                    el.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0)`;
                }
            });
        };

        // Inisialisasi Locomotive Scroll
        try {
            scroll = new LocomotiveScroll({
                autoStart: true,
                lenisOptions: {
                    duration: 1.35,
                    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                    smoothWheel: true,
                    wheelMultiplier: 1.1,
                    touchMultiplier: 1.4,
                },
                scrollCallback: ({ direction, scroll: scrollY }) => {
                    document.documentElement.setAttribute('data-scroll-direction', direction === 1 ? 'down' : 'up');
                    updateParallax();
                },
            });
            scrollRef.current = scroll;
            locomotiveScrollInstance = scroll;
            window.locomotiveScroll = scroll;
        } catch (err) {
            console.warn('LocomotiveScroll init notice:', err);
        }

        // Observer status inview untuk animasi scroll
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-inview');
                    } else {
                        // When scrolled past (both top and bottom), reset so it re-animates when scrolled back!
                        entry.target.classList.remove('is-inview');
                    }
                });
            },
            {
                threshold: [0, 0.12],
                rootMargin: '0px 0px -40px 0px',
            }
        );

        const observeElements = () => {
            const targets = document.querySelectorAll('.reveal-on-scroll, .reveal-fade, [data-scroll]');
            targets.forEach((el) => revealObserver.observe(el));
        };

        observeElements();

        // Observe dynamically loaded elements (e.g. vouchers, promos from API)
        const mutationObserver = new MutationObserver(() => {
            observeElements();
            updateParallax();
        });

        mutationObserver.observe(document.body, { childList: true, subtree: true });

        return () => {
            mutationObserver.disconnect();
            revealObserver.disconnect();
            if (scrollRef.current) {
                try {
                    scrollRef.current.destroy();
                } catch {}
                scrollRef.current = null;
                locomotiveScrollInstance = null;
                window.locomotiveScroll = null;
            }
        };
    }, []);

    // Reset scroll smoothly on page transitions
    useEffect(() => {
        if (locomotiveScrollInstance) {
            locomotiveScrollInstance.scrollTo(0, { immediate: true });
        } else {
            window.scrollTo({
                top: 0,
                left: 0,
                behavior: 'instant'
            });
        }
    }, [pathname]);

    return null;
}

function MainLayout() {
    const location = useLocation();
    const isAdmin = location.pathname.startsWith('/admin');

    return (
        <div className="flex flex-col min-h-screen bg-cloud-50 text-sky-950 relative font-sans">
            <SmoothScrollManager />
            {!isAdmin && <Navbar />}
            <main className={`flex-1 ${!isAdmin ? 'pb-16 md:pb-0' : ''}`}>
                <Routes>
                    {/* Customer Routes */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/cari" element={<SearchPage />} />
                    <Route path="/pesan/penumpang" element={<PassengerPage />} />
                    <Route path="/pesan/kursi" element={<SeatSelectionPage />} />
                    <Route path="/pesan/ringkasan" element={<SummaryPage />} />
                    <Route path="/bayar/:kode" element={<PaymentPage />} />
                    <Route path="/tiket/:kode" element={<TicketPage />} />
                    <Route path="/tiket-saya" element={<MyBookingsPage />} />
                    <Route path="/masuk" element={<LoginPage />} />
                    <Route path="/daftar" element={<RegisterPage />} />

                    {/* Admin Routes */}
                    <Route path="/admin" element={<AdminDashboardPage />} />
                    <Route path="/admin/flights" element={<AdminFlightsPage />} />
                    <Route path="/admin/bookings" element={<AdminBookingsPage />} />
                    <Route path="/admin/master" element={<AdminMasterDataPage />} />
                </Routes>
            </main>
            {!isAdmin && <Footer />}
            {!isAdmin && <BottomNav />}

            {/* Quick Demo & Admin Switcher Sandbox */}
            <DemoPanel />
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <SceneProvider>
                <AuthProvider>
                    <BookingProvider>
                        <ToastProvider>
                            <MainLayout />
                        </ToastProvider>
                    </BookingProvider>
                </AuthProvider>
            </SceneProvider>
        </BrowserRouter>
    );
}

const rootElement = document.getElementById('root');
if (rootElement) {
    if (!window._reactRoot) {
        window._reactRoot = createRoot(rootElement);
    }
    window._reactRoot.render(<App />);
}
