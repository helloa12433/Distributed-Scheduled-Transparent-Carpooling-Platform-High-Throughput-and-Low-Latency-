const express = require("express");
const cors = require("cors");
const trackingRoutes = require("./routes/tracking.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "Tracking Service",
    status: "Running"
  });
});

app.use("/api/tracking", trackingRoutes);

module.exports = app;