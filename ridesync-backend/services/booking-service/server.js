require("dotenv").config();

const app = require("./app");
const db = require("./config/db");
const { connectRedis } = require("./redis/client");

const PORT = process.env.PORT || 3003;

const startServer = async () => {
  try {
    await db.query("SELECT 1");
    console.log("PostgreSQL connected");

    await connectRedis();
    console.log("Redis connected");

    app.listen(PORT, () => {
      console.log(`Booking Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start Booking Service:", error.message);
    process.exit(1);
  }
};

startServer();