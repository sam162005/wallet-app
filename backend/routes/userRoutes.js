import express from "express";
import { updateUserUpi, getUser,getUserByEmail,syncUser } from "../controllers/userController.js";

const router = express.Router();

router.put("/upi", updateUserUpi);
router.get("/:userId", getUser);
router.get("/email/:email", getUserByEmail);
router.post("/sync", syncUser);
export default router;
