import mongoose from "mongoose";
import { randomBytes } from "crypto";
import Booking from "../models/Booking.js";
import Concert from "../models/Concert.js";
import Seat from "../models/Seat.js";

const generateBookingReference = () => {
  const code = randomBytes(4).toString("hex").toUpperCase();
  return `CX-${code}`;
};

export const createBooking = async (req, res) => {
  const userId = req.user.id;
  const { eventId, items } = req.body || {};

  if (!mongoose.isValidObjectId(eventId)) {
    return res.status(400).json({
      success: false,
      message: "Valid eventId is required"
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "At least one held seat item is required"
    });
  }

  for (const item of items) {
    if (!item || !mongoose.isValidObjectId(item.seatId) || !item.holdId) {
      return res.status(400).json({
        success: false,
        message: "Each item must include a valid seatId and holdId"
      });
    }
  }

  // Deduplicate seatIds in the request
  const uniqueSeatIds = new Set(items.map((i) => String(i.seatId)));
  if (uniqueSeatIds.size !== items.length) {
    return res.status(400).json({
      success: false,
      message: "Duplicate seats in booking request"
    });
  }

  const concert = await Concert.findById(eventId);
  if (!concert) {
    return res.status(404).json({
      success: false,
      message: "Concert not found"
    });
  }

  const now = new Date();
  const bookedSnapshots = [];

  try {
    // Atomically transition each held seat to BOOKED only if still held by this user & holdId & unexpired
    for (const item of items) {
      const seat = await Seat.findOneAndUpdate(
        {
          _id: item.seatId,
          eventId,
          status: "HELD",
          heldBy: userId,
          holdId: item.holdId,
          holdExpiresAt: { $gt: now }
        },
        {
          $set: {
            status: "BOOKED",
            bookedBy: userId,
            heldBy: null,
            holdId: null,
            holdExpiresAt: null
          }
        },
        { new: false }
      );

      if (!seat) {
        // Rollback any seats already transitioned in this request
        for (const snap of bookedSnapshots) {
          await Seat.findByIdAndUpdate(snap._id, {
            $set: {
              status: "HELD",
              heldBy: snap.heldBy,
              holdId: snap.holdId,
              holdExpiresAt: snap.holdExpiresAt,
              bookedBy: null
            }
          });
        }

        return res.status(409).json({
          success: false,
          message:
            "One or more seats are no longer held by you, have expired, or were already booked."
        });
      }

      bookedSnapshots.push(seat);
    }

    const bookingSeats = bookedSnapshots.map((seat) => ({
      seatId: seat._id,
      seatNumber: seat.seatNumber,
      section: seat.section,
      price: seat.price
    }));

    const totalAmount = bookingSeats.reduce((sum, s) => sum + s.price, 0);

    const booking = await Booking.create({
      bookingReference: generateBookingReference(),
      userId,
      eventId,
      seats: bookingSeats,
      totalAmount,
      status: "CONFIRMED"
    });

    const populated = await Booking.findById(booking._id).populate(
      "eventId",
      "title artist venue date image genre"
    );

    return res.status(201).json({
      success: true,
      message: "Booking confirmed successfully",
      data: populated
    });
  } catch (error) {
    // Rollback seats if Booking.create fails
    for (const snap of bookedSnapshots) {
      await Seat.findByIdAndUpdate(snap._id, {
        $set: {
          status: "HELD",
          heldBy: snap.heldBy,
          holdId: snap.holdId,
          holdExpiresAt: snap.holdExpiresAt,
          bookedBy: null
        }
      }).catch(() => {});
    }

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id })
      .populate("eventId", "title artist venue date image genre")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const query = mongoose.isValidObjectId(id)
      ? { _id: id }
      : { bookingReference: id };

    const booking = await Booking.findOne(query).populate(
      "eventId",
      "title artist venue date image genre"
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    if (booking.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this booking"
      });
    }

    return res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
