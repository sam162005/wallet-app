import User from "../models/User.js";

export const getUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findOne({ clerkUserId: userId });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    console.error("Get user error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


export const updateUserUpi = async (req, res) => {
  try {
    const { userId, upiId } = req.body;

    console.log("Saving UPI for:", userId, upiId);

    if (!userId || !upiId) {
      return res.status(400).json({
        message: "userId and upiId are required",
      });
    }

    const user = await User.findOneAndUpdate(
      { clerkUserId: userId },
      { upiId },
      { new: true, upsert: true }
    );

    res.json({
      success: true,
      upiId: user.upiId,
    });
  } catch (err) {
    console.error("Update UPI error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
export const getUserByEmail = async (req, res) => {
  const { email } = req.params;

  const user = await User.findOne({
    email: email.toLowerCase(),
  });

  if (!user) {
    return res.status(404).json({
      message: "User not registered",
    });
  }

  res.json(user);
};

export const syncUser = async (req, res) => {
  const { clerkUserId, email } = req.body;

  const user = await User.findOneAndUpdate(
    { clerkUserId },
    { clerkUserId, email },
    { upsert: true, new: true }
  );

  res.json(user);
};
