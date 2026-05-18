import express from "express";
import { 
  getTransactions, 
  addTransaction, 
  deleteTransaction, 
  getTransactionSummary 
} from "../controllers/transactionsController.js";

const router = express.Router();

router.get("/:user_id", getTransactions);
router.post("/", addTransaction);
router.delete("/:id", deleteTransaction);
router.get("/summary/:user_id", getTransactionSummary);

export default router;
