
import mongoose from "mongoose";
import { randomUUID } from "crypto";
import Seat from "../models/Seat.js";

export const getSeats = async (req, res) => {
  try {
    const { eventId } = req.params;

    if (!mongoose.isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: "Valid eventId is required"
      });
    }

    const now = new Date();
    await Seat.updateMany(
      {
        eventId,
        status: "HELD",
        holdExpiresAt: { $lte: now }
      },
      {
        $set: {
          status: "AVAILABLE",
          heldBy: null,
          holdId: null,
          holdExpiresAt: null
        }
      }
    );

    const seats = await Seat.find({
      eventId
    }).select("-__v");

    res.status(200).json({
      success: true,
      seats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const holdSeat = async (req, res) => {
  try {
    const { seatId, userId } = req.body || {};

    if (
      !mongoose.isValidObjectId(seatId) ||
      !mongoose.isValidObjectId(userId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid seatId and userId are required"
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
        message: "Seat is unavailable. Someone else may have reserved it."
      });
    }

    res.status(200).json({
      success: true,
      message: "Seat held successfully for 5 minutes",
      seat
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const releaseSeat = async (req, res) => {
  try {
    const { holdId, userId } = req.body || {};

    if (
      !mongoose.isValidObjectId(req.params.seatId) ||
      !mongoose.isValidObjectId(userId) ||
      !holdId
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid seatId, holdId, and userId are required"
      });
    }

    const seat = await Seat.findOneAndUpdate(
      {
        _id: req.params.seatId,
        status: "HELD",
        holdId,
        heldBy: userId,
        holdExpiresAt: { $gt: new Date() }
      },
      {
        $set: {
          status: "AVAILABLE",
          heldBy: null,
          holdId: null,
          holdExpiresAt: null
        }
      },
      { new: true }
    );

    if (!seat) {
      return res.status(409).json({
        success: false,
        message: "Hold is invalid or has expired"
      });
    }

    res.status(200).json({
      success: true,
      message: "Seat released successfully",
      seat
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
