import express from "express";
import {
  addExpense,
  getGroupExpenses,
} from "../controllers/expensesController.js";

const router = express.Router();

router.post("/", addExpense);
router.get("/group/:groupId", getGroupExpenses);

export default router;
