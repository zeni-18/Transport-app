import type { Request, Response } from 'express';
import prisma from '../utils/prisma.js';
import type { AuthRequest } from '../middleware/auth.js';

export const createBooking = async (req: AuthRequest, res: Response) => {
    try {
        const {
            pickupAddress, pickupLat, pickupLng,
            dropAddress, dropLat, dropLng,
            loadType, weight, scheduledAt, fare
        } = req.body;

        const booking = await prisma.booking.create({
            data: {
                customerId: req.user?.userId as string,
                pickupAddress, pickupLat, pickupLng,
                dropAddress, dropLat, dropLng,
                loadType, weight,
                scheduledAt: new Date(scheduledAt).toISOString(),
                fare,
                status: 'PENDING',
            },
        });

        res.status(201).json(booking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getBookings = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId as string;
        const role = req.user?.role;

        let bookings;
        if (role === 'CUSTOMER') {
            bookings = await prisma.booking.findMany({ where: { customerId: userId }, include: { driver: true } });
        } else if (role === 'DRIVER') {
            const profile = await prisma.driverProfile.findUnique({ where: { userId } });
            bookings = await prisma.booking.findMany({ where: { driverId: profile?.id }, include: { customer: true } });
        } else {
            bookings = await prisma.booking.findMany({ include: { customer: true, driver: true } });
        }

        res.json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateBookingStatus = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const booking = await prisma.booking.update({
            where: { id },
            data: { status },
        });

        res.json(booking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
