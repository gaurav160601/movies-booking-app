const express = require("express");
const db = require("./config/db");
const movieRoutes = require("./routes/movies.routes");
const showRoutes=require("./routes/shows.routes");
const seatRoutes=require("./routes/seats.routes");
const bookingRoutes = require("./routes/bookings.routes");
const authRoutes=require("./routes/auth.routes");
let app;

try {
  app = express();
  app.use(express.json());
  app.get("/health", async (req, res) => {
    try {
      await db.promise().query("SELECT 1");
      res.status(200).json({ status: "ok" });
    } catch (err) {
      console.error("Health Check Error:", err);
      res.status(500).json({ status: "error" });
    }
  });
  app.use("/api/movies", movieRoutes);
  app.use("/api/shows",showRoutes);
  app.use("/api/seats",seatRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/bookings", bookingRoutes);
  app.use((req, res) => {
    res.status(404).json({ message: "Not Found" });
  });
} catch (err) {
  console.error("App Init Error:", err);
}

module.exports = app;
