import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/auth/Login";
import Dashboard from "./pages/institution/Dashboard";
import UserManagement from "./pages/institution/UserManagement";
import ProtectedRoute from "./components/ProtectedRoute";
import StudentDashboard from "./pages/student/Dashboard";


function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      <Route
        path="/institution/dashboard"
        element={
          <ProtectedRoute allowedRoles={["institution"]}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/institution/user-management"
        element={
          <ProtectedRoute allowedRoles={["institution"]}>
            <UserManagement />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<div>404 - Page not found</div>} />
    </Routes>
  );
}

export default App;
