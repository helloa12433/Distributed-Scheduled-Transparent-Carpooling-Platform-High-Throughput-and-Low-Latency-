const express = require("express");
const pricingRoutes = require("./routes/pricing.routes");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "Pricing Service",
    status: "Running"
  });
});

app.use("/api/pricing", pricingRoutes);

module.exports = app;