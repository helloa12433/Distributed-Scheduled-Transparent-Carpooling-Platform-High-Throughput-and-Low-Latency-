const vehicleService = require("../services/vehicle.service");

async function addVehicle(req, res) {
    try {
        const { vehicleName, vehicleType } = req.body;

        if (!vehicleName || !vehicleType) {
            return res.status(400).json({
                message: "Vehicle name and type are required"
            });
        }

        const vehicle = await vehicleService.addVehicle(
            req.user.id,
            vehicleName.trim(),
            vehicleType.trim()
        );

        res.status(201).json({
            message: "Vehicle added successfully",
            vehicle
        });
    } catch (error) {
        res.status(error.message === "Create driver profile first" ? 400 : 500)
            .json({ message: error.message });
    }
}

async function getVehicles(req, res) {
    try {
        const vehicles = await vehicleService.getVehicles(req.user.id);

        res.status(200).json({ vehicles });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch vehicles"
        });
    }
}

module.exports = { addVehicle, getVehicles };