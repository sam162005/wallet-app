import Expense from "../models/Expense.js";
import Settlement from "../models/Settlement.js";
import Group from "../models/Group.js";
import { calculateSettlement } from "../utils/settlementCalculator.js";
import Notification from "../models/Notification.js";

/* Notify all group members about a payment */
const notifyGroupMembers = async (groupId, excludeUserId, notification) => {
  try {
    const group = await Group.findById(groupId);
    if (!group?.members?.length) return;

    const members = group.members.filter((id) => id !== excludeUserId);
    for (const userId of members) {
      await Notification.create({ ...notification, userId });
    }
  } catch (err) {
    console.error("Notify group error:", err);
  }
};

/* ================= GET GROUP SETTLEMENT ================= */
export const getGroupSettlement = async (req, res) => {
  try {
    const { groupId } = req.params;

    const expenses = await Expense.find({ groupId });

    // 🔹 Calculate raw balances
    const balances = calculateSettlement(expenses);

    // 🔹 Apply already paid / manual settlements
    const settlements = await Settlement.find({
      groupId,
      status: { $in: ["paid", "manual", "screenshot"] },
    });

    settlements.forEach((s) => {
      balances[s.from] += s.amount;
      balances[s.to] -= s.amount;
    });

    res.json(balances);
  } catch (err) {
    console.error("Settlement error:", err);
    res.status(500).json({ message: "Settlement failed" });
  }
};

/* ================= MARK AS PAID ================= */
export const markAsPaid = async (req, res) => {
  try {
    const { groupId, from, to, amount, fromType } = req.body;

    // 🔒 Validate required fields
    if (!groupId || !from || !to || !amount) {
      return res.status(400).json({
        message: "Missing required fields",
        received: { groupId, from, to, amount },
      });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    const status = fromType === "guest" ? "manual" : "paid";

    console.log("Processing payment:", { groupId, from, to, amount, status });

    // 🔒 Prevent duplicate payment records
    const exists = await Settlement.findOne({
      groupId,
      from,
      to,
      amount,
      status,
    });

    if (exists) {
      console.log("Settlement already exists");
      return res.json({ success: true, message: "Settlement already recorded" });
    }

    const settlement = await Settlement.create({
      groupId,
      from,
      to,
      amount,
      status,
      createdAt: new Date(),
    });

    console.log("Settlement created:", settlement);

    // 🔔 Notify receiver
    if (to && typeof to === "string") {
      await Notification.create({
        userId: to,
        title: "Payment received ✅",
        message: `₹${Math.round(amount)} received`,
        type: "paid",
        groupId,
        createdAt: new Date(),
      });
    }

    // 🔔 Notify all group members (except payer)
    await notifyGroupMembers(groupId, from, {
      title: "Payment completed ✅",
      message: `₹${Math.round(amount)} settled in this group`,
      type: "payment",
      groupId,
      createdAt: new Date(),
    });

    res.json({ success: true, settlement });
  } catch (err) {
    console.error("Mark paid error:", err);
    res.status(500).json({
      message: "Failed to mark as paid",
      error: err.message,
    });
  }
};

/* ================= UPLOAD PAYMENT SCREENSHOT ================= */
export const uploadPaymentScreenshot = async (req, res) => {
  try {
    const { groupId, from, to, amount } = req.body;
    const screenshotFile = req.file;

    // 🔒 Validate required fields
    if (!groupId || !from || !to || !amount || !screenshotFile) {
      return res.status(400).json({
        message: "Missing required fields or screenshot",
      });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    console.log("Processing screenshot payment:", { groupId, from, to, amount });

    // 🔒 Prevent duplicate payment records
    const exists = await Settlement.findOne({
      groupId,
      from,
      to,
      amount,
      status: "screenshot",
    });

    if (exists) {
      return res.json({ success: true, message: "Payment already recorded" });
    }

    const baseUrl = process.env.BASE_URL || "http://localhost:5000";
    const screenshotUrl = `${baseUrl}/uploads/${screenshotFile.filename}`;

    const settlement = await Settlement.create({
      groupId,
      from,
      to,
      amount,
      status: "screenshot",
      screenshot: screenshotUrl,
      createdAt: new Date(),
    });

    console.log("Screenshot settlement created:", settlement);

    // 🔔 Notify receiver with screenshot
    if (to && typeof to === "string") {
      await Notification.create({
        userId: to,
        title: "Payment received ✅",
        message: `₹${Math.round(amount)} - Screenshot shared by sender`,
        type: "screenshot",
        groupId,
        screenshot: screenshotUrl,
        from,
        createdAt: new Date(),
      });
    }

    // 🔔 Notify all group members (except payer)
    await notifyGroupMembers(groupId, from, {
      title: "Payment completed ✅",
      message: `₹${Math.round(amount)} settled with screenshot in this group`,
      type: "payment",
      groupId,
      createdAt: new Date(),
    });

    res.json({ success: true, settlement });
  } catch (err) {
    console.error("Screenshot upload error:", err);
    res.status(500).json({
      message: "Failed to upload screenshot",
      error: err.message,
    });
  }
};
