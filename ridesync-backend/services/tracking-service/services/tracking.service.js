const locationStore = require("../redis/location");

const updateLocation = async (rideId, location) => {
  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);

  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new Error("Invalid latitude");
  }

  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error("Invalid longitude");
  }

  return locationStore.saveLocation(rideId, {
    latitude,
    longitude
  });
};

const getRideLocation = async (rideId) => {
  const location = await locationStore.getLocation(rideId);

  if (!location) {
    throw new Error("Location not found");
  }

  return location;
};

const removeRideLocation = async (rideId) => {
  await locationStore.deleteLocation(rideId);
};

module.exports = {
  updateLocation,
  getRideLocation,
  removeRideLocation
};