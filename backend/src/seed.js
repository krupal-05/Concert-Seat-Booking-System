import "dotenv/config";
import mongoose from "mongoose";
import Concert from "./models/Concert.js";
import Seat from "./models/Seat.js";

const concertsData = [
  {
    title: "Neon Horizon World Tour",
    artist: "The Midnight Echo",
    venue: "Madison Square Garden, New York",
    date: new Date("2027-03-18T20:00:00Z"),
    saleStartAt: new Date("2026-12-01T10:00:00Z"),
    genre: "Synthwave / Electronic",
    image:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1600&q=80",
    description:
      "An immersive audiovisual synthwave arena experience featuring laser choreography, live analog synths, and greatest hits."
  },
  {
    title: "Afterglow Stadium Experience",
    artist: "Aria Vance",
    venue: "O2 Arena, London",
    date: new Date("2027-04-05T19:30:00Z"),
    saleStartAt: new Date("2026-12-01T10:00:00Z"),
    genre: "Pop / R&B",
    image:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1600&q=80",
    description:
      "Global pop sensation Aria Vance brings the Afterglow tour to London with a 360-degree stage and full live band."
  },
  {
    title: "Crimson Voltage Live",
    artist: "Kairo & The Static",
    venue: "Kia Forum, Los Angeles",
    date: new Date("2027-04-22T20:30:00Z"),
    saleStartAt: new Date("2026-12-05T10:00:00Z"),
    genre: "Alternative Rock",
    image:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1600&q=80",
    description:
      "High-voltage alternative rock performance with pyrotechnics, guest appearances, and tracks from their chart-topping album."
  },
  {
    title: "Velvet Frequencies",
    artist: "Solstice Collective",
    venue: "Red Rocks Amphitheatre, Colorado",
    date: new Date("2027-05-14T19:00:00Z"),
    saleStartAt: new Date("2026-12-10T10:00:00Z"),
    genre: "Indie / Soul",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80",
    description:
      "An unforgettable open-air evening under the stars blending neo-soul harmonies with cinematic indie orchestration."
  },
  {
    title: "Hyperion Bass Odyssey",
    artist: "DJ Nova & Pulse",
    venue: "Ziggo Dome, Amsterdam",
    date: new Date("2027-06-02T21:00:00Z"),
    saleStartAt: new Date("2026-12-12T10:00:00Z"),
    genre: "Electronic / EDM",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=80",
    description:
      "Next-generation electronic music festival night with spatial surround sound and synchronized LED monoliths."
  },
  {
    title: "Midnight Jazz & Symphony",
    artist: "Marcus Sterling Quartet",
    venue: "Royal Albert Hall, London",
    date: new Date("2027-06-19T19:30:00Z"),
    saleStartAt: new Date("2026-12-15T10:00:00Z"),
    genre: "Jazz / Acoustic",
    image:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1600&q=80",
    description:
      "Intimate symphonic jazz showcase combining timeless standards with contemporary improvisational arrangements."
  }
];

const buildSeatsForConcert = (eventId, baseOffset = 0) => {
  const seats = [];
  const sections = [
    { name: "VIP", rows: ["A", "B"], cols: 8, price: 240 + baseOffset },
    { name: "Premium", rows: ["C", "D", "E"], cols: 10, price: 145 + baseOffset },
    { name: "Regular", rows: ["F", "G", "H"], cols: 10, price: 75 + baseOffset }
  ];

  for (const sec of sections) {
    for (const row of sec.rows) {
      for (let col = 1; col <= sec.cols; col++) {
        const seatNumber = `${row}${col}`;
        let status = "AVAILABLE";
        if ((row === "A" && (col === 4 || col === 5)) || (row === "C" && col === 6)) {
          status = "BOOKED";
        } else if (row === "H" && col === 10) {
          status = "BLOCKED";
        }
        seats.push({
          eventId,
          seatNumber,
          section: sec.name,
          price: sec.price,
          status
        });
      }
    }
  }
  return seats;
};

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    const existingCount = await Concert.countDocuments();
    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} concerts. Skipping seed.`);
      await mongoose.disconnect();
      return;
    }

    const createdConcerts = await Concert.insertMany(concertsData);
    console.log(`Inserted ${createdConcerts.length} concerts.`);

    const allSeats = [];
    createdConcerts.forEach((concert, idx) => {
      allSeats.push(...buildSeatsForConcert(concert._id, idx * 10));
    });

    await Seat.insertMany(allSeats);
    console.log(`Inserted ${allSeats.length} seats across ${createdConcerts.length} concerts.`);

    await mongoose.disconnect();
    console.log("Seeding completed.");
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
};

seed();
