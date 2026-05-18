import apiClient from "./apiClient";

export const fetchNotifications = async (userId) => {
  const res = await apiClient.get(`/notifications/${userId}`);
  return res.data;
};

export const markNotificationRead = async (id) => {
  await apiClient.put(`/notifications/${id}/read`);
};
