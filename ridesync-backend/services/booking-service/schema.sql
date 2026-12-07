CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,

    ride_id INTEGER NOT NULL,
    passenger_id INTEGER NOT NULL,

    seats INTEGER NOT NULL CHECK (seats BETWEEN 1 AND 4),

    booking_type VARCHAR(20) NOT NULL
        CHECK (booking_type IN ('INSTANT', 'REQUEST')),

    status VARCHAR(30) NOT NULL DEFAULT 'REQUESTED'
        CHECK (
            status IN (
                'REQUESTED',
                'PENDING_PAYMENT',
                'CONFIRMED',
                'REJECTED',
                'CANCELLED',
                'EXPIRED'
            )
        ),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_bookings_ride
ON bookings(ride_id);

CREATE INDEX IF NOT EXISTS idx_bookings_passenger
ON bookings(passenger_id);

CREATE INDEX IF NOT EXISTS idx_bookings_status
ON bookings(status);