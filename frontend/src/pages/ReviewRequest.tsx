import { useEffect, useState } from "react";
import axios from "axios";
import { authService } from "../services/authService";

interface Course {
  course: string;
  period: string;
  status: "initial" | "final";
}

const ReviewRequest = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [message, setMessage] = useState("");

  const API = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get(`${API}/grades/available`, {
          headers: authService.getAuthHeaders(),
        });
        console.log("Courses API response:", response.data);

        setCourses(response.data.courses);
      } catch (error) {
        console.error("Error fetching courses:", error);
      }
    };

    fetchCourses();
  }, []);

  const handleAskForReview = (course: Course) => {
    setSelectedCourse(course);
    setMessage(""); // Reset message
  };

  const handleSubmit = async () => {
    if (!selectedCourse) return;

    try {
      await axios.post(
        `${API}/reviews/request`,
        {
          course: selectedCourse.course,
          period: selectedCourse.period,
          message: message,
        },
        {
          headers: {
            ...authService.getAuthHeaders(),
            "Content-Type": "application/json",
          },
        }
      );

      alert("Review request submitted!");
      setSelectedCourse(null);
    } catch (error) {
      console.error("Error submitting review request:", error);
      alert("Failed to submit request.");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Review Request</h1>

      {/* Top Table */}
      <div className="overflow-x-auto mb-6">
        <table className="w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-4 py-2">Course</th>
              <th className="border px-4 py-2">Period</th>
              <th className="border px-4 py-2">Grading Status</th>
              <th className="border px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c, idx) => (
              <tr key={idx} className="text-center">
                <td className="border px-4 py-2">{c.course}</td>
                <td className="border px-4 py-2">{c.period}</td>
                <td className="border px-4 py-2">
                  {c.status === "initial" ? "Open" : "Closed"}
                </td>
                <td className="border px-4 py-2">
                  <button
                    onClick={() => handleAskForReview(c)}
                    disabled={c.status !== "initial"}
                    className={`px-4 py-1 rounded ${
                      c.status === "initial"
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : "bg-gray-300 text-gray-600 cursor-not-allowed"
                    }`}
                  >
                    Ask for review
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Form */}
      {selectedCourse && (
        <div className="border-t pt-6 mt-6">
          <h2 className="text-xl font-semibold mb-2">
            Request Review: {selectedCourse.course} ({selectedCourse.period})
          </h2>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, 200))}
            placeholder="Write a message to your instructor (max 200 characters)"
            className="w-full h-24 border p-2 rounded mb-4"
          />

          <button
            onClick={handleSubmit}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Submit My Request
          </button>
        </div>
      )}
    </div>
  );
};

export default ReviewRequest;
