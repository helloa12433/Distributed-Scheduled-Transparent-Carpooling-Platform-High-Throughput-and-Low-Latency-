const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const authenticate = require("../middleware/auth");

const router = express.Router();

const registerProxy = (prefix, target, isProtected = true) => {
    const proxy = createProxyMiddleware({
        target,
        changeOrigin: true,
        on: {
            error: (error, req, res) => {
                if (!res.headersSent) {
                    res.status(502).json({
                        success: false,
                        message: "Service temporarily unavailable"
                    });
                }
            }
        }
    });

    const forwardRequest = (req, res, next) => {
        const suffix = req.url === "/" ? "" : req.url;
        req.url = prefix + suffix;
        proxy(req, res, next);
    };

    if (isProtected) {
        router.use(prefix, authenticate, forwardRequest);
    } else {
        router.use(prefix, forwardRequest);
    }
};

// Auth Service: public register and login
registerProxy(
    "/api/auth/register",
    process.env.AUTH_SERVICE_URL,
    false
);

registerProxy(
    "/api/auth/login",
    process.env.AUTH_SERVICE_URL,
    false
);

// Auth Service: protected profile
registerProxy(
    "/api/auth/me",
    process.env.AUTH_SERVICE_URL
);

// Ride Service
registerProxy("/api/profile", process.env.RIDE_SERVICE_URL);
registerProxy("/api/vehicles", process.env.RIDE_SERVICE_URL);
registerProxy("/api/rides", process.env.RIDE_SERVICE_URL);

// Booking Service
registerProxy("/api/bookings", process.env.BOOKING_SERVICE_URL);

// Pricing Service
registerProxy("/api/pricing", process.env.PRICING_SERVICE_URL);

// Payment Service
registerProxy("/api/payments", process.env.PAYMENT_SERVICE_URL);

// Tracking Service
registerProxy("/api/tracking", process.env.TRACKING_SERVICE_URL);

// AutoShift Service
registerProxy("/api/autoshift", process.env.AUTOSHIFT_SERVICE_URL);

// Analytics Service
registerProxy("/api/analytics", process.env.ANALYTICS_SERVICE_URL);

module.exports = router;