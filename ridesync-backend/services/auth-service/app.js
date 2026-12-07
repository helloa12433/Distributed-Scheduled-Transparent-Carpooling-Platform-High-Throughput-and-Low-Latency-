
const express = require("express");
const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
    res.status(200).json({
        service: "auth-service",
        status: "running"
    });
});

app.use("/api/auth", authRoutes);

module.exports = app;
