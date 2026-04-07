import { Request, Response, NextFunction } from 'express';
import { db } from '../db.js';
import { guests, bookings, rooms } from '../schema.js';
import { eq, desc } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { sql } from 'drizzle-orm';

export const syncBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Mock sync for demo
        res.json({ success: true, message: 'PMS Sync completed successfully.' });
    } catch (error) {
        next(error);
    }
};

export const clearAllGuests = async (req: Request, res: Response, next: NextFunction) => {
    try {
        console.log(`[PMSController] RECEIVED CLEAR ALL REQUEST @ ${new Date().toISOString()}`);
        await db.delete(bookings);
        await db.delete(guests);
        res.json({ success: true, message: 'All guest and booking data has been cleared.' });
    } catch (error) {
        console.error(`[PMSController Error] clearAllGuests:`, error);
        next(error);
    }
};

export const getGuests = async (req: Request, res: Response, next: NextFunction) => {
    try {
        console.log(`[PMSController] Fetching guests from DB...`);
        const allGuests = await db.select().from(guests).orderBy(desc(guests.createdAt));
        const allBookings = await db.select().from(bookings);
        const allRooms = await db.select().from(rooms);

        console.log(`[PMSController] Found ${allGuests.length} guests, ${allBookings.length} bookings, ${allRooms.length} rooms.`);

        const guestProfiles = allGuests.map((g: any) => {
            const guestBooking = allBookings.find((b: any) => b.guestId === g.id);
            const room = guestBooking ? allRooms.find((r: any) => r.id === guestBooking.roomId) : null;
            
            let servicesArr = ['None'];
            try {
                servicesArr = JSON.parse(guestBooking?.services || '["None"]');
            } catch (e) {
                servicesArr = ['None'];
            }

            // High Precision Formatting: preserve the exact date and time
            const formatDT = (date?: Date) => {
                if (!date) return 'N/A';
                return new Date(date).toLocaleString([], { 
                    year: 'numeric', 
                    month: '2-digit', 
                    day: '2-digit',
                    hour: '2-digit', 
                    minute: '2-digit',
                    hour12: false 
                }).replace(',', '');
            };

            return {
                ...g,
                id: g.id,
                bookingId: guestBooking?.id || 'N/A', 
                name: `${g.firstName} ${g.lastName}`,
                room: room?.number || 'N/A',
                roomType: room?.type || 'N/A',
                checkIn: formatDT(guestBooking?.checkIn),
                checkOut: formatDT(guestBooking?.checkOut),
                status: guestBooking?.status || 'Active',
                services: servicesArr,
                lastNotifiedAt: guestBooking?.lastNotifiedAt ? guestBooking.lastNotifiedAt.toISOString() : null,
                lastOfferSent: guestBooking?.lastOfferSent || null,
                segment: g.loyaltyLevel === 'VIP' || g.loyaltyLevel === 'Premium' ? 'VIP' : 'Business',
                aiRecommendation: `${room?.type || 'Room'} analysis: Recommend ${servicesArr.includes('Spa') ? 'Luxury Dining' : 'Premium Spa'} based on stay duration.`
            };
        });

        res.json(guestProfiles);
    } catch (error) {
        console.error(`[PMSController Error] getGuests:`, error);
        next(error);
    }
};

export const importGuests = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { guests: importedData } = req.body;
        console.log(`[Import Engine] Received data: ${importedData?.length ?? 0} rows`);
        
        if (!Array.isArray(importedData)) {
            return res.status(400).json({ error: 'Invalid data format. Expected an array of guests.' });
        }

        if (importedData.length > 0) {
            console.log(`[Import Engine] Header Keys Detected:`, Object.keys(importedData[0]));
        }

        for (const [index, data] of importedData.entries()) {
            try {
                // Dynamic Column Finder
                const findVal = (keys: string[]) => {
                    const foundKey = Object.keys(data).find(k => 
                      keys.some(search => k.toLowerCase().includes(search.toLowerCase()))
                    );
                    return foundKey ? data[foundKey] : undefined;
                };

                const nameVal = findVal(['name', 'guest']) || 'Guest';
                const firstName = nameVal.split(' ')[0];
                const lastName = nameVal.split(' ').slice(1).join(' ') || 'None';
                const email = findVal(['email', 'mail']) || `guest_${uuidv4().substring(0, 8)}@example.com`;

                console.log(`[Import] Row ${index + 1}/${importedData.length}: ${email}`);

                // 1. Guest
                let [guest] = await db.select().from(guests).where(eq(guests.email, email)).limit(1);
                if (!guest) {
                    const guestId = uuidv4();
                    await db.insert(guests).values({
                        id: guestId,
                        firstName,
                        lastName,
                        email,
                        phone: String(findVal(['phone', 'contact', 'mobile']) || ''),
                        loyaltyLevel: String(findVal(['loyalty', 'segment', 'status']) || 'Standard'),
                        totalBookings: 0,
                        totalSpent: '0',
                        createdAt: new Date(),
                        updatedAt: new Date()
                    });
                    [guest] = await db.select().from(guests).where(eq(guests.id, guestId)).limit(1);
                } else {
                    await db.update(guests).set({ firstName, lastName }).where(eq(guests.id, guest.id));
                    guest.firstName = firstName;
                    guest.lastName = lastName;
                }

                // 2. Room
                const roomNum = String(findVal(['room no', 'room #', 'room_no']) || findVal(['room']) || (200 + index));
                let [room] = await db.select().from(rooms).where(eq(rooms.number, roomNum)).limit(1);
                const rType = String(findVal(['room type', 'room typ', 'type']) || 'Standard');
                
                if (!room) {
                    const roomId = uuidv4();
                    await db.insert(rooms).values({
                        id: roomId,
                        number: roomNum,
                        type: rType,
                        basePrice: '150.00',
                        status: 'Available',
                        capacity: 2
                    });
                    [room] = await db.select().from(rooms).where(eq(rooms.id, roomId)).limit(1);
                } else {
                    await db.update(rooms).set({ type: rType }).where(eq(rooms.id, room.id));
                }

                // 3. Booking - High-Precision Time Merging
                const bId = String(findVal(['booking id', 'reservation id', 'booking_id']) || uuidv4());
                
                const parseDateTime = (dValue?: any, tValue?: any) => {
                    let dt = dValue ? new Date(dValue) : new Date();
                    if (isNaN(dt.getTime())) dt = new Date();

                    try {
                        if (tValue !== undefined && tValue !== null) {
                            if (typeof tValue === 'number') {
                                const totalSeconds = Math.round(tValue * 24 * 3600);
                                const hours = Math.floor(totalSeconds / 3600);
                                const minutes = Math.floor((totalSeconds % 3600) / 60);
                                dt.setHours(hours);
                                dt.setMinutes(minutes);
                                dt.setSeconds(0);
                                dt.setMilliseconds(0);
                            } else if (tValue instanceof Date) {
                                dt.setHours(tValue.getHours());
                                dt.setMinutes(tValue.getMinutes());
                            } else {
                                const timeStr = String(tValue).trim();
                                const timeMatch = timeStr.match(/(\d{1,2})[:.\s](\d{2})\s*(AM|PM)?/i);
                                if (timeMatch) {
                                    let hours = parseInt(timeMatch[1]);
                                    const mins = parseInt(timeMatch[2]);
                                    const ampm = timeMatch[3];
                                    if (ampm) {
                                        if (ampm.toUpperCase() === 'PM' && hours < 12) hours += 12;
                                        if (ampm.toUpperCase() === 'AM' && hours === 12) hours = 0;
                                    }
                                    dt.setHours(hours);
                                    dt.setMinutes(mins);
                                    dt.setSeconds(0);
                                }
                            }
                        }
                    } catch (e) {}
                    return dt;
                };

                const checkInDate = findVal(['check-in d', 'check-in date', 'check in date', 'arrival']);
                const checkInTime = findVal(['check-in 1', 'check-in t', 'check-in time', 'arrival time']);
                
                const checkOutDate = findVal(['check-out d', 'check-out date', 'check out date', 'departure']);
                const checkOutTime = findVal(['check-out t', 'check-out time', 'departure time']);

                const checkIn = parseDateTime(checkInDate, checkInTime);
                const checkOut = parseDateTime(checkOutDate, checkOutTime);

                let [existingBooking] = await db.select().from(bookings).where(eq(bookings.id, bId)).limit(1);
                
                const bookingValues = {
                    guestId: guest.id,
                    roomId: room.id,
                    checkIn,
                    checkOut,
                    totalPrice: String(findVal(['price', 'total', 'amount']) || '250.00'),
                    status: String(findVal(['status']) || 'Confirmed'),
                    source: String(findVal(['source']) || 'Excel Import'),
                    services: JSON.stringify(String(findVal(['services']) || '').split(',').map((s: string) => s.trim()).filter(Boolean)),
                    updatedAt: new Date()
                };

                if (existingBooking) {
                    await db.update(bookings).set(bookingValues).where(eq(bookings.id, bId));
                } else {
                    await db.insert(bookings).values({
                        id: bId,
                        ...bookingValues,
                        createdAt: new Date()
                    });
                }
            } catch (err: any) {
                console.error(`[Import Row Error] Row ${index + 1}: ${err.message}`);
            }
        }

        res.json({ success: true, message: `Successfully processed ${importedData.length} records.` });
    } catch (error: any) {
        console.error('[Import Critical Error]:', error);
        next(error);
    }
};

export const getBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
        console.log(`[PMSController] Fetching detailed bookings...`);
        const allBookings = await db.select().from(bookings).orderBy(desc(bookings.checkIn));
        const allGuests = await db.select().from(guests);
        const allRooms = await db.select().from(rooms);

        const detailedBookings = allBookings.map((b: any) => {
            const guest = allGuests.find((g: any) => g.id === b.guestId);
            const room = allRooms.find((r: any) => r.id === b.roomId);

            let servicesArr = ['None'];
            try {
                servicesArr = JSON.parse(b.services || '["None"]');
                if (!Array.isArray(servicesArr)) servicesArr = ['None'];
            } catch (e) {
                servicesArr = ['None'];
            }

            return {
                ...b,
                guestName: guest ? `${guest.firstName} ${guest.lastName}` : 'Unknown Guest',
                guestEmail: guest?.email || 'N/A',
                guestPhone: guest?.phone || 'N/A',
                roomNumber: room?.number || 'N/A',
                roomType: room?.type || 'N/A',
                services: servicesArr,
                // High-precision formatting for the bookings panel
                displayCheckIn: new Date(b.checkIn).toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
                displayCheckOut: new Date(b.checkOut).toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
            };
        });

        res.json(detailedBookings);
    } catch (error) {
        console.error(`[PMSController Error] getBookings:`, error);
        next(error);
    }
};

export const handleWebhook = async (req: Request, res: Response) => {
    return res.json({ success: true, message: 'Webhook received.' });
};
