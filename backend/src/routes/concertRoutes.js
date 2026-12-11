
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createConcert,
  getConcerts,
  getConcertById
} from "../controllers/concertController.js";

const router = express.Router();

router.post("/", protect, createConcert);
router.get("/", getConcerts);
router.get("/:id", getConcertById);

export default router;
