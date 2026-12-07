const db = require("../config/db");

async function addVehicle(userId, vehicleName, vehicleType) {
    const profile = await db.query(
        `SELECT id FROM driver_profiles WHERE user_id = $1`,
        [userId]
    );

    if (!profile.rows.length) {
        throw new Error("Create driver profile first");
    }

    const result = await db.query(
        `INSERT INTO vehicles (driver_id, vehicle_name, vehicle_type)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [profile.rows[0].id, vehicleName, vehicleType]
    );

    return result.rows[0];
}

async function getVehicles(userId) {
    const result = await db.query(
        `SELECT v.*
         FROM vehicles v
         JOIN driver_profiles p ON p.id = v.driver_id
         WHERE p.user_id = $1
         ORDER BY v.created_at DESC`,
        [userId]
    );

    return result.rows;
}

module.exports = { addVehicle, getVehicles };