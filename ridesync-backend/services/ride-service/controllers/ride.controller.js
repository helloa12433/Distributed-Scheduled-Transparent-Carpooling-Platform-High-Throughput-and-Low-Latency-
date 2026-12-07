const rideService = require("../services/ride.service");

async function publishRide(req, res) {
    try {
        const ride = await rideService.publishRide(
            req.user.id,
            req.body
        );

        res.status(201).json({
            message: "Ride published successfully",
            ride
        });
    } catch (error) {
        console.error("Publish ride error:", error);

        const status =
            error.message.includes("not found") ? 404 :
            error.message.includes("Invalid") ||
            error.message.includes("required") ? 400 : 500;

        res.status(status).json({
            message: error.message
        });
    }
}

async function searchRides(req, res) {
    try {
        const { pickup, drop, date, seats } = req.query;

        const rides = await rideService.searchRides(
            pickup,
            drop,
            date,
            Number(seats)
        );

        res.status(200).json({
            count: rides.length,
            rides
        });
    } catch (error) {
        console.error("Search rides error:", error);

        const status =
            error.message.includes("not found") ||
            error.message.includes("required") ||
            error.message.includes("valid") ? 400 : 500;

        res.status(status).json({
            message: error.message
        });
    }
}

async function getMyRides(req, res) {
    try {
        const rides = await rideService.getMyRides(req.user.id);

        res.status(200).json({
            count: rides.length,
            rides
        });
    } catch (error) {
        console.error("Get my rides error:", error);

        res.status(500).json({
            message: "Failed to fetch rides"
        });
    }
}

module.exports = {
    publishRide,
    searchRides,
    getMyRides
};