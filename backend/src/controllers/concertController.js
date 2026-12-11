
import mongoose from "mongoose";
import Concert from "../models/Concert.js";

export const createConcert = async (req, res) => {
  try {
    const { title, artist, venue, date, saleStartAt, image } = req.body || {};

    if (!title || !artist || !venue || !date || !saleStartAt) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (Number.isNaN(Date.parse(date)) || Number.isNaN(Date.parse(saleStartAt))) {
      return res.status(400).json({
        success: false,
        message: "Invalid date or saleStartAt format"
      });
    }

    const concert = await Concert.create({
      title,
      artist,
      venue,
      date,
      saleStartAt,
      ...(image !== undefined ? { image } : {})
    });

    return res.status(201).json({
      success: true,
      message: "Concert created successfully",
      data: concert
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getConcerts = async (req, res) => {
  try {
    const concerts = await Concert.find({ isActive: true });

    return res.status(200).json({
      success: true,
      count: concerts.length,
      data: concerts
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getConcertById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid concert ID"
      });
    }

    const concert = await Concert.findById(req.params.id);

    if (!concert) {
      return res.status(404).json({
        success: false,
        message: "Concert not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: concert
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
