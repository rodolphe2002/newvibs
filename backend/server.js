import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { connectDB } from "./src/config/db.js";
import authRouter from "./src/routes/auth.routes.js";
import purchaseRouter from "./src/routes/purchase.routes.js";
import adminRouter from "./src/routes/admin.routes.js";
import profileRouter from "./src/routes/profile.routes.js";
import trackRouter from "./src/routes/track.routes.js";
import notificationsRouter from "./src/routes/notifications.routes.js";
import bcrypt from "bcryptjs";
import Admin from "./src/models/Admin.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
const defaultOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001",
];
const whitelist = [
  ...defaultOrigins,
  ...((process.env.CORS_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean)),
];
const corsOptions = {
  origin: function (origin, callback) {
    // allow requests with no origin (like curl/postman) or if in whitelist
    if (!origin || whitelist.includes(origin)) return callback(null, true);
    console.warn(`CORS blocked origin: ${origin}`);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  optionsSuccessStatus: 200,
  allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json());
app.use(morgan("dev"));

// Routes
app.get("/health", (_req, res) => res.json({ ok: true, service: "billeterie-backend" }));
app.use("/api/auth", authRouter);
app.use("/api/purchase", purchaseRouter);
app.use("/api/admin", adminRouter);
app.use("/api/profile", profileRouter);
app.use("/api/track", trackRouter);
app.use("/api/notifications", notificationsRouter);

// Basic error handler (including CORS errors)
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err?.message?.includes("CORS")) {
    return res.status(403).json({ message: "CORS: origine non autorisée" });
  }
  return res.status(500).json({ message: "Erreur serveur" });
});

// Start
async function ensureAdmin() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    console.warn("Admin seed skipped: ADMIN_USERNAME or ADMIN_PASSWORD not set");
    return;
  }
  const existing = await Admin.findOne({ username });
  if (existing) {
    return; // already present; we don't rotate password automatically
  }
  const passwordHash = await bcrypt.hash(password, 10);
  await Admin.create({ username, passwordHash });
  console.log(`Admin user created: ${username}`);
}

connectDB()
  .then(async () => {
    await ensureAdmin();
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to connect DB", err);
    process.exit(1);
  });
