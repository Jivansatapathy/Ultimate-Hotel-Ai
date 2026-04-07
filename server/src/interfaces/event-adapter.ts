export interface ExternalEvent {
    externalId: string;
    title: string;
    description?: string;
    startDate: Date;
    endDate: Date;
    category: string;
    impactScore?: number;
}

export interface IEventAdapter {
    name: string;
    fetchEvents(location: string, startDate: Date, endDate: Date): Promise<ExternalEvent[]>;
}
