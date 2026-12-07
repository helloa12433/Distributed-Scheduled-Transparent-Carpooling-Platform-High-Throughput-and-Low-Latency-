const pool = require("../config/db");

const saveEvent = async (event) => {
    const {
        eventId,
        eventType,
        entityId,
        payload,
        occurredAt
    } = event;

    await pool.query(
        `INSERT INTO analytics_events
        (event_id, event_type, entity_id, payload, occurred_at)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (event_id) DO NOTHING`,
        [
            eventId,
            eventType,
            entityId || null,
            JSON.stringify(payload || {}),
            occurredAt ? new Date(occurredAt) : new Date()
        ]
    );
};

const getOverview = async () => {
    const result = await pool.query(`
        SELECT
            COUNT(*) AS total_events,
            COUNT(*) FILTER (
                WHERE event_type = 'UserRegistered'
            ) AS total_users_registered,
            COUNT(*) FILTER (
                WHERE event_type = 'RideCreated'
            ) AS total_rides_created,
            COUNT(*) FILTER (
                WHERE event_type = 'BookingConfirmed'
            ) AS total_bookings_confirmed,
            COUNT(*) FILTER (
                WHERE event_type = 'PaymentSucceeded'
            ) AS successful_payments,
            COUNT(*) FILTER (
                WHERE event_type = 'RideCompleted'
            ) AS completed_rides,
            COUNT(*) FILTER (
                WHERE event_type = 'RideDisrupted'
            ) AS disrupted_rides
        FROM analytics_events
    `);

    return result.rows[0];
};

const getRecentEvents = async (limit = 20) => {
    const result = await pool.query(
        `SELECT event_id, event_type, entity_id, payload,
                occurred_at, received_at
         FROM analytics_events
         ORDER BY received_at DESC
         LIMIT $1`,
        [limit]
    );

    return result.rows;
};

module.exports = {
    saveEvent,
    getOverview,
    getRecentEvents
};