const express = require("express");
const jwt = require("jsonwebtoken");
const controller = require("../controllers/tracking.controller");

const router = express.Router();

const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const token = authHeader.split(" ")[1];
        req.user = jwt.verify(token, process.env.JWT_SECRET);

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
            message: "Access denied"
        });
    }

    next();
};

router.post(
    "/:rideId/location",
    authenticate,
    allowRoles("DRIVER"),
    controller.updateLocation
);

router.get(
    "/:rideId/location",
    authenticate,
    controller.getLocation
);

module.exports = router;