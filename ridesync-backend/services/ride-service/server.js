require("dotenv").config();

const app = require("./app");
const db = require("./config/db");

const PORT = process.env.PORT || 3002;

async function startServer() {
    try {
        await db.query("SELECT 1");

        app.listen(PORT, () => {
            console.log(`Ride Service running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Ride Service startup failed:", error.message);
        process.exit(1);
    }
}

startServer();