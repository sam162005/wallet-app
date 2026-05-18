import express from "express";
import {
  getUserNotifications,
  markNotificationRead,
} from "../controllers/notificationController.js";

const router = express.Router();

// GET all notifications for a user
router.get("/user/:userId", getUserNotifications);

// MARK notification as read
router.put("/:id/read", markNotificationRead);

export default router;
