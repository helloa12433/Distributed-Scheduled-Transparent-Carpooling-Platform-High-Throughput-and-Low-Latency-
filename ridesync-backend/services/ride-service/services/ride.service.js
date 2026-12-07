const db = require("../config/db");

async function geocodeLocation(place) {
    if (!process.env.MAPBOX_ACCESS_TOKEN) {
        throw new Error("Mapbox access token is not configured");
    }

    const url =
        `https://api.mapbox.com/geocoding/v5/mapbox.places/` +
        `${encodeURIComponent(place)}.json` +
        `?limit=1&access_token=${process.env.MAPBOX_ACCESS_TOKEN}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || !data.features || !data.features.length) {
        throw new Error(`Location not found: ${place}`);
    }

    return data.features[0].center;
}

async function getRoute(sourceCoordinates, destinationCoordinates) {
    const coordinates =
        `${sourceCoordinates[0]},${sourceCoordinates[1]};` +
        `${destinationCoordinates[0]},${destinationCoordinates[1]}`;

    const url =
        `https://api.mapbox.com/directions/v5/mapbox/driving/` +
        `${coordinates}?geometries=geojson&overview=full&access_token=` +
        process.env.MAPBOX_ACCESS_TOKEN;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || !data.routes || !data.routes.length) {
        throw new Error("Unable to generate route");
    }

    const route = data.routes[0];

    if (
        !route.geometry ||
        !Number.isFinite(route.distance) ||
        !Number.isFinite(route.duration) ||
        route.distance <= 0 ||
        route.duration <= 0
    ) {
        throw new Error("Invalid route data received from Mapbox");
    }

    return {
        geometry: route.geometry,
        distanceKm: Number((route.distance / 1000).toFixed(2)),
        durationSeconds: Math.ceil(route.duration)
    };
}

// Accepts only 12-hour time with AM/PM.
function parseDepartureTime(time) {
    if (typeof time !== "string") {
        throw new Error("Departure time must include AM or PM");
    }

    const match = /^(\d{1,2}):([0-5]\d)\s*(AM|PM)$/i.exec(
        time.trim()
    );

    if (!match) {
        throw new Error("Invalid time. Use HH:MM AM or HH:MM PM");
    }

    let hour = Number(match[1]);
    const minute = Number(match[2]);
    const period = match[3].toUpperCase();

    if (hour < 1 || hour > 12) {
        throw new Error("Invalid departure time");
    }

    if (period === "AM" && hour === 12) {
        hour = 0;
    } else if (period === "PM" && hour !== 12) {
        hour += 12;
    }

    return {
        hour,
        minute,
        databaseTime:
            `${String(hour).padStart(2, "0")}:` +
            `${String(minute).padStart(2, "0")}:00`
    };
}

// Calculates arrival date and time using Mapbox duration.
function calculateArrival(date, time, durationSeconds) {
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

    if (!dateMatch) {
        throw new Error("Invalid date. Use YYYY-MM-DD");
    }

    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);

    const departure = parseDepartureTime(time);

    const timestamp = Date.UTC(
        year,
        month - 1,
        day,
        departure.hour,
        departure.minute
    );

    const dateCheck = new Date(timestamp);

    if (
        dateCheck.getUTCFullYear() !== year ||
        dateCheck.getUTCMonth() !== month - 1 ||
        dateCheck.getUTCDate() !== day
    ) {
        throw new Error("Invalid departure date");
    }

    if (
        !Number.isSafeInteger(durationSeconds) ||
        durationSeconds <= 0
    ) {
        throw new Error("Invalid travel duration");
    }

    const arrival = new Date(
        timestamp + durationSeconds * 1000
    );

    const arrivalDate = arrival.toISOString().slice(0, 10);

    const arrivalTime =
        `${String(arrival.getUTCHours()).padStart(2, "0")}:` +
        `${String(arrival.getUTCMinutes()).padStart(2, "0")}:` +
        `${String(arrival.getUTCSeconds()).padStart(2, "0")}`;

    return {
        departureTime: departure.databaseTime,
        arrivalDate,
        arrivalTime
    };
}

async function publishRide(userId, data) {
    const {
        vehicleId,
        source,
        destination,
        departureDate,
        departureTime,
        availableSeats
    } = data;

    if (
        !Number.isInteger(Number(vehicleId)) ||
        Number(vehicleId) <= 0 ||
        typeof source !== "string" ||
        !source.trim() ||
        typeof destination !== "string" ||
        !destination.trim() ||
        !departureDate ||
        !departureTime ||
        !Number.isInteger(availableSeats) ||
        availableSeats < 1 ||
        availableSeats > 4
    ) {
        throw new Error("Invalid ride details");
    }

    // Validate date and time before calling Mapbox.
    const parsedTime = parseDepartureTime(departureTime);

    calculateArrival(departureDate, departureTime, 1);

    const vehicle = await db.query(
        `SELECT v.id, v.driver_id
         FROM vehicles v
         JOIN driver_profiles p ON p.id = v.driver_id
         WHERE v.id = $1 AND p.user_id = $2`,
        [Number(vehicleId), userId]
    );

    if (!vehicle.rows.length) {
        throw new Error("Vehicle not found for this driver");
    }

    const sourceCoordinates = await geocodeLocation(source.trim());
    const destinationCoordinates = await geocodeLocation(destination.trim());

    const route = await getRoute(
        sourceCoordinates,
        destinationCoordinates
    );

    const arrival = calculateArrival(
        departureDate,
        departureTime,
        route.durationSeconds
    );

    const result = await db.query(
        `INSERT INTO rides (
            driver_id,
            vehicle_id,
            source,
            destination,
            source_coordinates,
            destination_coordinates,
            route_geometry,
            distance_km,
            departure_date,
            departure_time,
            arrival_date,
            arrival_time,
            duration_seconds,
            total_seats,
            available_seats
        )
        VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8, $9, $10, $11, $12, $13, $14, $14
        )
        RETURNING
            id,
            driver_id,
            vehicle_id,
            source,
            destination,
            distance_km,
            TO_CHAR(departure_date, 'YYYY-MM-DD') AS departure_date,
            TO_CHAR(departure_time, 'HH12:MI AM') AS departure_time,
            TO_CHAR(arrival_date, 'YYYY-MM-DD') AS arrival_date,
            TO_CHAR(arrival_time, 'HH12:MI AM') AS arrival_time,
            duration_seconds,
            total_seats,
            available_seats,
            status,
            created_at`,
        [
            vehicle.rows[0].driver_id,
            Number(vehicleId),
            source.trim(),
            destination.trim(),
            JSON.stringify(sourceCoordinates),
            JSON.stringify(destinationCoordinates),
            JSON.stringify(route.geometry),
            route.distanceKm,
            departureDate,
            parsedTime.databaseTime,
            arrival.arrivalDate,
            arrival.arrivalTime,
            route.durationSeconds,
            availableSeats
        ]
    );

    return result.rows[0];
}

function findRoutePosition(routeCoordinates, point) {
    const [longitude, latitude] = point;

    let nearestIndex = -1;
    let minimumDistance = Infinity;

    for (let i = 0; i < routeCoordinates.length; i++) {
        const [routeLongitude, routeLatitude] = routeCoordinates[i];

        const latDifference = (latitude - routeLatitude) * 111;

        const lonDifference =
            (longitude - routeLongitude) *
            111 *
            Math.cos(latitude * Math.PI / 180);

        const distance = Math.sqrt(
            latDifference ** 2 + lonDifference ** 2
        );

        if (distance < minimumDistance) {
            minimumDistance = distance;
            nearestIndex = i;
        }
    }

    return minimumDistance <= 1.5 ? nearestIndex : -1;
}

async function searchRides(pickup, drop, date, seats) {
    if (
        !pickup ||
        !drop ||
        !date ||
        !Number.isInteger(seats) ||
        seats < 1 ||
        seats > 4
    ) {
        throw new Error("Pickup, drop, date and valid seats are required");
    }

    const pickupCoordinates = await geocodeLocation(pickup);
    const dropCoordinates = await geocodeLocation(drop);

    const result = await db.query(
        `SELECT
            r.id,
            r.driver_id,
            r.vehicle_id,
            r.source,
            r.destination,
            r.distance_km,
            TO_CHAR(r.departure_date, 'YYYY-MM-DD') AS departure_date,
            TO_CHAR(r.departure_time, 'HH12:MI AM') AS departure_time,
            TO_CHAR(r.arrival_date, 'YYYY-MM-DD') AS arrival_date,
            TO_CHAR(r.arrival_time, 'HH12:MI AM') AS arrival_time,
            r.duration_seconds,
            r.total_seats,
            r.available_seats,
            r.route_geometry,
            v.vehicle_name,
            v.vehicle_type
         FROM rides r
         JOIN vehicles v ON v.id = r.vehicle_id
         WHERE r.departure_date = $1
           AND r.available_seats >= $2
           AND r.status = 'SCHEDULED'
         ORDER BY r.departure_time ASC`,
        [date, seats]
    );

    const matchingRides = [];

    for (const ride of result.rows) {
        const routeCoordinates = ride.route_geometry.coordinates;

        const pickupPosition = findRoutePosition(
            routeCoordinates,
            pickupCoordinates
        );

        const dropPosition = findRoutePosition(
            routeCoordinates,
            dropCoordinates
        );

        if (
            pickupPosition !== -1 &&
            dropPosition !== -1 &&
            pickupPosition < dropPosition
        ) {
            const { route_geometry, ...rideDetails } = ride;

            matchingRides.push({
                ...rideDetails,
                pickup,
                drop,
                message: "Route segment matched"
            });
        }
    }

    return matchingRides;
}

async function getMyRides(userId) {
    const result = await db.query(
        `SELECT
            r.id,
            r.driver_id,
            r.vehicle_id,
            r.source,
            r.destination,
            r.distance_km,
            TO_CHAR(r.departure_date, 'YYYY-MM-DD') AS departure_date,
            TO_CHAR(r.departure_time, 'HH12:MI AM') AS departure_time,
            TO_CHAR(r.arrival_date, 'YYYY-MM-DD') AS arrival_date,
            TO_CHAR(r.arrival_time, 'HH12:MI AM') AS arrival_time,
            r.duration_seconds,
            r.total_seats,
            r.available_seats,
            r.status,
            r.created_at,
            v.vehicle_name,
            v.vehicle_type
         FROM rides r
         JOIN driver_profiles p ON p.id = r.driver_id
         JOIN vehicles v ON v.id = r.vehicle_id
         WHERE p.user_id = $1
         ORDER BY r.created_at DESC`,
        [userId]
    );

    return result.rows;
}


async function getInternalRide(rideId) {
    const result = await db.query(
        `SELECT
            r.id,
            r.driver_id,
            p.user_id AS driver_user_id,
            r.vehicle_id,
            r.source,
            r.destination,
            r.departure_date,
            r.departure_time,
            r.total_seats,
            r.available_seats,
            r.status
         FROM rides r
         JOIN driver_profiles p ON p.id = r.driver_id
         WHERE r.id = $1`,
        [rideId]
    );

    if (!result.rows.length) {
        throw new Error("Ride not found");
    }

    return result.rows[0];
}

async function reserveSeats(rideId, seats) {
    if (!Number.isInteger(seats) || seats < 1 || seats > 4) {
        throw new Error("Invalid seat count");
    }

    const result = await db.query(
        `UPDATE rides
         SET available_seats = available_seats - $1
         WHERE id = $2
           AND status = 'SCHEDULED'
           AND available_seats >= $1
         RETURNING id, total_seats, available_seats, status`,
        [seats, rideId]
    );

    if (!result.rows.length) {
        const ride = await db.query(
            "SELECT id, available_seats, status FROM rides WHERE id = $1",
            [rideId]
        );

        if (!ride.rows.length) {
            throw new Error("Ride not found");
        }

        if (ride.rows[0].status !== "SCHEDULED") {
            throw new Error("Ride is not available for booking");
        }

        throw new Error("Not enough available seats");
    }

    return result.rows[0];
}

async function releaseSeats(rideId, seats) {
    if (!Number.isInteger(seats) || seats < 1 || seats > 4) {
        throw new Error("Invalid seat count");
    }

    const result = await db.query(
        `UPDATE rides
         SET available_seats = LEAST(total_seats, available_seats + $1)
         WHERE id = $2
         RETURNING id, total_seats, available_seats, status`,
        [seats, rideId]
    );

    if (!result.rows.length) {
        throw new Error("Ride not found");
    }

    return result.rows[0];
}

module.exports = {
    publishRide,
    searchRides,
    getMyRides,
    getInternalRide,
    reserveSeats,
    releaseSeats
};