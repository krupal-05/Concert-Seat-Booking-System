
import mongoose from "mongoose";

const seatSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Concert",
      required: true
    },
    seatNumber: {
      type: String,
      required: true
    },
    section: {
      type: String,
      default: "Regular"
    },
    price: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ["AVAILABLE", "HELD", "BOOKED", "BLOCKED"],
      default: "AVAILABLE"
    },
    heldBy: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    holdId: {
      type: String,
      default: null
    },
    holdExpiresAt: {
      type: Date,
      default: null
    },
    bookedBy: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    }
  },
  { timestamps: true }
);

seatSchema.index(
  { eventId: 1, seatNumber: 1 },
  { unique: true }
);

export default mongoose.model("Seat", seatSchema);
