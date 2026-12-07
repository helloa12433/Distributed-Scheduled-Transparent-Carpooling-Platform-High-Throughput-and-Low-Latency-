const autoShiftService = require("../services/autoshift.service");

const addRideLocation = async (req, res) => {
    try {
        const { rideId, latitude, longitude } = req.body;

        const ride = await autoShiftService.addRide(
            rideId,
            Number(latitude),
            Number(longitude)
        );

        res.status(200).json({
            success: true,
            message: "Ride location indexed successfully",
            data: ride
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const findAlternatives = async (req, res) => {
    try {
        const { rideId, latitude, longitude, radiusKm } = req.body;

        const result = await autoShiftService.findAlternatives(
            rideId,
            Number(latitude),
            Number(longitude),
            radiusKm === undefined ? 5 : Number(radiusKm)
        );

        res.status(200).json({
            success: true,
            message: "Nearby alternative rides found",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const removeRide = async (req, res) => {
    try {
        await autoShiftService.removeRide(req.params.rideId);

        res.status(200).json({
            success: true,
            message: "Ride removed from GEO index"
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    addRideLocation,
    findAlternatives,
    removeRide
};