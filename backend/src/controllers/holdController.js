
import { randomUUID } from "crypto";
import Seat from "../models/Seat.js";

export const createHold = async (req, res) => {
  try {
    const { seatId, userId } = req.body;

    if (!seatId || !userId) {
      return res.status(400).json({
        success: false,
        message: "seatId and userId are required"
      });
    }

    const holdId = randomUUID();
    const holdExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    const seat = await Seat.findOneAndUpdate(
      {
        _id: seatId,
        status: "AVAILABLE"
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
        new: true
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
