const express = require("express");
const router = express.Router();

const controller = require("../controllers/payment.controller");

router.post("/", controller.createPayment);
router.get("/booking/:bookingId", controller.getBookingPayments);
router.get("/:id", controller.getPayment);

module.exports = router;