const calculateFare = ({ distanceKm, seats }) => {
  const distance = Number(distanceKm);
  const seatCount = Number(seats);
  const rate = Number(process.env.RATE_PER_KM);

  const driverShare = Number(process.env.DRIVER_SHARE);
  const platformShare = Number(process.env.PLATFORM_SHARE);

  if (!Number.isFinite(distance) || distance <= 0) {
    throw new Error("Distance must be greater than zero");
  }

  if (!Number.isInteger(seatCount) || seatCount < 1 || seatCount > 4) {
    throw new Error("Seats must be between 1 and 4");
  }

  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error("Invalid rate per kilometer");
  }

  if (
    !Number.isFinite(driverShare) ||
    !Number.isFinite(platformShare) ||
    driverShare < 0 ||
    platformShare < 0 ||
    Math.abs(driverShare + platformShare - 1) > 0.000001
  ) {
    throw new Error("Invalid revenue sharing configuration");
  }

  const totalFare = Math.round(distance * rate * seatCount * 100) / 100;
  const driverEarning = Math.round(totalFare * driverShare * 100) / 100;
  const platformEarning = Math.round(
    (totalFare - driverEarning) * 100
  ) / 100;

  return {
    distanceKm: distance,
    seats: seatCount,
    ratePerKm: rate,
    totalFare,
    driverEarning,
    platformEarning
  };
};

module.exports = { calculateFare };