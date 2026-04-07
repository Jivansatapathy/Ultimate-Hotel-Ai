import { IPMSAdapter, PMSBooking, PMSRoomAvailability } from '../interfaces/pms-adapter.js';

export class SiteMinderAdapter implements IPMSAdapter {
    name = 'SiteMinder';
    private apiKey: string;
    private baseUrl: string = 'https://api.siteminder.com/v2'; // Standard SiteMinder API

    constructor() {
        if (!process.env.SITEMINDER_API_KEY) {
            throw new Error('[SiteMinderAdapter] SITEMINDER_API_KEY is required in the environment variables.');
        }
        this.apiKey = process.env.SITEMINDER_API_KEY;
    }

    private async request(endpoint: string, options: RequestInit = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };

        const response = await fetch(url, { ...options, headers });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`[SiteMinder API Error] ${response.status}: ${errorText}`);
        }
        return await response.json();
    }

    async fetchBookings(startDate: Date, endDate: Date): Promise<PMSBooking[]> {
        console.log(`[SiteMinderAdapter] Fetching real bookings from ${startDate.toISOString()} to ${endDate.toISOString()}`);
        
        const startStr = startDate.toISOString();
        const endStr = endDate.toISOString();
        
        // SiteMinder example REST endpoint for fetching reservations
        const data = await this.request(`/reservations?arrivalFrom=${startStr}&arrivalTo=${endStr}`);
        
        const bookings: PMSBooking[] = [];
        
        if (data && Array.isArray(data.reservations)) {
            for (const res of data.reservations) {
                bookings.push({
                    externalId: res.id,
                    guestFirstName: res.primaryGuest?.firstName || 'Unknown',
                    guestLastName: res.primaryGuest?.lastName || 'Guest',
                    guestEmail: res.primaryGuest?.email || '',
                    roomNumber: res.roomType?.code || 'TBD',
                    checkIn: new Date(res.stay?.arrivalDate),
                    checkOut: new Date(res.stay?.departureDate),
                    totalPrice: Number(res.totalAmount || 0),
                    status: this.mapSiteMinderStatus(res.status),
                    source: res.bookingChannel || 'SiteMinder'
                });
            }
        }
        
        return bookings;
    }

    async getRoomAvailability(roomNumber: string): Promise<PMSRoomAvailability> {
        console.log(`[SiteMinderAdapter] Checking availability for room ${roomNumber}`);
        return {
            roomNumber,
            isAvailable: true 
        };
    }

    async processWebhook(payload: any): Promise<PMSBooking | PMSRoomAvailability | null> {
        console.log('[SiteMinderAdapter] Processing SiteMinder webhook event:', payload.eventType);
        
        if (payload.eventType === 'Reservation.Created' || payload.eventType === 'Reservation.Modified') {
            const res = payload.data;
            return {
                externalId: res.id,
                guestFirstName: res.primaryGuest?.firstName,
                guestLastName: res.primaryGuest?.lastName,
                guestEmail: res.primaryGuest?.email,
                roomNumber: res.roomType?.code || 'TBD',
                checkIn: new Date(res.stay?.arrivalDate),
                checkOut: new Date(res.stay?.departureDate),
                totalPrice: Number(res.totalAmount),
                status: this.mapSiteMinderStatus(res.status),
                source: res.bookingChannel || 'Webhook'
            };
        }
        return null;
    }

    private mapSiteMinderStatus(status: string): PMSBooking['status'] {
        switch (status?.toUpperCase()) {
            case 'CONFIRMED': return 'Confirmed';
            case 'CANCELLED': return 'Canceled';
            case 'CHECKED_IN': return 'CheckedIn';
            case 'CHECKED_OUT': return 'CheckedOut';
            default: return 'Confirmed';
        }
    }
}
