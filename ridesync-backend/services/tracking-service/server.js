require("dotenv").config();

const http = require("http");
const app = require("./app");
const { connectRedis } = require("./redis/client");
const initializeTrackingSocket = require("./sockets/tracking.socket");

const PORT = process.env.PORT || 3006;

const startServer = async () => {
  try {
    await connectRedis();
    console.log("Redis connected");

    const server = http.createServer(app);

    const io = initializeTrackingSocket(server);

    app.set("io", io);

    server.listen(PORT, () => {
      console.log(`Tracking Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Tracking Service startup failed:", error.message);
    process.exit(1);
  }
};

startServer();