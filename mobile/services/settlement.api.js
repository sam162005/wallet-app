import apiClient from "./apiClient";

export const fetchSettlement = async (groupId) => {
  const res = await apiClient.get(`/settlement/group/${groupId}`);
  return res.data;
};

export const markAsPaid = async (payload) => {
  const res = await apiClient.post("/settlement/mark-paid", payload);
  return res.data;
};

export const fetchSettlements = async (groupId) => {
  const res = await apiClient.get(`/settlement/group/${groupId}/all`);
  return res.data;
};
