const express = require("express");
const cors = require("cors");
const routes = require("./routes");

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN || "*"
}));

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        service: "RideSync API Gateway",
        status: "Running"
    });
});

app.use(routes);

module.exports = app;