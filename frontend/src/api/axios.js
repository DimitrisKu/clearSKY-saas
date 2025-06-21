import axios from "axios";

<<<<<<< HEAD
const api = axios.create({
  baseURL: "http://localhost:8080/auth",
  headers: { "Content-Type": "application/json" }
=======
const instance = axios.create({
  baseURL: "http://localhost:8080", // your backend base URL
>>>>>>> b8397c451254a0cb0cde7f8ddfecb377b8503eb0
});

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers["X-OBSERVATORY-AUTH"] = token;
  }
  return config;
});

export default instance;
