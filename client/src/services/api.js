import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 120000
});

api.interceptors.request.use((config) => {
  config.headers["X-Access-Role"] = localStorage.getItem("policyai-role") || "admin";
  return config;
});

export default api;
