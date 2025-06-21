import React from "react";
import { Navigate } from "react-router-dom";

type Props = {
  children: React.ReactElement;
};

const ProtectedRoute = ({ children }: Props): React.ReactElement => {
  const token = localStorage.getItem("token");

  if (!token) {
    alert("You must be logged in to access this page.");
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
