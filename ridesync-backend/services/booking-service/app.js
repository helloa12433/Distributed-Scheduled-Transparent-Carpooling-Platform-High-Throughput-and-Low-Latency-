const express = require("express");
const bookingRoutes = require("./routes/booking.routes");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "Booking Service",
    status: "Running"
  });
});

app.use("/api/bookings", bookingRoutes);

module.exports = app;