import { IPMSAdapter, PMSBooking, PMSRoomAvailability } from '../interfaces/pms-adapter.js';

export class MockPMSAdapter implements IPMSAdapter {
    name = 'MockPMS';

    async fetchBookings(startDate: Date, endDate: Date): Promise<PMSBooking[]> {
        console.log(`[MockPMS] Generating realistic bookings from ${startDate.toISOString()} to ${endDate.toISOString()}`);

        const bookings: PMSBooking[] = [];
        const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // Config for realism
        const roomNumbers = ['101', '102', '103', '201', '202', '301', 'B101'];
        const firstNames = ['James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda'];
        const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
        const sources = ['Direct', 'Booking.com', 'Expedia', 'Corporate'];
        const statuses: Array<PMSBooking['status']> = ['Confirmed', 'Canceled', 'CheckedIn', 'CheckedOut'];

        // Generate ~2-5 bookings per day for the range
        for (let i = 0; i < diffDays; i++) {
            const dailyVolume = Math.floor(Math.random() * 4) + 1; // 1 to 4 bookings
            const currentDate = new Date(startDate.getTime() + (i * 86400000));

            for (let v = 0; v < dailyVolume; v++) {
                const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
                const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
                const stayLength = Math.floor(Math.random() * 5) + 1;

                bookings.push({
                    externalId: `EXT-SIM-${i}-${v}`,
                    guestFirstName: firstName,
                    guestLastName: lastName,
                    guestEmail: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${v}@example.com`,
                    roomNumber: roomNumbers[Math.floor(Math.random() * roomNumbers.length)],
                    checkIn: currentDate,
                    checkOut: new Date(currentDate.getTime() + (stayLength * 86400000)),
                    totalPrice: (Math.floor(Math.random() * 200) + 100) * stayLength,
                    status: statuses[Math.floor(Math.random() * statuses.length)],
                    source: sources[Math.floor(Math.random() * sources.length)]
                });
            }
        }

        return bookings;
    }

    async getRoomAvailability(roomNumber: string): Promise<PMSRoomAvailability> {
        console.log(`[MockPMS] Checking availability for room ${roomNumber}`);
        return {
            roomNumber,
            isAvailable: Math.random() > 0.5
        };
    }

    async processWebhook(payload: any): Promise<PMSBooking | PMSRoomAvailability | null> {
        console.log('[MockPMS] Processing webhook payload:', payload);
        // Simulate a booking update
        if (payload.type === 'BOOKING_UPDATE') {
            return {
                externalId: payload.id || 'EXT-WEB-99',
                guestFirstName: 'Jane',
                guestLastName: 'Smith',
                guestEmail: 'jane.smith@example.com',
                roomNumber: '201',
                checkIn: new Date(),
                checkOut: new Date(Date.now() + 86400000),
                totalPrice: 150,
                status: 'Confirmed',
                source: 'OTA'
            };
        }
        return null;
    }
}
