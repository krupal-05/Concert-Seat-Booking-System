import mongoose from "mongoose";
import { randomUUID } from "crypto";
import Seat from "../models/Seat.js";

export const createHold = async (req, res) => {
  try {
    const { seatId, userId: bodyUserId } = req.body || {};
    const userId = req.user.id;

    if (bodyUserId && String(bodyUserId) !== userId) {
      return res.status(403).json({
        success: false,
        message: "Cannot hold a seat on behalf of another user"
      });
    }

    if (!mongoose.isValidObjectId(seatId)) {
      return res.status(400).json({
        success: false,
        message: "Valid seatId is required"
      });
    }

    const now = new Date();
    const holdId = randomUUID();
    const holdExpiresAt = new Date(now.getTime() + 5 * 60 * 1000);

    const seat = await Seat.findOneAndUpdate(
      {
        _id: seatId,
        $or: [
          { status: "AVAILABLE" },
          {
            status: "HELD",
            holdExpiresAt: { $lte: now }
          }
        ]
      },
      {
        $set: {
          status: "HELD",
          heldBy: userId,
          holdId,
          holdExpiresAt
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!seat) {
      return res.status(409).json({
        success: false,
        message: "Seat is already reserved or unavailable"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Seat held successfully for 5 minutes",
      data: seat
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
