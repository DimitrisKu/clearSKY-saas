import React, { useState } from "react";
import axios from "../../api/axios";
import "./UserManagement.css";


export default function UserManagement() {
  const [role, setRole] = useState("");
  const [showOptions, setShowOptions] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [studentId, setStudentId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
    setShowOptions(false);
  };

  const handleAddUser = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "/users",
        {
          username,
          password,
          role,
          studentId: role === "student" ? studentId : undefined,
        },
        {
          headers: {
            "X-OBSERVATORY-AUTH": token,
          },
        }
      );

      setUsername("");
      setPassword("");
      setStudentId("");
      setRole("");
      setSuccessMessage("User added successfully");
      setError("");
    } catch (err) {
      console.error("Failed to add user:", err);
      setError("Could not add user");
      setSuccessMessage("");
    }
  };

  const handleChangePassword = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "/users/change-password",
        {
          username,
          newPassword,
          role,
          studentId: role === "student" ? studentId : undefined,
        },
        {
          headers: {
            "X-OBSERVATORY-AUTH": token,
          },
        }
      );

      setNewPassword("");
      setShowPasswordForm(false);
      setSuccessMessage("Password changed successfully");
      setError("");
    } catch (err) {
      console.error("Failed to change password:", err);
      setError("Could not change password");
      setSuccessMessage("");
    }
  };

return (
    <div className="user-management">
        <h2 className="user-management-title">User Management</h2>

        {error && <p className="message-error">{error}</p>}
        {successMessage && <p className="message-success">{successMessage}</p>}

        {/* Select Role */}
        <div className="user-management-field">
            <button
                className="select-role-button"
                onClick={() => setShowOptions(!showOptions)}
            >
                {role ? `Role: ${role}` : "Select Role"}
            </button>

            {showOptions && (
                <div className="select-role-options">
                    {["student", "instructor", "institution"].map((r) => (
                        <div
                            key={r}
                            className="select-role-option"
                            onClick={() => handleRoleSelect(r)}
                        >
                            {r}
                        </div>
                    ))}
                </div>
            )}
        </div>

        {/* Username */}
        <div className="user-management-field">
            <input
                type="text"
                placeholder="Username"
                className="user-management-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            />
        </div>

        {/* Password */}
        <div className="user-management-field">
            <input
                type="password"
                placeholder="Password"
                className="user-management-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
        </div>

        {/* Student ID */}
        {role === "student" && (
            <div className="user-management-field">
                <input
                    type="text"
                    placeholder="Student ID"
                    className="user-management-input"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                />
            </div>
        )}

        {/* Buttons */}
        <div className="user-management-buttons">
            <button
                onClick={handleAddUser}
                className="add-user-button"
            >
                Add User
            </button>

            <button
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                className="change-password-button"
            >
                Change Password
            </button>
        </div>

        {/* Change password form */}
        {showPasswordForm && (
            <div className="change-password-form">
                <input
                    type="password"
                    placeholder="New Password"
                    className="user-management-input"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                />

                <button
                    onClick={handleChangePassword}
                    className="submit-password-change-button"
                >
                    Submit Password Change
                </button>
            </div>
        )}
    </div>
);
}
