const express = require("express");
const router = express.Router();

const rideController = require("../controllers/ride.controller");
const { verifyToken, allowDriver } = require("../middleware/auth");

router.post("/", verifyToken, allowDriver, rideController.publishRide);

router.get("/search", rideController.searchRides);

router.get("/my", verifyToken, allowDriver, rideController.getMyRides);

module.exports = router;