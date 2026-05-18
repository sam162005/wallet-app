import express from "express";
import {
  getGroupSettlement,
  markAsPaid,
  uploadPaymentScreenshot,
} from "../controllers/settlementController.js";
import { uploadPaymentScreenshot as multerUpload } from "../middleware/upload.js";

const router = express.Router();

router.get("/group/:groupId", getGroupSettlement);
router.post("/mark-paid", markAsPaid);
router.post("/upload-screenshot", (req, res, next) => {
  multerUpload(req, res, (err) => {
    if (err) {
      console.error("Multer upload error:", err);
      return res.status(400).json({
        message: err.message || "File upload failed",
      });
    }
    next();
  });
}, uploadPaymentScreenshot);

export default router;
