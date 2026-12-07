require("dotenv").config();

const app = require("./app");
const { connectRedis } = require("./redis/client");

const PORT = process.env.PORT || 3007;

const startServer = async () => {
    try {
        await connectRedis();

        console.log("Redis connected successfully");

        app.listen(PORT, () => {
            console.log(`AutoShift Service running on port ${PORT}`);
        });
    } catch (error) {
        console.error("AutoShift startup failed:", error.message);
        process.exit(1);
    }
};

startServer();