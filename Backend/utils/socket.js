import { Server } from "socket.io";

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL 
        ? process.env.FRONTEND_URL.split(",") 
        : "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Allow clients to join their specific user room (to route updates properly)
    socket.on("join-user-room", (userId) => {
      socket.join(`user_${userId}`);
      console.log(`User ${userId} joined their personal room.`);
    });
    
    // Fallback: simple global updates 
    socket.on("disconnect", () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io is not initialized!");
  }
  return io;
};
