const express = require("express");
const router = express.Router();

const internalAuth = require("../middleware/internalAuth");
const rideController = require("../controllers/ride.controller");

router.use(internalAuth);

router.get("/:id", rideController.getInternalRide);

router.post("/:id/reserve", rideController.reserveSeats);

router.post("/:id/release", rideController.releaseSeats);

module.exports = router;