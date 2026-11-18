const API_BASE = '/api';

export async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('1tiket_token');

    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const config = {
        ...options,
        headers,
    };

    if (config.body && typeof config.body === 'object') {
        config.body = JSON.stringify(config.body);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const error = new Error(data?.message || 'Terjadi kesalahan pada server');
        error.status = response.status;
        error.errors = data?.errors;
        throw error;
    }

    return data;
}

export const api = {
    // Auth
    login: (credentials) => apiRequest('/login', { method: 'POST', body: credentials }),
    register: (userData) => apiRequest('/register', { method: 'POST', body: userData }),
    logout: () => apiRequest('/logout', { method: 'POST' }),
    me: () => apiRequest('/me'),

    // Airports & Flights
    getAirports: (q = '') => apiRequest(`/airports?q=${encodeURIComponent(q)}`),
    searchFlights: (params) => {
        const query = new URLSearchParams(params).toString();
        return apiRequest(`/flights/search?${query}`);
    },
    getFlightSeats: (id, cabin = 'economy') => apiRequest(`/flights/${id}/seats?cabin=${cabin}`),
    getSeatMap: (id, cabin = 'economy') => apiRequest(`/flights/${id}/seats?cabin=${cabin}`),
    getFareCalendar: (from, to, month) => apiRequest(`/fares/calendar?from=${from}&to=${to}&month=${month}`),

    // Bookings
    createBooking: (payload) => apiRequest('/bookings', { method: 'POST', body: payload }),
    getBookings: () => apiRequest('/bookings'),
    getMyBookings: () => apiRequest('/bookings'),
    getBooking: (code) => apiRequest(`/bookings/${code}`),
    cancelBooking: (code) => apiRequest(`/bookings/${code}/cancel`, { method: 'POST' }),
    checkInBooking: (code, flightType = 'outbound') => apiRequest(`/bookings/${code}/check-in`, { method: 'POST', body: { flight_type: flightType } }),
    checkIn: (code, flightType = 'outbound') => apiRequest(`/bookings/${code}/check-in`, { method: 'POST', body: { flight_type: flightType } }),
    getPriceBreakdown: (code) => apiRequest(`/bookings/${code}/price-breakdown`),

    // Vouchers
    getActiveVouchers: () => apiRequest('/vouchers/active'),
    validateVoucher: (code, subtotal) => apiRequest('/vouchers/validate', {
        method: 'POST',
        body: { code, subtotal },
    }),

    // Payments
    getPaymentMethods: () => apiRequest('/payment-methods'),
    initiatePayment: (code, methodId) => apiRequest(`/bookings/${code}/pay`, {
        method: 'POST',
        body: { payment_method_id: methodId },
    }),
    simulatePayment: (reference, action) => apiRequest(`/payments/${reference}/simulate`, {
        method: 'POST',
        body: { action },
    }),
    verifyPayment: (code) => apiRequest(`/bookings/${code}/verify-payment`, { method: 'POST' }),

    // Admin API
    adminGetStats: () => apiRequest('/admin/stats'),
    adminGetFlights: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return apiRequest(`/admin/flights?${query}`);
    },
    adminCreateFlight: (data) => apiRequest('/admin/flights', { method: 'POST', body: data }),
    adminGetFlight: (id) => apiRequest(`/admin/flights/${id}`),
    adminUpdateFlight: (id, data) => apiRequest(`/admin/flights/${id}`, { method: 'PUT', body: data }),
    adminDeleteFlight: (id) => apiRequest(`/admin/flights/${id}`, { method: 'DELETE' }),

    adminGetBookings: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return apiRequest(`/admin/bookings?${query}`);
    },
    adminGetBooking: (code) => apiRequest(`/admin/bookings/${code}`),
    adminVerifyBookingManual: (code) => apiRequest(`/admin/bookings/${code}/verify-manual`, { method: 'POST' }),

    adminGetAirports: () => apiRequest('/admin/airports'),
    adminCreateAirport: (data) => apiRequest('/admin/airports', { method: 'POST', body: data }),
    adminUpdateAirport: (id, data) => apiRequest(`/admin/airports/${id}`, { method: 'PUT', body: data }),
    adminDeleteAirport: (id) => apiRequest(`/admin/airports/${id}`, { method: 'DELETE' }),

    adminGetAirlines: () => apiRequest('/admin/airlines'),
    adminCreateAirline: (data) => apiRequest('/admin/airlines', { method: 'POST', body: data }),
    adminUpdateAirline: (id, data) => apiRequest(`/admin/airlines/${id}`, { method: 'PUT', body: data }),
    adminDeleteAirline: (id) => apiRequest(`/admin/airlines/${id}`, { method: 'DELETE' }),

    adminGetVouchers: () => apiRequest('/admin/vouchers'),
    adminCreateVoucher: (data) => apiRequest('/admin/vouchers', { method: 'POST', body: data }),
    adminUpdateVoucher: (id, data) => apiRequest(`/admin/vouchers/${id}`, { method: 'PUT', body: data }),
    adminDeleteVoucher: (id) => apiRequest(`/admin/vouchers/${id}`, { method: 'DELETE' }),
};
