import { db } from '../db.js';
import { guests, rooms, bookings } from '../schema.js';
import { eq } from 'drizzle-orm';
import { IPMSAdapter, PMSBooking } from '../interfaces/pms-adapter.js';
import { v4 as uuidv4 } from 'uuid';

export class PMSService {
    private adapter: IPMSAdapter;

    constructor(adapter: IPMSAdapter) {
        this.adapter = adapter;
    }

    async syncBookings(startDate: Date, endDate: Date) {
        console.log(`[PMSService] Starting sync via ${this.adapter.name}`);
        const externalBookings = await this.adapter.fetchBookings(startDate, endDate);

        const results = [];
        for (const eb of externalBookings) {
            try {
                // 1. Upsert Guest
                const [existingGuest] = await db.select().from(guests).where(eq(guests.email, eb.guestEmail));
                let guest;
                if (existingGuest) {
                    [guest] = await db.update(guests)
                        .set({ firstName: eb.guestFirstName, lastName: eb.guestLastName })
                        .where(eq(guests.email, eb.guestEmail))
                        .returning();
                } else {
                    [guest] = await db.insert(guests).values({
                        id: uuidv4(),
                        firstName: eb.guestFirstName,
                        lastName: eb.guestLastName,
                        email: eb.guestEmail,
                    }).returning();
                }

                // 2. Find Room
                const [room] = await db.select().from(rooms).where(eq(rooms.number, eb.roomNumber));
                if (!room) {
                    console.warn(`[PMSService] Room ${eb.roomNumber} not found. Skipping ${eb.externalId}`);
                    continue;
                }

                // 3. Upsert Booking
                const [existingBooking] = await db.select().from(bookings).where(eq(bookings.externalId, eb.externalId));
                let booking;
                if (existingBooking) {
                    [booking] = await db.update(bookings)
                        .set({ checkIn: eb.checkIn, checkOut: eb.checkOut, totalPrice: String(eb.totalPrice), status: eb.status, source: eb.source })
                        .where(eq(bookings.externalId, eb.externalId))
                        .returning();
                } else {
                    [booking] = await db.insert(bookings).values({
                        id: uuidv4(),
                        externalId: eb.externalId,
                        externalSource: this.adapter.name,
                        guestId: guest.id,
                        roomId: room.id,
                        checkIn: eb.checkIn,
                        checkOut: eb.checkOut,
                        totalPrice: String(eb.totalPrice),
                        status: eb.status,
                        source: eb.source,
                        propensityScore: 0.5,
                    }).returning();
                }

                results.push(booking);
            } catch (error) {
                console.error(`[PMSService] Failed to sync booking ${eb.externalId}:`, error);
            }
        }

        return results;
    }

    async handleWebhook(payload: any) {
        console.log(`[PMSService] Processing webhook for ${this.adapter.name}`);
        const parsedData = await this.adapter.processWebhook(payload);

        if (!parsedData) {
            console.warn(`[PMSService] Webhook payload could not be parsed or was ignored.`);
            return null;
        }

        // Check if it's a booking (has guestEmail) or availability update
        if ('guestEmail' in parsedData) {
            try {
                const eb = parsedData as PMSBooking;
                
                // 1. Upsert Guest
                let guest;
                if (eb.guestEmail) {
                    const [existingGuest] = await db.select().from(guests).where(eq(guests.email, eb.guestEmail));
                    if (existingGuest) {
                        [guest] = await db.update(guests)
                            .set({ firstName: eb.guestFirstName, lastName: eb.guestLastName })
                            .where(eq(guests.email, eb.guestEmail))
                            .returning();
                    } else {
                        [guest] = await db.insert(guests).values({
                            id: uuidv4(),
                            firstName: eb.guestFirstName,
                            lastName: eb.guestLastName,
                            email: eb.guestEmail,
                        }).returning();
                    }
                }

                // 2. Find Room
                const [room] = await db.select().from(rooms).where(eq(rooms.number, eb.roomNumber));
                if (!room) {
                    console.warn(`[PMSService] Webhook Room ${eb.roomNumber} not found.`);
                    return null;
                }

                // 3. Upsert Booking
                const [existingBooking] = await db.select().from(bookings).where(eq(bookings.externalId, eb.externalId));
                let booking;
                if (existingBooking) {
                    [booking] = await db.update(bookings)
                        .set({ checkIn: eb.checkIn, checkOut: eb.checkOut, totalPrice: String(eb.totalPrice), status: eb.status, source: eb.source })
                        .where(eq(bookings.externalId, eb.externalId))
                        .returning();
                } else {
                    if (!guest) throw new Error("Guest creation failed from webhook data");
                    [booking] = await db.insert(bookings).values({
                        id: uuidv4(),
                        externalId: eb.externalId,
                        externalSource: this.adapter.name,
                        guestId: guest.id,
                        roomId: room.id,
                        checkIn: eb.checkIn,
                        checkOut: eb.checkOut,
                        totalPrice: String(eb.totalPrice),
                        status: eb.status,
                        source: eb.source,
                        propensityScore: 0.5,
                    }).returning();
                }

                console.log(`[PMSService] Webhook successfully processed booking ${eb.externalId}`);
                return booking;
            } catch (error) {
                console.error(`[PMSService] Failed to process webhook booking:`, error);
                return null;
            }
        }
        
        return parsedData;
    }
}
