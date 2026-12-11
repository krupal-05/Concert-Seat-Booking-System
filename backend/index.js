
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./src/config/db.js";
import holdRoutes from "./src/routes/holdRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import concertRoutes from "./src/routes/concertRoutes.js";
import seatRoutes from "./src/routes/seatRoutes.js";
import bookingRoutes from "./src/routes/bookingRoutes.js";


const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ConcertX API is running"
  });
});

app.use("/api/holds", holdRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/concerts", concertRoutes);
app.use("/api/seats", seatRoutes);
app.use("/api/bookings", bookingRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload"
    });
  }
  return res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error"
  });
});


const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`ConcertX server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
