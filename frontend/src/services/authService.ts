import axios from "axios";

const API = import.meta.env.VITE_API_BASE_URL;

export const authService = {
  login: async (username: string, password: string) => {
    const response = await axios.post(`${API}/auth/login`, {
      username,
      password,
    });

    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify({
      username,
      role: response.data.role,
      id: response.data.id, // optional
    }));

    return response.data;
  },

  logout: async () => {
    const token = localStorage.getItem("token");
    try {
      await axios.post(`${API}/auth/logout`, {}, {
        headers: {
          "X-OBSERVATORY-AUTH": token,
        }
      });
    } catch (err) {
      console.error("Logout error:", err);
      console.warn("Logout failed or token invalid.");
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  },

  getToken: () => localStorage.getItem("token"),

  getUser: () => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  },

  isAuthenticated: () => !!localStorage.getItem("token"),

  getAuthHeaders: () => {
    const token = localStorage.getItem("token");
    return {
      "X-OBSERVATORY-AUTH": token,
    };
  },
};
