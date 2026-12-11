
import express from "express";
import {
  createConcert,
  getConcerts,
  getConcertById
} from "../controllers/concertController.js";

const router = express.Router();

router.post("/", createConcert);
router.get("/", getConcerts);
router.get("/:id", getConcertById);

export default router;
