import axios from "axios";
import { getLearnerId } from "./utils/learner.js";

const API =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

const apiClient = axios.create({
  baseURL: `${API.replace(/\/$/, "")}/api`,
});

// Request Interceptor
apiClient.interceptors.request.use((cfg) => {

  cfg.headers["x-learner-id"] = getLearnerId();

  const token = localStorage.getItem("token");

  if (token) {
    cfg.headers.Authorization = `Bearer ${token}`;
  }

  return cfg;
});

export default apiClient;

// Module 3 Compatibility
export async function api(
  path,
  method = "GET",
  body
) {
  try {

    const res = await apiClient({
      url: path,
      method,
      data: body
    });

    return res.data;

  } catch (error) {

    console.error(
      "API Error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      "API Error"
    );
  }
}