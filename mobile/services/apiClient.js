import axios from "axios";
import { API_URL } from "@/constants/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.code === "ERR_NETWORK" || err.message?.includes("Network Error")) {
      err.message = "Cannot reach server. Using Expo tunnel? Add EXPO_PUBLIC_API_URL to .env with your backend URL (e.g. ngrok).";
    }
    return Promise.reject(err);
  }
);

export default api;
