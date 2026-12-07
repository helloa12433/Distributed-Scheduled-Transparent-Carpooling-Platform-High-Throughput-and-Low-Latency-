
require("dotenv").config();

const app = require("./app");
const db = require("./config/db");

const PORT = process.env.PORT || 3001;

const startServer = async () => {
    try {
        await db.query("SELECT 1");

        app.listen(PORT, () => {
            console.log(`Auth Service running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Auth Service startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
