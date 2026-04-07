import { db } from '../db.js';
import { localEvents } from '../schema.js';
import { eq } from 'drizzle-orm';
import { IEventAdapter } from '../interfaces/event-adapter.js';
import { v4 as uuidv4 } from 'uuid';

export class EventService {
    private adapter: IEventAdapter;
    constructor(adapter: IEventAdapter) { this.adapter = adapter; }

    async syncEvents(location: string, startDate: Date, endDate: Date) {
        const externalEvents = await this.adapter.fetchEvents(location, startDate, endDate);
        const results = [];
        for (const ee of externalEvents) {
            try {
                const [existing] = await db.select().from(localEvents).where(eq(localEvents.externalId, ee.externalId));
                let event;
                if (existing) {
                    [event] = await db.update(localEvents).set({
                        title: ee.title,
                        description: ee.description,
                        startDate: ee.startDate,
                        endDate: ee.endDate,
                        category: ee.category,
                        impactScore: ee.impactScore,
                    }).where(eq(localEvents.externalId, ee.externalId)).returning();
                } else {
                    [event] = await db.insert(localEvents).values({
                        id: uuidv4(),
                        externalId: ee.externalId,
                        title: ee.title,
                        description: ee.description,
                        startDate: ee.startDate,
                        endDate: ee.endDate,
                        category: ee.category,
                        impactScore: ee.impactScore,
                    }).returning();
                }
                results.push(event);
            } catch (error) {
                console.error(`[EventService] Error:`, error);
            }
        }
        return results;
    }
}
