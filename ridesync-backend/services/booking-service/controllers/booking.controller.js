const bookingService = require("../services/booking.service");

const createBooking = async (req, res) => {
  try {
    const booking = await bookingService.createBooking(
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getMyBookings(req.user.id);

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const acceptBooking = async (req, res) => {
  try {
    const booking = await bookingService.acceptBooking(
      req.params.id,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Booking accepted. Payment is pending.",
      data: booking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const rejectBooking = async (req, res) => {
  try {
    const booking = await bookingService.rejectBooking(
      req.params.id,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Booking rejected",
      data: booking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await bookingService.cancelBooking(
      req.params.id,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled",
      data: booking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  acceptBooking,
  rejectBooking,
  cancelBooking
};