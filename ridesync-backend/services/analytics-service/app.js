const express = require("express");
const cors = require("cors");
const analyticsRoutes = require("./routes/analytics.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        service: "Analytics Service",
        status: "Running"
    });
});

app.use("/api/analytics", analyticsRoutes);

module.exports = app;