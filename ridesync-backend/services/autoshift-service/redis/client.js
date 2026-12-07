const { createClient } = require("redis");

const redis = createClient({
    url: process.env.REDIS_URL
});

redis.on("error", (error) => {
    console.error("Redis Error:", error.message);
});

const connectRedis = async () => {
    if (!redis.isOpen) {
        await redis.connect();
    }
};

module.exports = {
    redis,
    connectRedis
};