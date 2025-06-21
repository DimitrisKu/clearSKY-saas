import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/authService";

const Logout = (): React.ReactElement => {
  const navigate = useNavigate();
  const [done, setDone] = useState(false);

  useEffect(() => {
    const doLogout = async () => {
      await authService.logout();
      setDone(true);
    };
    doLogout();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      {done ? (
        <>
          <h1 className="text-2xl font-bold mb-4">You have successfully logged out.</h1>
          <button
            onClick={() => navigate("/")}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Return to Login
          </button>
        </>
      ) : (
        <p className="text-lg text-gray-600">Logging you out...</p>
      )}
    </div>
  );
};

export default Logout;
