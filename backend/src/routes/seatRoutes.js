
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createSeats,
  getSeats,
  holdSeat,
  releaseSeat
} from "../controllers/seatController.js";

const router = express.Router();

router.post("/", protect, createSeats);
router.get("/:eventId", getSeats);
router.post("/hold", protect, holdSeat);
router.patch("/release/:seatId", protect, releaseSeat);

export default router;
