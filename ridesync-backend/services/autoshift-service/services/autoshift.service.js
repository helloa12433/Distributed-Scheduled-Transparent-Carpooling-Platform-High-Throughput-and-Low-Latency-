const geo = require("../redis/geo");

const validateCoordinates = (latitude, longitude) => {
    if (
        !Number.isFinite(latitude) ||
        latitude < -90 ||
        latitude > 90
    ) {
        throw new Error("Invalid latitude");
    }

    if (
        !Number.isFinite(longitude) ||
        longitude < -180 ||
        longitude > 180
    ) {
        throw new Error("Invalid longitude");
    }
};

const addRide = async (rideId, latitude, longitude) => {
    if (!rideId || !/^\d+$/.test(String(rideId))) {
        throw new Error("Invalid ride ID");
    }

    validateCoordinates(latitude, longitude);

    await geo.addRideLocation(
        rideId,
        latitude,
        longitude
    );

    return {
        rideId: Number(rideId),
        latitude,
        longitude
    };
};

const findAlternatives = async (
    rideId,
    latitude,
    longitude,
    radiusKm = 5
) => {
    validateCoordinates(latitude, longitude);

    if (!Number.isFinite(radiusKm) || radiusKm < 1 || radiusKm > 10) {
        throw new Error("Radius must be between 1 and 10 km");
    }

    const rides = await geo.findNearbyRides(
        latitude,
        longitude,
        radiusKm
    );

    const alternatives = rides.filter(
        (ride) => ride.rideId !== String(rideId)
    );

    return {
        disruptedRideId: Number(rideId),
        searchRadiusKm: radiusKm,
        totalFound: alternatives.length,
        alternatives
    };
};

const removeRide = async (rideId) => {
    if (!rideId || !/^\d+$/.test(String(rideId))) {
        throw new Error("Invalid ride ID");
    }

    await geo.removeRideLocation(rideId);

    return true;
};

module.exports = {
    addRide,
    findAlternatives,
    removeRide
};