require("dotenv").config();

const app = require("./app");
const pool = require("./config/db");
const {
    startConsumer,
    stopConsumer
} = require("./kafka/consumer");

const PORT = process.env.PORT || 3008;

const startServer = async () => {
    try {
        await pool.query("SELECT 1");

        console.log("PostgreSQL connected successfully");

        await startConsumer();

        console.log("Kafka consumer started");

        const server = app.listen(PORT, () => {
            console.log(`Analytics Service running on port ${PORT}`);
        });

        const shutdown = async () => {
            console.log("Shutting down Analytics Service...");

            server.close();

            try {
                await stopConsumer();
                await pool.end();
            } catch (error) {
                console.error("Shutdown error:", error.message);
            }

            process.exit(0);
        };

        process.on("SIGINT", shutdown);
        process.on("SIGTERM", shutdown);

    } catch (error) {
        console.error("Analytics Service startup failed:", error.message);
        process.exit(1);
    }
};

startServer();