
import express from "express";
import {
  getSeats,
  holdSeat,
  releaseSeat
} from "../controllers/seatController.js";

const router = express.Router();

router.get("/:eventId", getSeats);
router.post("/hold", holdSeat);
router.patch("/release/:seatId", releaseSeat);

export default router;
