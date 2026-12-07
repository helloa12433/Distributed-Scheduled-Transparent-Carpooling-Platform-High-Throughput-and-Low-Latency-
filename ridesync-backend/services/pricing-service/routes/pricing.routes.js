const express = require("express");
const { calculatePricing } = require("../controllers/pricing.controller");

const router = express.Router();

router.post("/calculate", calculatePricing);

module.exports = router;