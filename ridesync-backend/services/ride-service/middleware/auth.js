const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Authentication token required"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

function allowDriver(req, res, next) {
    if (req.user.role !== "DRIVER") {
        return res.status(403).json({
            message: "Only drivers can perform this action"
        });
    }

    next();
}

module.exports = { verifyToken, allowDriver };