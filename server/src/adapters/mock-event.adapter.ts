import { IEventAdapter, ExternalEvent } from '../interfaces/event-adapter.js';

export class MockEventAdapter implements IEventAdapter {
    name = 'MockPredictHQ';

    async fetchEvents(location: string, startDate: Date, endDate: Date): Promise<ExternalEvent[]> {
        console.log(`[MockEventAdapter] Fetching events for ${location}`);
        
        return [
            {
                externalId: 'evt_001',
                title: 'International Tech Conference 2026',
                description: 'A major tech conference bringing thousands of attendees to the city.',
                startDate: new Date('2026-05-10'),
                endDate: new Date('2026-05-14'),
                category: 'Conference',
                impactScore: 0.9
            },
            {
                externalId: 'evt_002',
                title: 'City Marathon',
                description: 'Annual city-wide marathon race.',
                startDate: new Date('2026-06-15'),
                endDate: new Date('2026-06-15'),
                category: 'Sports',
                impactScore: 0.7
            },
            {
                externalId: 'evt_003',
                title: 'Summer Music Festival',
                description: '3-day outdoor music festival.',
                startDate: new Date('2026-07-20'),
                endDate: new Date('2026-07-22'),
                category: 'Concert',
                impactScore: 0.85
            }
        ];
    }
}
