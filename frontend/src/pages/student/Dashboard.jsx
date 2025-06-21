import React, { useState, useEffect } from "react";
import axios from "../../api/axios";
import { useAuth } from "../../context/authContext.jsx";
import { useNavigate } from "react-router-dom";

export default function StudentDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [grades, setGrades] = useState([]);
  const [reviewMessage, setReviewMessage] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const fetchGrades = async () => {
    try {
      const res = await axios.get("/grades/view?course=3205&exam_period=2024-2025 ΧΕΙΜ 2024");
      setGrades(res.data);
    } catch (err) {
      console.error("Failed to fetch grades", err);
    }
  };

  const submitReviewRequest = async () => {
    try {
      await axios.post("/reviews/request", {
        course: "3205", // for now, hardcoded
        period: "2024-2025 ΧΕΙΜ 2024",
        message: reviewMessage,
      });
      alert("Review request submitted.");
      setReviewMessage("");
    } catch (err) {
      alert("Error submitting review");
    }
  };

  useEffect(() => {
    fetchGrades();
  }, []);

  return (
    <div className="p-4">
      <div className="flex justify-between mb-4">
        <h1 className="text-xl font-bold">Student Dashboard</h1>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-600 text-white rounded"
        >
          Logout
        </button>
      </div>

      <h2 className="text-lg font-semibold mb-2">Grades</h2>
      <ul className="mb-4">
        {grades.length === 0 ? (
          <li>No grades available</li>
        ) : (
          grades.map((g, i) => (
            <li key={i}>
              {g.course}: {g.grade}
            </li>
          ))
        )}
      </ul>

      <h2 className="text-lg font-semibold mb-2">Request Grade Review</h2>
      <textarea
        value={reviewMessage}
        onChange={(e) => setReviewMessage(e.target.value)}
        className="w-full border p-2 mb-2"
        placeholder="Write your review message..."
      />
      <button
        onClick={submitReviewRequest}
        className="px-4 py-2 bg-blue-600 text-white rounded"
      >
        Submit Review Request
      </button>
    </div>
  );
}
