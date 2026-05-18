import Group from "../models/Group.js";

// Create group
export const createGroup = async (req, res) => {
  try {
    const { name, members, guests = [], createdBy } = req.body;

    const group = await Group.create({
      name,
      members,
      guests,
      createdBy,
    });

    res.status(201).json(group);
  } catch (err) {
    console.error("Create group error:", err);
    res.status(500).json({ message: "Failed to create group" });
  }
};




// Get groups of a user
export const getUserGroups = async (req, res) => {
  try {
    const { userId } = req.params;

    const groups = await Group.find({
      members: userId,
    });

    res.json(groups);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get single group
export const getGroupById = async (req, res) => {
  try {
    console.log("GROUP ID RECEIVED:", req.params.groupId);

    const group = await Group.findById(req.params.groupId);

    console.log("GROUP FROM DB:", group);

    if (!group) {
      return res.status(404).json({ message: "Group not found in DB" });
    }

    res.json(group);
  } catch (err) {
    console.error("ERROR IN getGroupById:", err.message);
    res.status(500).json({ message: err.message });
  }
};

export const renameGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { name } = req.body;

    const group = await Group.findByIdAndUpdate(
      groupId,
      { name },
      { new: true }
    );

    res.json(group);
  } catch (err) {
    res.status(500).json({ message: "Rename failed" });
  }
};
export const addMemberToGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { clerkUserId, guestName } = req.body;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    // REGISTERED USER
    if (clerkUserId) {
      if (group.members.includes(clerkUserId)) {
        return res.status(400).json({ message: "User already added" });
      }
      group.members.push(clerkUserId);
    }

    // GUEST USER
    if (guestName) {
      group.guests.push({
        guestId: `guest_${Date.now()}`,
        name: guestName,
      });
    }

    await group.save();
    res.json(group);
  } catch (err) {
    console.error(err);
    console.log("ADD MEMBER HIT:", req.params, req.body);
    res.status(500).json({ message: "Failed to add member" });
  }
};
