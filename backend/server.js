import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Transaction from "./models/Transaction.js";
import ratelimiter from "./middleware/rateLimiter.js";
import job from "./config/cron.js";
import transactionsRoute from "./routes/transactionsRoute.js";
import cors from "cors";
import groupsRoute from "./routes/groupsRoute.js";
import expensesRoute from "./routes/expensesRoute.js";
import settlementRoute from "./routes/settlementRoute.js";
import userRoutes from "./routes/userRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

dotenv.config();
const app = express();

// ✅ REQUIRED MIDDLEWARE
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// app.use(ratelimiter);

if (process.env.NODE_ENV === "production") job.start();

connectDB();

// health check
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// routes
app.use("/api/transactions", transactionsRoute);
app.use("/api/groups", groupsRoute);
app.use("/api/expenses", expensesRoute);
app.use("/api/settlement", settlementRoute);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);


// 🚀 IMPORTANT FIX HERE
const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () =>
  console.log(`Server running on port ${PORT}`)
);
