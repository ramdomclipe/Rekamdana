// home.js — untuk deploy ke Vercel (TANPA app.listen)

import pool from "../src/config/db.js";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import dotenv from "dotenv";
import path from "path";

import authRoutes from "../src/routes/authRoutes.js";
import userRoutes from "../src/routes/userRoutes.js";
import transactionRoutes from "../src/routes/transactionRoutes.js";
import dashboardRoutes from "../src/routes/dashboardRoutes.js";
import statsRoutes from "../src/routes/statsRoutes.js";
import mainRoutes from "../src/routes/mainRoutes.js";
import adminRoutes from "../src/routes/adminRoutes.js";
import userSavingsRoutes from "../src/routes/userSavingsRoutes.js";
import tabunganBersamaRoutes from "../src/routes/TabunganBersamaRoutes.js";
import categoryRoutes from "../src/routes/categoryRoutes.js";

import { errorHandler } from "../src/middleware/errorHandler.js";

dotenv.config();

const app = express();

// Middleware
app.use((req, res, next) => {
  const colors = {
    reset: "\x1b[0m",
    cyan: "\x1b[36m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    magenta: "\x1b[35m",
    red: "\x1b[31m",
  };

  let color;

  switch (req.method) {
    case "GET":
      color = colors.green;
      break;

    case "POST":
      color = colors.yellow;
      break;

    case "PUT":
    case "PATCH":
      color = colors.magenta;
      break;

    case "DELETE":
      color = colors.red;
      break;

    default:
      color = colors.cyan;
  }

  console.log(
    `${color}📢 [${new Date().toLocaleString()}] ${req.method} → ${req.originalUrl}${colors.reset}`
  );

  next();
});

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(morgan("dev"));
app.use(express.json());

// Serve static uploads
app.use("/uploads", express.static(path.resolve("uploads")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/main", mainRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/savings", userSavingsRoutes);
app.use("/api/tabungan-bersama", tabunganBersamaRoutes);
app.use("/api/categories", categoryRoutes);

// Root / Health Check
app.get("/", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      message: "MoneyTracker API is running...",
      database: "connected"
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(500).json({
      message: "MoneyTracker API is running...",
      database: "disconnected"
    });
  }
});

// Error handler
app.use(errorHandler);

export default app;