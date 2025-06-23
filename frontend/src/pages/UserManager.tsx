import React, { useState } from "react";
import axios from "axios";
import { authService } from "../services/authService";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { toast } from "react-toastify";



const UserManager = (): React.ReactElement => {
  const [role, setRole] = useState("student");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [studentId, setStudentId] = useState("");

  const API = import.meta.env.VITE_API_BASE_URL;

  const getPayload = () => {
    const payload: any = {
      username,
      password,
      role,
    };
    if (role === "student") {
      payload.student_id = studentId;
    }
    return payload;
  };

  const handleAddUser = async () => {
    try {
      await axios.post(`${API}/auth/register`, getPayload(), {
        headers: authService.getAuthHeaders(),
      });
      toast.success(" User " + username + " added successfully!");
      resetForm();
    } catch (error) {
      console.error("Add user error:", error);
      let errorMessage = "Unknown error";
      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as any).response === "object" &&
        (error as any).response !== null &&
        "data" in (error as any).response &&
        typeof (error as any).response.data === "object" &&
        (error as any).response.data !== null &&
        "error" in (error as any).response.data
      ) {
        errorMessage = (error as any).response.data.error;
      }
      toast.error(" Error adding user: " + errorMessage);
    }
  };

  const handleChangePassword = async () => {
    try {
      await axios.post(`${API}/auth/changePassword`, getPayload(), {
        headers: authService.getAuthHeaders(),
      });
      toast.success(" Password changed successfully!");
      resetForm();
    } catch (error) {
      console.error("Change password error:", error);
      let errorMessage = "Unknown error";
      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as any).response === "object" &&
        (error as any).response !== null &&
        "data" in (error as any).response &&
        typeof (error as any).response.data === "object" &&
        (error as any).response.data !== null &&
        "error" in (error as any).response.data
      ) {
        errorMessage = (error as any).response.data.error;
      }
      toast.error(" Error changing password: " + errorMessage);
    }
  };

  const resetForm = () => {
    setUsername("");
    setPassword("");
    setStudentId("");
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow rounded">
      <h2 className="text-2xl font-bold mb-4">User Manager</h2>

      <div className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Type</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full p-2 border rounded"
          >
            <option value="institution">Institution Representative</option>
            <option value="instructor">Instructor</option>
            <option value="student">Student</option>
          </select>
        </div>

        <div>
          <label className="block font-medium mb-1">Username</label>
          <input
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="Enter username"
          />
        </div>

        <div className="mb-6">
  <label className="block font-medium mb-1">Password</label>
  <div className="relative">
    <input
      type={showPassword ? "text" : "password"}
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      required
      className="w-full p-2 pr-10 border rounded"
      placeholder="Enter new password"
    />
    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      className="absolute inset-y-0 right-3 flex items-center text-gray-600"
      tabIndex={-1}
    >
      {showPassword ? <FaEyeSlash /> : <FaEye />}
    </button>
  </div>
</div>



        {role === "student" && (
          <div>
            <label className="block font-medium mb-1">Student ID</label>
            <input
              required
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full p-2 border rounded"
              placeholder="Enter student ID"
            />
          </div>
        )}

        <div className="flex space-x-4">
          <button
            onClick={handleAddUser}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Add User
          </button>

          <button
            onClick={handleChangePassword}
            className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700"
          >
            Change Password
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserManager;
