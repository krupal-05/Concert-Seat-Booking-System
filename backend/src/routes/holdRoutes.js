
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { createHold } from "../controllers/holdController.js";

const router = express.Router();

router.post("/", protect, createHold);

export default router;
