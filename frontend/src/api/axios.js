import axios from "axios";

const instance = axios.create({
  baseURL: "http://localhost:8080", // your backend base URL
});

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers["X-OBSERVATORY-AUTH"] = token;
  }
  return config;
});

export default instance;
