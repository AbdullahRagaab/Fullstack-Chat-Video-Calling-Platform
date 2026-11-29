import axios from "axios";

// Set VITE_API_URL to the backend origin (e.g. https://my-api.onrender.com).
// Without it, requests go to the same origin under /api (useful with SERVE_FRONTEND=true or a dev proxy).
const API_URL = import.meta.env.VITE_API_URL ?? "";

export const axiosInstance = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
});
