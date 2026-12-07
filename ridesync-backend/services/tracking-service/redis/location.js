const { redis } = require("./client");

const saveLocation = async (rideId, location) => {
  const key = `tracking:ride:${rideId}:location`;

  const data = {
    rideId: Number(rideId),
    latitude: Number(location.latitude),
    longitude: Number(location.longitude),
    updatedAt: new Date().toISOString()
  };

  await redis.set(key, JSON.stringify(data), {
    EX: 3600
  });

  return data;
};

const getLocation = async (rideId) => {
  const key = `tracking:ride:${rideId}:location`;

  const data = await redis.get(key);

  return data ? JSON.parse(data) : null;
};

const deleteLocation = async (rideId) => {
  await redis.del(`tracking:ride:${rideId}:location`);
};

module.exports = {
  saveLocation,
  getLocation,
  deleteLocation
};