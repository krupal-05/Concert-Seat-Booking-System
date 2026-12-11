import mongoose from "mongoose";
import Concert from "../models/Concert.js";
import Seat from "../models/Seat.js";

export const createConcert = async (req, res) => {
  try {
    const {
      title,
      artist,
      venue,
      date,
      saleStartAt,
      image,
      genre,
      description
    } = req.body || {};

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
      ...(image !== undefined ? { image } : {}),
      ...(genre !== undefined ? { genre } : {}),
      ...(description !== undefined ? { description } : {})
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
    const { search, genre, sort } = req.query;
    const filter = { isActive: true };

    if (genre && genre !== "All") {
      filter.genre = genre;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { artist: regex }, { venue: regex }];
    }

    const sortOption =
      sort === "date-desc" ? { date: -1 } : { date: 1 };

    const concerts = await Concert.find(filter).sort(sortOption).lean();

    const concertIds = concerts.map((c) => c._id);
    const now = new Date();
    const seatStats = await Seat.aggregate([
      { $match: { eventId: { $in: concertIds } } },
      {
        $group: {
          _id: "$eventId",
          minPrice: { $min: "$price" },
          maxPrice: { $max: "$price" },
          totalSeats: { $sum: 1 },
          availableSeats: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $eq: ["$status", "AVAILABLE"] },
                    {
                      $and: [
                        { $eq: ["$status", "HELD"] },
                        { $lte: ["$holdExpiresAt", now] }
                      ]
                    }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    const statsMap = new Map(
      seatStats.map((s) => [s._id.toString(), s])
    );

    const enriched = concerts.map((c) => {
      const stats = statsMap.get(c._id.toString());
      return {
        ...c,
        minPrice: stats?.minPrice ?? null,
        maxPrice: stats?.maxPrice ?? null,
        totalSeats: stats?.totalSeats ?? 0,
        availableSeats: stats?.availableSeats ?? 0
      };
    });

    if (sort === "price-asc") {
      enriched.sort((a, b) => (a.minPrice ?? Infinity) - (b.minPrice ?? Infinity));
    } else if (sort === "price-desc") {
      enriched.sort((a, b) => (b.minPrice ?? 0) - (a.minPrice ?? 0));
    }

    return res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched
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

    const concert = await Concert.findById(req.params.id).lean();

    if (!concert) {
      return res.status(404).json({
        success: false,
        message: "Concert not found"
      });
    }

    const now = new Date();
    const [stats] = await Seat.aggregate([
      { $match: { eventId: concert._id } },
      {
        $group: {
          _id: "$eventId",
          minPrice: { $min: "$price" },
          maxPrice: { $max: "$price" },
          totalSeats: { $sum: 1 },
          availableSeats: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $eq: ["$status", "AVAILABLE"] },
                    {
                      $and: [
                        { $eq: ["$status", "HELD"] },
                        { $lte: ["$holdExpiresAt", now] }
                      ]
                    }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      data: {
        ...concert,
        minPrice: stats?.minPrice ?? null,
        maxPrice: stats?.maxPrice ?? null,
        totalSeats: stats?.totalSeats ?? 0,
        availableSeats: stats?.availableSeats ?? 0
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
