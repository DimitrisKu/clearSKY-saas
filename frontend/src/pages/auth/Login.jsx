import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext.jsx";
import axios from "../../api/axios";
import AppBar from "../../components/AppBar";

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
      const response = await axios.post("/login", {
        username: username.trim(),
        password: password.trim()
      });

<<<<<<< HEAD
      const { token, role } = response.data;
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
=======
      login(token, role); // saves to context + localStorage
>>>>>>> b8397c451254a0cb0cde7f8ddfecb377b8503eb0

      if (role === "institution") navigate("/institution/dashboard");
      else if (role === "instructor") navigate("/instructor/dashboard");
      else if (role === "student") navigate("/student/dashboard");
    } catch {
      setError("Invalid username or password");
    }
  };

<<<<<<< HEAD
   return (
    <>
      <AppBar role={null} />
      <div className="mt-30 flex flex-col items-center px-4">
        <h2 className="text-xl font-bold mb-2 text-center">Welcome to clearSKY</h2>
        <p className="text-sm text-gray-600 text-center mb-6">Please enter your credentials</p>

        {error && <div className="text-red-500 text-sm mb-4">{error}</div>}
=======
  return (
    <div className="login-page">
      <form onSubmit={handleLogin} className="login-form">
        <h2 className="login-title">clearSKY Login</h2>
        {error && <div className="login-error">{error}</div>}
>>>>>>> b8397c451254a0cb0cde7f8ddfecb377b8503eb0

        <form onSubmit={handleLogin} className="flex flex-col items-center space-y- w-full max-w-xs ">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-48 px-3 py-2 border rounded text-center bg-blue-50"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-48 px-3 py-2 border rounded text-center bg-blue-50"
            required
          />
<<<<<<< HEAD
          <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded w-32 ">
            Login
          </button>
        </form>
      </div>
    </>
=======
        </div>

        <button type="submit" className="login-button">Login</button>
      </form>
    </div>
>>>>>>> b8397c451254a0cb0cde7f8ddfecb377b8503eb0
  );
}
