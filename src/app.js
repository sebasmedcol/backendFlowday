import http from "http";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { Server } from "socket.io";
import { env } from "./config/env.js";
import { connectDb } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import workspaceRoutes from "./routes/workspaceRoutes.js";
import boardRoutes from "./routes/boardRoutes.js";
import itemRoutes from "./routes/itemRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import { requireAuth } from "./middleware/auth.js";
import { registerSocketHandlers, setSocketServer } from "./sockets/index.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: env.clientUrl,
    credentials: true
  }
});

app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "flowday-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/workspaces", requireAuth, workspaceRoutes);
app.use("/api/boards", requireAuth, boardRoutes);
app.use("/api/items", requireAuth, itemRoutes);
app.use("/api/notifications", requireAuth, notificationRoutes);
app.use("/api/upload", requireAuth, uploadRoutes);

setSocketServer(io);
registerSocketHandlers(io);

const start = async () => {
  try {
    await connectDb();
    server.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`FlowDay backend escuchando en http://localhost:${env.port}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Error iniciando backend:", error.message);
    process.exit(1);
  }
};

start();
