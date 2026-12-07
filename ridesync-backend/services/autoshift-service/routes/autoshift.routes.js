const express = require("express");
const controller = require("../controllers/autoshift.controller");

const router = express.Router();

router.post("/rides/location", controller.addRideLocation);

router.post("/disruptions/search", controller.findAlternatives);

router.delete("/rides/:rideId", controller.removeRide);

module.exports = router;