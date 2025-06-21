import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Logout = (): React.ReactElement => {
  const navigate = useNavigate();
  const [loggedOut, setLoggedOut] = useState(false);

  useEffect(() => {
    const logoutUser = async () => {
      const token = localStorage.getItem("token");

      try {
        await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/auth/logout`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      } catch (err) {
        console.warn("Logout request failed or user was already logged out.");
      } finally {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setLoggedOut(true);
      }
    };

    logoutUser();
  }, []);

  if (!loggedOut) {
    return <div className="p-6">Logging you out...</div>;
  }

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-gray-100 text-center">
      <h1 className="text-2xl font-bold mb-4">You have successfully logged out.</h1>
      <button
        onClick={() => navigate("/")}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        Return to Login
      </button>
    </div>
  );
};

export default Logout;
