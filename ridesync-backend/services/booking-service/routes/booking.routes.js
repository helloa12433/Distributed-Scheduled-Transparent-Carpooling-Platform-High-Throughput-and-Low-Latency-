const express = require("express");
const jwt = require("jsonwebtoken");
const controller = require("../controllers/booking.controller");

const router = express.Router();

const authenticate = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token required"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.id || decoded.userId,
      role: decoded.role
    };

    if (!req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload"
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};

const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: "You are not allowed to perform this action"
    });
  }

  next();
};

router.post("/", authenticate, allowRoles("PASSENGER"), controller.createBooking);
router.get("/my", authenticate, controller.getMyBookings);

router.patch("/:id/accept", authenticate, allowRoles("DRIVER"), controller.acceptBooking);
router.patch("/:id/reject", authenticate, allowRoles("DRIVER"), controller.rejectBooking);
router.patch("/:id/cancel", authenticate, allowRoles("PASSENGER"), controller.cancelBooking);

module.exports = router;