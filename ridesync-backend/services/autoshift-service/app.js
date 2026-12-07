const express = require("express");
const cors = require("cors");
const autoShiftRoutes = require("./routes/autoshift.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        service: "AutoShift Service",
        status: "Running"
    });
});

app.use("/api/autoshift", autoShiftRoutes);

module.exports = app;