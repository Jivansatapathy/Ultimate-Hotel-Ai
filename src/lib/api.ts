const API_BASE_URL = window.location.hostname === 'localhost' ? 'http://localhost:3001/api' : 'https://hotelai-production-213d.up.railway.app/api';

export const fetcher = async (endpoint: string, options?: RequestInit) => {
    const token = localStorage.getItem('auth_token');
    const url = `${API_BASE_URL}${endpoint}`;
    console.log(`🚀 [API CALL] ${options?.method || 'GET'} ${url}`);

    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...options?.headers,
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Something went wrong');
    }

    return response.json();
};

export const api = {
    // PMS
    getBookings: () => fetcher('/pms/bookings'),
    getGuests: () => fetcher('/pms/guests'),
    syncBookings: (dates?: { startDate?: string, endDate?: string }) => 
        fetcher('/pms/sync/bookings', { method: 'POST', body: JSON.stringify(dates || {}) }),
    importGuests: (guests: any[]) =>
        fetcher('/pms/guests/import', { method: 'POST', body: JSON.stringify({ guests }) }),
    clearAllGuests: () =>
        fetcher('/master-reset-now', { method: 'POST' }),

    // AI
    getConciergeResonse: (guestId: string, query: string) =>
        fetcher('/ai/concierge', { method: 'POST', body: JSON.stringify({ guestId, query }) }),
    managerChat: (query: string) =>
        fetcher('/ai/manager-chat', { method: 'POST', body: JSON.stringify({ query }) }),
    analyzeReview: (reviewId: string) =>
        fetcher('/ai/analyze-review', { method: 'POST', body: JSON.stringify({ reviewId }) }),
    getUpsellOffer: (bookingId: string, guestName?: string) =>
        fetcher('/ai/upsell', { method: 'POST', body: JSON.stringify({ bookingId, guestName }) }),
    sendNotification: (data: { guestName: string, offerTitle: string, message: string, contact: string, type: 'email' | 'sms' | 'whatsapp', bookingId?: string | null }) =>
        fetcher('/ai/send-notification', { method: 'POST', body: JSON.stringify(data) }),

    // Analytics
    getPricingRecommendations: () => fetcher('/analytics/pricing-recommendations'),
    getCompetitorAnalysis: () => fetcher('/analytics/competitor-analysis'),
    getMissedRevenue: () => fetcher('/analytics/missed-revenue'),

    // Reviews/Events
    getReviews: () => fetcher('/reviews/sync', { method: 'POST' }), // Trigger sync for mock data
    getEvents: () => fetcher('/events/sync', { method: 'POST' }),

    // Property Management
    getRoomTypes: () => fetcher('/property/room-types'),
    upsertRoomType: (data: any) => fetcher('/property/room-types', { method: 'POST', body: JSON.stringify(data) }),
    deleteRoomType: (id: string) => fetcher(`/property/room-types/${id}`, { method: 'DELETE' }),
    
    getPropertyServices: () => fetcher('/property/services'),
    upsertPropertyService: (data: any) => fetcher('/property/services', { method: 'POST', body: JSON.stringify(data) }),
    deletePropertyService: (id: string) => fetcher(`/property/services/${id}`, { method: 'DELETE' }),

    // AI Concierge Memory
    getChatHistory: (guestId: string) => fetcher(`/ai/chat-history/${guestId}`),
    clearChatHistory: (guestId: string) => fetcher('/ai/chat-history/clear', { method: 'POST', body: JSON.stringify({ guestId }) }),

    // Auth
    login: (credentials: any) => fetcher('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (data: any) => fetcher('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    getMe: () => fetcher('/auth/me'),
};
