const trackingService = require("../services/tracking.service");

const updateLocation = async (req, res) => {
    try {
        const location = await trackingService.updateLocation(
            req.params.rideId,
            req.body
        );

        req.app
            .get("io")
            .to(`ride:${req.params.rideId}`)
            .emit("location:updated", location);

        res.status(200).json({
            success: true,
            message: "Location updated successfully",
            data: location
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getLocation = async (req, res) => {
    try {
        const location = await trackingService.getRideLocation(
            req.params.rideId
        );

        res.status(200).json({
            success: true,
            data: location
        });
    } catch (error) {
        res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    updateLocation,
    getLocation
};