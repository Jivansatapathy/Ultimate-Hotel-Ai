import { pgTable, text, timestamp, decimal, integer, doublePrecision, uniqueIndex } from 'drizzle-orm/pg-core';

export const users = pgTable('User', {
    id:        text('id').primaryKey(),
    email:     text('email').notNull().unique(),
    password:  text('password').notNull(),
    name:      text('name'),
    role:      text('role').notNull().default('Admin'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
});

export const guests = pgTable('Guest', {
    id:           text('id').primaryKey(),
    firstName:    text('firstName').notNull(),
    lastName:     text('lastName').notNull(),
    email:        text('email').notNull().unique(),
    phone:        text('phone'),
    loyaltyLevel: text('loyaltyLevel').notNull().default('Standard'),
    totalBookings:integer('totalBookings').notNull().default(0),
    totalSpent:   decimal('totalSpent', { precision: 10, scale: 2 }).notNull().default('0'),
    createdAt:    timestamp('createdAt').notNull().defaultNow(),
    updatedAt:    timestamp('updatedAt').notNull().defaultNow(),
});

export const rooms = pgTable('Room', {
    id:        text('id').primaryKey(),
    number:    text('number').notNull().unique(),
    type:      text('type').notNull(),
    basePrice: decimal('basePrice', { precision: 10, scale: 2 }).notNull(),
    status:    text('status').notNull().default('Available'),
    capacity:  integer('capacity').notNull(),
});

export const bookings = pgTable('Booking', {
    id:              text('id').primaryKey(),
    externalId:      text('externalId').unique(),
    externalSource:  text('externalSource'),
    guestId:         text('guestId').notNull(),
    roomId:          text('roomId').notNull(),
    checkIn:         timestamp('checkIn').notNull(),
    checkOut:        timestamp('checkOut').notNull(),
    status:          text('status').notNull().default('Confirmed'),
    totalPrice:      decimal('totalPrice', { precision: 10, scale: 2 }).notNull(),
    source:          text('source').notNull().default('Direct'),
    propensityScore: doublePrecision('propensityScore'),
    services:        text('services').notNull().default('[]'),
    lastNotifiedAt:  timestamp('lastNotifiedAt'),
    lastOfferSent:   text('lastOfferSent'),
    createdAt:       timestamp('createdAt').notNull().defaultNow(),
    updatedAt:       timestamp('updatedAt').notNull().defaultNow(),
});

export const transactions = pgTable('Transaction', {
    id:          text('id').primaryKey(),
    bookingId:   text('bookingId').notNull(),
    amount:      decimal('amount', { precision: 10, scale: 2 }).notNull(),
    category:    text('category').notNull(),
    description: text('description'),
    timestamp:   timestamp('timestamp').notNull().defaultNow(),
});

export const reviews = pgTable('Review', {
    id:        text('id').primaryKey(),
    source:    text('source').notNull(),
    rating:    integer('rating').notNull(),
    title:     text('title'),
    comment:   text('comment').notNull(),
    guestName: text('guestName'),
    date:      timestamp('date').notNull(),
    sentiment: text('sentiment'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const competitorRates = pgTable('CompetitorRate', {
    id:             text('id').primaryKey(),
    competitorName: text('competitorName').notNull(),
    date:           timestamp('date').notNull(),
    rate:           decimal('rate', { precision: 10, scale: 2 }).notNull(),
    roomType:       text('roomType'),
    createdAt:      timestamp('createdAt').notNull().defaultNow(),
});

export const localEvents = pgTable('LocalEvent', {
    id:          text('id').primaryKey(),
    externalId:  text('externalId').unique(),
    title:       text('title').notNull(),
    description: text('description'),
    startDate:   timestamp('startDate').notNull(),
    endDate:     timestamp('endDate').notNull(),
    category:    text('category').notNull(),
    impactScore: doublePrecision('impactScore'),
    createdAt:   timestamp('createdAt').notNull().defaultNow(),
});

export const milestones = pgTable('Milestone', {
    id:        text('id').primaryKey(),
    phase:     text('phase').notNull(),
    title:     text('title').notNull(),
    status:    text('status').notNull(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
});

export const roomTypes = pgTable('RoomType', {
    id:          text('id').primaryKey(),
    name:        text('name').notNull().unique(),
    description: text('description'),
    basePrice:   decimal('basePrice', { precision: 10, scale: 2 }).notNull(),
    capacity:    integer('capacity').notNull().default(2),
    updatedAt:   timestamp('updatedAt').notNull().defaultNow(),
});

export const propertyServices = pgTable('PropertyService', {
    id:          text('id').primaryKey(),
    name:        text('name').notNull().unique(),
    category:    text('category').notNull(), // 'F&B', 'Wellness', 'Transport', etc
    price:       decimal('price', { precision: 10, scale: 2 }).notNull(),
    description: text('description'),
    isActive:    integer('isActive').notNull().default(1),
    updatedAt:   timestamp('updatedAt').notNull().defaultNow(),
});

export const chatMessages = pgTable('ChatMessage', {
    id:        text('id').primaryKey(),
    guestId:   text('guestId').notNull(),
    role:      text('role').notNull(), // 'user' or 'ai'
    content:   text('content').notNull(),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
});
