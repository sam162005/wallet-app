import apiClient from "./apiClient";

// Get all groups of user
export const fetchUserGroups = async (userId) => {
  const res = await apiClient.get(`/groups/user/${userId}`);
  return res.data;
};

// Create group
export const createGroup = async (payload) => {
  const res = await apiClient.post("/groups", payload);
  return res.data;
};

// Get single group
export const fetchGroupById = async (groupId) => {
  if (!groupId) {
    throw new Error("groupId is missing");
  }
  const res = await apiClient.get(`/groups/${groupId}`);
  return res.data;
};
export const updateGroupName = async (groupId, name) => {
  const res = await apiClient.put(
    `/groups/${groupId}/rename`,
    { name }
  );
  return res.data;
};
export const addMemberToGroup = async (groupId, payload) => {
  const res = await apiClient.post(
    `/groups/${groupId}/members`,
    payload
  );
  return res.data;
};