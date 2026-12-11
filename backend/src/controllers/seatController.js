import mongoose from "mongoose";
import { randomUUID } from "crypto";
import Seat from "../models/Seat.js";
import Concert from "../models/Concert.js";

export const createSeats = async (req, res) => {
  try {
    const { eventId, seats } = req.body || {};

    if (!mongoose.isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: "Valid eventId is required"
      });
    }

    if (!Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({
        success: false,
        message: "seats array is required"
      });
    }

    const concert = await Concert.findById(eventId);
    if (!concert) {
      return res.status(404).json({
        success: false,
        message: "Concert not found"
      });
    }

    const docs = seats.map((s) => ({
      eventId,
      seatNumber: s.seatNumber,
      section: s.section || "Regular",
      price: s.price,
      status: s.status || "AVAILABLE"
    }));

    const created = await Seat.insertMany(docs, { ordered: true });

    return res.status(201).json({
      success: true,
      message: `${created.length} seats created successfully`,
      count: created.length,
      data: created
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "One or more seat numbers already exist for this concert"
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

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

    const seats = await Seat.find({ eventId })
      .select("-__v")
      .sort({ section: 1, seatNumber: 1 });

    return res.status(200).json({
      success: true,
      count: seats.length,
      data: seats,
      seats
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const holdSeat = async (req, res) => {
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
        message: "Seat is unavailable. Someone else may have reserved it."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Seat held successfully for 5 minutes",
      data: seat,
      seat
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const releaseSeat = async (req, res) => {
  try {
    const { holdId, userId: bodyUserId } = req.body || {};
    const userId = req.user.id;

    if (bodyUserId && String(bodyUserId) !== userId) {
      return res.status(403).json({
        success: false,
        message: "Cannot release another user's seat hold"
      });
    }

    if (!mongoose.isValidObjectId(req.params.seatId) || !holdId) {
      return res.status(400).json({
        success: false,
        message: "Valid seatId and holdId are required"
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

    return res.status(200).json({
      success: true,
      message: "Seat released successfully",
      data: seat,
      seat
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
