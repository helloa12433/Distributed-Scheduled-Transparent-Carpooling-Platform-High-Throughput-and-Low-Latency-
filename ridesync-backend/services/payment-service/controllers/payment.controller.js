const paymentService = require("../services/payment.service");

const createPayment = async (req, res) => {
  try {
    const { bookingId, passengerId, amount, simulateFailure = false } = req.body;

    if (
      !Number.isInteger(Number(bookingId)) ||
      !Number.isInteger(Number(passengerId)) ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      typeof simulateFailure !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid bookingId, passengerId, amount and simulateFailure are required"
      });
    }

    const payment = await paymentService.createPayment({
      bookingId: Number(bookingId),
      passengerId: Number(passengerId),
      amount: Number(amount),
      simulateFailure
    });

    return res.status(201).json({
      success: true,
      message: `Payment ${payment.status.toLowerCase()}`,
      payment
    });
  } catch (error) {
    console.error("Create payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process payment"
    });
  }
};

const getPayment = async (req, res) => {
  try {
    const payment = await paymentService.getPaymentById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found"
      });
    }

    return res.status(200).json({ success: true, payment });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch payment"
    });
  }
};

const getBookingPayments = async (req, res) => {
  try {
    const payments = await paymentService.getPaymentsByBooking(
      req.params.bookingId
    );

    return res.status(200).json({
      success: true,
      payments
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch booking payments"
    });
  }
};

module.exports = {
  createPayment,
  getPayment,
  getBookingPayments
};