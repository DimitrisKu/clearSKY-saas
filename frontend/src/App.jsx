import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import React from 'react';


function App() {
  return (
    <Routes>
      {/* Redirect από το / στο /login */}
      <Route path="/" element={<Navigate to="/login" replace />} />


      {/* Login page */}
      <Route path="/login" element={<Login />} />

      {/* Προστατευμένη σελίδα */}
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}

export default App;
