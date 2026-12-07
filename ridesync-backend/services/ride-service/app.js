const express = require("express");

const profileRoutes = require("./routes/profile.routes");
const vehicleRoutes = require("./routes/vehicle.routes");
const rideRoutes = require("./routes/ride.routes");
const internalRoutes = require("./routes/internal.routes");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
    res.status(200).json({
        service: "ride-service",
        status: "running"
    });
});

app.use("/api/profile", profileRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/rides", rideRoutes);

app.use("/internal/rides", internalRoutes);

module.exports = app;