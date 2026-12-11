import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createBooking,
  getMyBookings,
  getBookingById
} from "../controllers/bookingController.js";

const router = express.Router();

router.use(protect);

router.post("/", createBooking);
router.get("/", getMyBookings);
router.get("/:id", getBookingById);

export default router;
