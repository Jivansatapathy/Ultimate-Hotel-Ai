import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🧹 Wiping existing data...');
    await prisma.transaction.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.room.deleteMany();
    await prisma.guest.deleteMany();
    await prisma.milestone.deleteMany();
    await prisma.review.deleteMany();
    await prisma.competitorRate.deleteMany();
    await prisma.localEvent.deleteMany();
    await prisma.user.deleteMany();

    console.log('🌱 Starting database seeding...');

    // 0. Create Auth User
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
        data: {
            email: 'admin@hotel.com',
            password: hashedPassword,
            name: 'Revenue Manager',
            role: 'Admin'
        }
    });
    console.log(`✅ Admin user created with hash: ${hashedPassword}`);

    // 1. Create Rooms
    const roomTypes = [
        { number: '101', type: 'Deluxe', basePrice: 150, capacity: 2 },
        { number: '102', type: 'Deluxe', basePrice: 150, capacity: 2 },
        { number: '201', type: 'Suite', basePrice: 350, capacity: 4 },
        { number: '301', type: 'Presidential', basePrice: 800, capacity: 6 },
        { number: 'B101', type: 'Standard', basePrice: 90, capacity: 2 },
    ];

    for (const r of roomTypes) {
        await prisma.room.upsert({
            where: { number: r.number },
            update: {},
            create: r,
        });
    }
    console.log('✅ Rooms created.');

    // 2. Create Guests
    const guests = [
        { firstName: 'Alice', lastName: 'Johnson', email: 'alice@example.com', loyaltyLevel: 'Gold', totalBookings: 5, totalSpent: 2500 },
        { firstName: 'Bob', lastName: 'Smith', email: 'bob@example.com', loyaltyLevel: 'Standard', totalBookings: 1, totalSpent: 150 },
        { firstName: 'Charlie', lastName: 'Davis', email: 'charlie@example.com', loyaltyLevel: 'Silver', totalBookings: 3, totalSpent: 1200 },
    ];

    for (const g of guests) {
        await prisma.guest.upsert({
            where: { email: g.email },
            update: {},
            create: g,
        });
    }
    console.log('✅ Guests created.');

    // 3. Create Reviews
    const reviews = [
        { source: 'Google', rating: 5, comment: 'Exceptional service and beautiful views.', guestName: 'Alice Johnson', date: new Date() },
        { source: 'TripAdvisor', rating: 4, comment: 'Great location, though gym was small.', guestName: 'Charlie Davis', date: new Date(Date.now() - 86400000) },
    ];
    for (const r of reviews) await prisma.review.create({ data: r });
    console.log('✅ Reviews created.');

    // 4. Create Competitor Rates
    const compRates = [
        { competitorName: 'Grand Hyatt', rate: 210, date: new Date(), roomType: 'Deluxe' },
        { competitorName: 'Marriott Central', rate: 195, date: new Date(), roomType: 'Deluxe' },
    ];
    for (const cr of compRates) await prisma.competitorRate.create({ data: cr });
    console.log('✅ Competitor rates created.');

    // 5. Create Events
    const events = [
        { externalId: 'event_1', title: 'Summer Jazz Festival', startDate: new Date('2026-07-01'), endDate: new Date('2026-07-03'), category: 'Music', impactScore: 0.8 },
    ];
    for (const e of events) await prisma.localEvent.create({ data: e });
    console.log('✅ Local events created.');

    // 6. Create Milestones
    const milestones = [
        { phase: 'Phase 1', title: 'Foundation & Data Pipelines', status: 'Done' },
        { phase: 'Phase 2', title: 'Core AI Agent & LLM Features', status: 'Done' },
        { phase: 'Phase 3', title: 'Advanced Analytics & Rules Engines', status: 'Done' },
        { phase: 'Phase 4', title: 'Frontend UI Polish & Deployment', status: 'Done' },
    ];

    for (const m of milestones) {
        await prisma.milestone.create({ data: m });
    }
    console.log('✅ Milestones updated.');

    console.log('🚀 Seeding complete!');
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
