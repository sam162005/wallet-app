import api from "./apiClient"; // ✅ axios instance

// Get user profile
export const fetchUser = async (userId) => {
  const res = await api.get(`/users/${userId}`);
  return res.data;
};

// Update UPI ID
export const updateUserUpi = async (userId, upiId) => {
  const res = await api.put("/users/upi", {
    userId,
    upiId,
  });
  return res.data;
};
