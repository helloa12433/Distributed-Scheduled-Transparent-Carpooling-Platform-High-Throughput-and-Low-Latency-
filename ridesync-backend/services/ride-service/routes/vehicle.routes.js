const express = require("express");
const router = express.Router();

const vehicleController = require("../controllers/vehicle.controller");
const { verifyToken, allowDriver } = require("../middleware/auth");

router.post("/", verifyToken, allowDriver, vehicleController.addVehicle);
router.get("/", verifyToken, allowDriver, vehicleController.getVehicles);

module.exports = router;