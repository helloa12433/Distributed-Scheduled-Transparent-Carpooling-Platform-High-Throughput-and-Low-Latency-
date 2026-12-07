function verifyInternalToken(req, res, next) {
    const authHeader = req.headers.authorization;

    const token = authHeader?.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : "";

    const expectedToken = process.env.INTERNAL_SERVICE_TOKEN?.trim();

    console.log("Internal Auth Debug:", {
        authHeaderPresent: Boolean(authHeader),
        tokenReceived: Boolean(token),
        envTokenLoaded: Boolean(expectedToken),
        tokenMatches: token === expectedToken
    });

    if (!token || !expectedToken || token !== expectedToken) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized internal service request"
        });
    }

    next();
}

module.exports = verifyInternalToken;