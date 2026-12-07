const db = require("../config/db");

async function getProfile(userId) {
    const result = await db.query(
        `SELECT * FROM driver_profiles WHERE user_id = $1`,
        [userId]
    );

    return result.rows[0] || null;
}

async function createOrUpdateProfile(userId, phone, bio) {
    const result = await db.query(
        `INSERT INTO driver_profiles (user_id, phone, bio)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id)
         DO UPDATE SET
            phone = EXCLUDED.phone,
            bio = EXCLUDED.bio,
            updated_at = CURRENT_TIMESTAMP
         RETURNING *`,
        [userId, phone || null, bio || null]
    );

    return result.rows[0];
}

module.exports = {
    getProfile,
    createOrUpdateProfile
};