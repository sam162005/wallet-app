import express from "express";
import {
  createGroup,
  getUserGroups,
  getGroupById,
  renameGroup,
  addMemberToGroup,
} from "../controllers/groupsController.js";

const router = express.Router();

router.post("/", createGroup);
router.get("/user/:userId", getUserGroups);
router.get("/:groupId", getGroupById);
router.put("/:groupId/rename", renameGroup);
router.post("/:groupId/members", addMemberToGroup);


export default router;
