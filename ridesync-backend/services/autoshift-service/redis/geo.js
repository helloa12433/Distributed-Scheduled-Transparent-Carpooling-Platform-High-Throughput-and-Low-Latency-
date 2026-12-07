const { redis } = require("./client");

const GEO_KEY = "autoshift:available-rides";

const addRideLocation = async (rideId, latitude, longitude) => {
    await redis.geoAdd(GEO_KEY, {
        longitude,
        latitude,
        member: String(rideId)
    });

    return true;
};

const findNearbyRides = async (latitude, longitude, radiusKm) => {
    const results = await redis.geoSearch(
        GEO_KEY,
        {
            longitude,
            latitude
        },
        {
            radius: radiusKm,
            unit: "km"
        },
        {
            SORT: "ASC",
            WITHDIST: true
        }
    );

    return results.map((ride) => ({
        rideId: ride.member,
        distanceKm: Number(ride.distance)
    }));
};

const removeRideLocation = async (rideId) => {
    await redis.zRem(GEO_KEY, String(rideId));
};

module.exports = {
    addRideLocation,
    findNearbyRides,
    removeRideLocation
};