CREATE TABLE IF NOT EXISTS driver_profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE NOT NULL,
    phone VARCHAR(20),
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicles (
    id SERIAL PRIMARY KEY,
    driver_id INTEGER NOT NULL REFERENCES driver_profiles(id) ON DELETE CASCADE,
    vehicle_name VARCHAR(100) NOT NULL,
    vehicle_type VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rides (
    id SERIAL PRIMARY KEY,
    driver_id INTEGER NOT NULL REFERENCES driver_profiles(id),
    vehicle_id INTEGER NOT NULL REFERENCES vehicles(id),

    source VARCHAR(200) NOT NULL,
    destination VARCHAR(200) NOT NULL,

    source_coordinates JSONB NOT NULL,
    destination_coordinates JSONB NOT NULL,
    route_geometry JSONB NOT NULL,

    distance_km NUMERIC(10, 2) NOT NULL,

    departure_date DATE NOT NULL,
    departure_time TIME NOT NULL,

    arrival_date DATE,
    arrival_time TIME,
    duration_seconds INTEGER,

    total_seats INTEGER NOT NULL CHECK (total_seats BETWEEN 1 AND 4),
    available_seats INTEGER NOT NULL CHECK (available_seats BETWEEN 0 AND 4),

    status VARCHAR(20) NOT NULL DEFAULT 'SCHEDULED'
        CHECK (status IN ('SCHEDULED', 'STARTED', 'COMPLETED', 'CANCELLED')),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_rides_departure_date
ON rides(departure_date);

CREATE INDEX IF NOT EXISTS idx_rides_status
ON rides(status);

CREATE INDEX IF NOT EXISTS idx_rides_driver
ON rides(driver_id);