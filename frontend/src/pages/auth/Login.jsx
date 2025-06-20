import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext.jsx";
import axios from "../../api/axios";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth(); // use context login
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await axios.post("/login", { username, password });
      const { token, role } = response.data;

      login(token, role); // saves to context + localStorage

      if (role === "institution") navigate("/institution/dashboard");
      else if (role === "instructor") navigate("/instructor/dashboard");
      else if (role === "student") navigate("/student/dashboard");
      else setError("Unknown user role");
    } catch (err) {
      setError("Invalid username or password");
    }
  };

  return (
    <div className="login-page">
      <form onSubmit={handleLogin} className="login-form">
        <h2 className="login-title">clearSKY Login</h2>
        {error && <div className="login-error">{error}</div>}

        <div className="mb-4">
          <label className="login-label">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="login-input"
            required
          />
        </div>

        <div className="mb-6">
          <label className="login-label">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login-input"
            required
          />
        </div>

        <button type="submit" className="login-button">Login</button>
      </form>
    </div>
  );
}
