export interface PMSBooking {
    externalId: string;
    guestFirstName: string;
    guestLastName: string;
    guestEmail: string;
    roomNumber: string;
    checkIn: Date;
    checkOut: Date;
    totalPrice: number;
    status: 'Confirmed' | 'Canceled' | 'CheckedIn' | 'CheckedOut';
    source: string;
}

export interface PMSRoomAvailability {
    roomNumber: string;
    isAvailable: boolean;
    nextAvailableDate?: Date;
}

export interface IPMSAdapter {
    name: string;
    fetchBookings(startDate: Date, endDate: Date): Promise<PMSBooking[]>;
    getRoomAvailability(roomNumber: string): Promise<PMSRoomAvailability>;
    // Webhook handler will vary by PMS, but we can define a common trigger
    processWebhook(payload: any): Promise<PMSBooking | PMSRoomAvailability | null>;
}
