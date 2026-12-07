const db = require("../config/db");
const { acquireLock, releaseLock } = require("../redis/lock");

const rideServiceUrl = process.env.RIDE_SERVICE_URL;
const internalToken = process.env.INTERNAL_SERVICE_TOKEN;

console.log("Booking Service Internal Auth:", {
    tokenLoaded: Boolean(internalToken),
    tokenLength: internalToken?.length,
    rideServiceUrl
});

const callRideService = async (path, method = "GET", body = null) => {
  const response = await fetch(`${rideServiceUrl}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${internalToken}`
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Ride Service request failed");
  }

  return result.data || result;
};

const withRideLock = async (rideId, callback) => {
  const key = `ride-lock:${rideId}`;
  const token = await acquireLock(key);

  try {
    return await callback();
  } finally {
    await releaseLock(key, token);
  }
};

const createBooking = async (passengerId, data) => {
  const { rideId, seats, bookingType } = data;

  if (!rideId || !seats || !["INSTANT", "REQUEST"].includes(bookingType)) {
    throw new Error("Invalid booking details");
  }

  if (!Number.isInteger(Number(seats)) || seats < 1 || seats > 4) {
    throw new Error("Seats must be between 1 and 4");
  }

  const ride = await callRideService(`/internal/rides/${rideId}`);

  if (Number(ride.driver_user_id) === Number(passengerId)) {
    throw new Error("You cannot book your own ride");
  }

  if (ride.status !== "SCHEDULED") {
    throw new Error("This ride is not available for booking");
  }

  if (bookingType === "REQUEST") {
    const result = await db.query(
      `INSERT INTO bookings
       (ride_id, passenger_id, seats, booking_type, status)
       VALUES ($1, $2, $3, $4, 'REQUESTED')
       RETURNING *`,
      [rideId, passengerId, seats, bookingType]
    );

    return result.rows[0];
  }

  return withRideLock(rideId, async () => {
    await callRideService(
      `/internal/rides/${rideId}/reserve`,
      "POST",
      { seats }
    );

    try {
      const result = await db.query(
        `INSERT INTO bookings
         (ride_id, passenger_id, seats, booking_type, status)
         VALUES ($1, $2, $3, 'INSTANT', 'PENDING_PAYMENT')
         RETURNING *`,
        [rideId, passengerId, seats]
      );

      return result.rows[0];
    } catch (error) {
      await callRideService(
        `/internal/rides/${rideId}/release`,
        "POST",
        { seats }
      );

      throw error;
    }
  });
};

const getMyBookings = async (passengerId) => {
  const result = await db.query(
    `SELECT * FROM bookings
     WHERE passenger_id = $1
     ORDER BY created_at DESC`,
    [passengerId]
  );

  return result.rows;
};

const acceptBooking = async (bookingId, driverId) => {
  const bookingResult = await db.query(
    `SELECT * FROM bookings WHERE id = $1`,
    [bookingId]
  );

  if (!bookingResult.rows.length) {
    throw new Error("Booking not found");
  }

  const booking = bookingResult.rows[0];

  if (booking.status !== "REQUESTED") {
    throw new Error("This booking cannot be accepted");
  }

  return withRideLock(booking.ride_id, async () => {
    const ride = await callRideService(
      `/internal/rides/${booking.ride_id}`
    );

    if (Number(ride.driver_user_id) !== Number(driverId)) {
      throw new Error("You are not the driver of this ride");
    }

    await callRideService(
      `/internal/rides/${booking.ride_id}/reserve`,
      "POST",
      { seats: booking.seats }
    );

    try {
      const result = await db.query(
        `UPDATE bookings
         SET status = 'PENDING_PAYMENT', updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND status = 'REQUESTED'
         RETURNING *`,
        [bookingId]
      );

      if (!result.rows.length) {
        throw new Error("Booking is no longer available");
      }

      return result.rows[0];
    } catch (error) {
      await callRideService(
        `/internal/rides/${booking.ride_id}/release`,
        "POST",
        { seats: booking.seats }
      );

      throw error;
    }
  });
};

const rejectBooking = async (bookingId, driverId) => {
  const bookingResult = await db.query(
    `SELECT * FROM bookings WHERE id = $1`,
    [bookingId]
  );

  if (!bookingResult.rows.length) {
    throw new Error("Booking not found");
  }

  const booking = bookingResult.rows[0];

  const ride = await callRideService(
    `/internal/rides/${booking.ride_id}`
  );

  if (Number(ride.driver_user_id) !== Number(driverId)) {
    throw new Error("You are not the driver of this ride");
  }

  const result = await db.query(
    `UPDATE bookings
     SET status = 'REJECTED', updated_at = CURRENT_TIMESTAMP
     WHERE id = $1 AND status = 'REQUESTED'
     RETURNING *`,
    [bookingId]
  );

  if (!result.rows.length) {
    throw new Error("This booking cannot be rejected");
  }

  return result.rows[0];
};

const cancelBooking = async (bookingId, passengerId) => {
  const bookingResult = await db.query(
    `SELECT * FROM bookings
     WHERE id = $1 AND passenger_id = $2`,
    [bookingId, passengerId]
  );

  if (!bookingResult.rows.length) {
    throw new Error("Booking not found");
  }

  const booking = bookingResult.rows[0];

  if (!["REQUESTED", "PENDING_PAYMENT", "CONFIRMED"].includes(booking.status)) {
    throw new Error("This booking cannot be cancelled");
  }

  return withRideLock(booking.ride_id, async () => {
    const result = await db.query(
      `UPDATE bookings
       SET status = 'CANCELLED', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       AND passenger_id = $2
       AND status = $3
       RETURNING *`,
      [bookingId, passengerId, booking.status]
    );

    if (!result.rows.length) {
      throw new Error("Booking status has changed. Please try again.");
    }

    if (["PENDING_PAYMENT", "CONFIRMED"].includes(booking.status)) {
      try {
        await callRideService(
          `/internal/rides/${booking.ride_id}/release`,
          "POST",
          { seats: booking.seats }
        );
      } catch (error) {
        // Keep cancellation recorded; reconcile the seat release if needed.
        throw new Error("Booking cancelled, but seat release needs reconciliation");
      }
    }

    return result.rows[0];
  });
};

module.exports = {
  createBooking,
  getMyBookings,
  acceptBooking,
  rejectBooking,
  cancelBooking
};