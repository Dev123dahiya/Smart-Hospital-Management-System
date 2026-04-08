import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import app from "./app.js";
import { connectDb } from "./config/db.js";
import { registerSocketHandlers } from "./socket/socketHandlers.js";

dotenv.config();

const startServer = async () => {
  await connectDb();

  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      methods: ["GET", "POST", "PATCH", "PUT"]
    }
  });

  app.set("io", io);
  registerSocketHandlers(io);

  const port = process.env.PORT || 5000;
  httpServer.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

startServer();
