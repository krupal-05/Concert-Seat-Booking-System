
import mongoose from "mongoose";

const concertSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    artist: {
      type: String,
      required: true
    },
    venue: {
      type: String,
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    saleStartAt: {
      type: Date,
      required: true
    },
    image: {
      type: String,
      default: ""
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

export default mongoose.model("Concert", concertSchema);
