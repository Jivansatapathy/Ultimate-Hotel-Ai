import { Request, Response, NextFunction } from 'express';
import { db } from '../db.js';
import { roomTypes, propertyServices } from '../schema.js';
import { eq, desc } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

// ── Room Types ──

export const getRoomTypes = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const types = await db.select().from(roomTypes).orderBy(desc(roomTypes.updatedAt));
        res.json(types);
    } catch (error) {
        next(error);
    }
};

export const upsertRoomType = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id, name, description, basePrice, capacity } = req.body;
        
        if (id) {
            await db.update(roomTypes)
                .set({ name, description, basePrice, capacity, updatedAt: new Date() })
                .where(eq(roomTypes.id, id));
            const [updated] = await db.select().from(roomTypes).where(eq(roomTypes.id, id));
            return res.json(updated);
        } else {
            const newId = uuidv4();
            await db.insert(roomTypes).values({
                id: newId,
                name,
                description,
                basePrice,
                capacity: capacity || 2,
                updatedAt: new Date()
            });
            const [created] = await db.select().from(roomTypes).where(eq(roomTypes.id, newId));
            return res.status(201).json(created);
        }
    } catch (error) {
        next(error);
    }
};

export const deleteRoomType = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        await db.delete(roomTypes).where(eq(roomTypes.id, id));
        res.json({ success: true });
    } catch (error) {
        next(error);
    }
};

// ── Ancillary Services ──

export const getPropertyServices = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const services = await db.select().from(propertyServices).orderBy(desc(propertyServices.updatedAt));
        res.json(services);
    } catch (error) {
        next(error);
    }
};

export const upsertPropertyService = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id, name, category, price, description, isActive } = req.body;
        
        if (id) {
            await db.update(propertyServices)
                .set({ name, category, price, description, isActive, updatedAt: new Date() })
                .where(eq(propertyServices.id, id));
            const [updated] = await db.select().from(propertyServices).where(eq(propertyServices.id, id));
            return res.json(updated);
        } else {
            const newId = uuidv4();
            await db.insert(propertyServices).values({
                id: newId,
                name,
                category,
                price,
                description,
                isActive: isActive ?? 1,
                updatedAt: new Date()
            });
            const [created] = await db.select().from(propertyServices).where(eq(propertyServices.id, newId));
            return res.status(201).json(created);
        }
    } catch (error) {
        next(error);
    }
};

export const deletePropertyService = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        await db.delete(propertyServices).where(eq(propertyServices.id, id));
        res.json({ success: true });
    } catch (error) {
        next(error);
    }
};
