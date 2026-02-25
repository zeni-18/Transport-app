import { Router } from 'express';
import { createBooking, getBookings, updateBookingStatus } from '../controllers/booking.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.post('/', createBooking);
router.get('/', getBookings);
router.patch('/:id', updateBookingStatus);

export default router;
