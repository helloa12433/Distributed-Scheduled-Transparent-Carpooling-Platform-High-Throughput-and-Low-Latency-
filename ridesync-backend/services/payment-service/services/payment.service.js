const pool = require("../config/db");
const { randomUUID } = require("crypto");

const createPayment = async ({ bookingId, passengerId, amount, simulateFailure }) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const transactionId = randomUUID();

    const result = await client.query(
      `INSERT INTO payments
       (booking_id, passenger_id, amount, status, transaction_id)
       VALUES ($1, $2, $3, 'PENDING', $4)
       RETURNING *`,
      [bookingId, passengerId, amount, transactionId]
    );

    const payment = result.rows[0];

    // Dummy payment processing
    const status = simulateFailure ? "FAILED" : "SUCCESS";

    const updated = await client.query(
      `UPDATE payments
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, payment.id]
    );

    await client.query("COMMIT");

    return updated.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getPaymentById = async (paymentId) => {
  const result = await pool.query(
    "SELECT * FROM payments WHERE id = $1",
    [paymentId]
  );

  return result.rows[0];
};

const getPaymentsByBooking = async (bookingId) => {
  const result = await pool.query(
    `SELECT * FROM payments
     WHERE booking_id = $1
     ORDER BY created_at DESC`,
    [bookingId]
  );

  return result.rows;
};

module.exports = {
  createPayment,
  getPaymentById,
  getPaymentsByBooking
};