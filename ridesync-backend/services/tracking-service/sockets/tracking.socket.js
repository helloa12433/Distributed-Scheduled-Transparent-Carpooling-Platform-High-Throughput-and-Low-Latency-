const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const initializeTrackingSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || "*",
      methods: ["GET", "POST"]
    }
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`Tracking socket connected: ${socket.id}`);

    socket.on("join-ride", (rideId) => {
      if (!rideId || !/^\d+$/.test(String(rideId))) {
        return;
      }

      socket.join(`ride:${rideId}`);
    });

    socket.on("leave-ride", (rideId) => {
      if (!rideId || !/^\d+$/.test(String(rideId))) {
        return;
      }

      socket.leave(`ride:${rideId}`);
    });

    socket.on("disconnect", () => {
      console.log(`Tracking socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

module.exports = initializeTrackingSocket;