import React from "react";
import { useNavigate } from "react-router-dom";
import axios from "../../api/axios"; // προσαρμόζεις το path αν είναι αλλού




export default function Dashboard() {
  const navigate = useNavigate();

  const username = localStorage.getItem("username");
  const role = localStorage.getItem("role");

  // TODO: check token validity with gateway
  const handleLogout = async () => {
  const token = localStorage.getItem("token");
  console.log("Token used:", token);

  if (!token) {
    console.warn("No token in localStorage");
    localStorage.clear();
    navigate("/");
    return;
  }

  try {

    const response = await axios.post(
      "/logout",
      {},
      {
        headers: {
          "X-OBSERVATORY-AUTH": token,
        },
      }
    );

    console.log("Logout response:", response.status); // 200 expected
  } catch (err) {
    console.error("Logout failed:", err.response?.data || err.message);
  }

  localStorage.clear();
  navigate("/");
};

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white shadow-md rounded-lg p-6">
        <h1 className="text-2xl font-bold text-blue-600 mb-4">
          Welcome, {username || "Institution Representative"}
        </h1>

        <p className="text-gray-700 mb-6">
          Role: <strong>{role}</strong>
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => navigate("/institution/user-management")}
            className="bg-blue-500 text-white py-3 px-4 rounded hover:bg-blue-600 transition"
          >
            Manage Users
          </button>

          <button
            onClick={() => navigate("/institution/grade-stats")}
            className="bg-purple-500 text-white py-3 px-4 rounded hover:bg-purple-600 transition"
          >
            View Grade Statistics
          </button>

          <button
            onClick={handleLogout}
            className="bg-red-500 text-white py-3 px-4 rounded hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
