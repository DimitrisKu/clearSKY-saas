import { useEffect, useState } from "react";
import axios from "axios";
import { authService } from "../services/authService";
import { toast } from "react-toastify";

interface Course {
  course_name: string;
  exam_period: string;
  final_submission: string | null;
}

const ViewGrades = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [message, setMessage] = useState("");
  const [viewedGrade, setViewedGrade] = useState<null | {
    course: string;
    exam_period: string;
    status: string;
    grade: string | null;
    analytic_grades: { question: string; grade: string }[];
  }>(null);
  const [reviewReply, setReviewReply] = useState<null | {
  reply: {
    id: number;
    review_request_id: number;
    status: string;
    message: string;
    attachment_path?: string;
    ack: boolean;
    replied_at: string;
  };
  request: {
    course: string;
    exam_period: string;
    message: string;
    created_at: string;
  };
}>(null);


  const API = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get(`${API}/grades/available`, {
          headers: authService.getAuthHeaders(),
        });
        setCourses(response.data.courses);
      } catch (error) {
        toast.error("Failed to fetch courses.");
      }
    };

    fetchCourses();
  }, []);

  const handleAskForReview = (course: Course) => {
    setSelectedCourse(course);
    setViewedGrade(null); // reset viewed grade
    setReviewReply(null); // ⬅️ hide review reply
    setMessage("");
  };
  const handleViewGrades = async (course: Course) => {
    setSelectedCourse(null); // hide review form
    setReviewReply(null); // ⬅️ hide review reply
    try {
      const res = await axios.get(`${API}/grades/view`, {
        params: {
          course: course.course_name,
          exam_period: course.exam_period,
        },
        headers: authService.getAuthHeaders(),
      });
      const data = res.data;

      const analytics = Array.isArray(data.analytic_grades)
        ? data.analytic_grades
        : [data.analytic_grades]; // wrap object in array if needed

      setViewedGrade({
        ...data,
        analytic_grades: analytics,
      });

      console.log("Grade response:", res.data);

    } catch (err) {
      toast.error("Failed to fetch grades.");
      setViewedGrade(null);
    }
  };

  const handleSubmit = async () => {
    if (!selectedCourse) return;

          const confirmed = window.confirm(
        "Are you sure you want to submit this review request?\n\nThis action is final and cannot be changed."
      );

      if (!confirmed) return;

      try {
      await axios.post(

        `${API}/reviews/request`,
        {
          course: selectedCourse.course_name,
          period: selectedCourse.exam_period,
          message,
        },
        {
          headers: {
            ...authService.getAuthHeaders(),
            "Content-Type": "application/json",
          },
        }
      );

      toast.success("Review request submitted!");
      setSelectedCourse(null);
    } catch (error) {
      console.error("Review request failed:", error);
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
      toast.error("Submission failed:"+ " " + errorMessage);
    }
  };
  const handleViewReviewReply = async (course: Course) => {
  setSelectedCourse(null);
  setViewedGrade(null);
  setReviewReply(null);

  const bodyreview = {
    course: course.course_name,
    period: course.exam_period,
    id: null,
  };
  const bodyreply = {
    course: course.course_name,
    period: course.exam_period,
    reviewId: null,
  };

  try {
    const replyRes = await axios.post(`${API}/replies/view`, 
      bodyreply
    ,{
      headers: authService.getAuthHeaders(),
    });

    const reviewRes = await axios.post(`${API}/reviews/view`, 
      bodyreview
    ,{
      headers: authService.getAuthHeaders(),
    });
    console.log("Reply response:", replyRes.data);
    console.log("Review response:", reviewRes.data);
    setReviewReply({
      reply: replyRes.data[0],
      request: reviewRes.data[0],
    });
  } catch (err) {
    toast.error("No reply available or request failed.");
  }
};
const handleAcknowledge = async (requestId: number) => {
  try {
    await axios.post(
      `${API}/reviews/ack`,
      { review_request_id: requestId },
      { headers: authService.getAuthHeaders() }
    );

    toast.success("Reply acknowledged");
    // Refresh reply state
    setReviewReply((prev) =>
      prev ? { ...prev, reply: { ...prev.reply, ack: true } } : prev
    );
  } catch {
    toast.error("Failed to acknowledge reply.");
  }
};



  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-semibold mb-6 text-center">View Grades</h1>

      {/* Modern Table */}
      <div className="overflow-x-auto rounded shadow">
        <table className="w-full text-sm text-left text-gray-700 border">
          <thead className="bg-blue-100 text-gray-800 uppercase text-xs">
            <tr>
              <th className="px-4 py-3 border">Course</th>
              <th className="px-4 py-3 border">Exam Period</th>
              <th className="px-4 py-3 border">Status</th>
              <th className="px-4 py-3 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c, idx) => {
              const isOpen = c.final_submission === null;
              return (
                <tr key={idx} className="bg-white hover:bg-gray-50 transition">
                  <td className="px-4 py-2 border">{c.course_name}</td>
                  <td className="px-4 py-2 border">{c.exam_period}</td>
                  <td className="px-4 py-2 border">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        isOpen ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {isOpen ? "Open" : "Closed"}
                    </span>
                  </td>
                  <td className="px-4 py-2 border flex flex-col gap-2">
                    <button
                      onClick={() => handleViewGrades(c)}
                      className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm hover:bg-blue-700 transition"
                    >
                      View My Grades
                    </button>

                    <button
                      onClick={() => handleAskForReview(c)}
                      disabled={!isOpen}
                      className={`px-3 py-1.5 rounded text-sm transition ${
                        isOpen
                          ? "bg-blue-600 text-white hover:bg-blue-700"
                          : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      }`}
                    >
                      Ask for Review
                    </button>
                    <button
                      onClick={() => handleViewReviewReply(c)}
                      className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm hover:bg-blue-700 transition"
                    >
                      View Review Reply
                    </button>

                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Review Form */}
      {selectedCourse && (
        <div className="mt-8 border-t pt-6">
          <h2 className="text-xl font-semibold mb-4">
            Request Review for:{" "}
            <span className="text-blue-700">
              {selectedCourse.course_name} ({selectedCourse.exam_period})
            </span>
          </h2>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, 200))}
            placeholder="Message to instructor (max 200 characters)"
            className="w-full border rounded p-3 mb-4 resize-none shadow-sm"
            rows={4}
          />

          <button
            onClick={handleSubmit}
            className="bg-green-600 text-white px-5 py-2 rounded hover:bg-green-700 transition"
          >
            Submit My Request
          </button>
        </div>
      )}
      {viewedGrade && (
  <div className="mt-8 border-t pt-6">
    <h2 className="text-xl font-semibold mb-2">
      Grades for: <span className="text-blue-700">{viewedGrade.course}</span> (
      <span>{viewedGrade.exam_period}</span>)
    </h2>

    <div className="mb-3 text-sm">
      <strong>Status:</strong> {viewedGrade.status || "-"} <br />
      <strong>Total Grade:</strong> {viewedGrade.grade ?? "-"}
    </div>

    <h3 className="font-semibold mt-4 mb-2">Analytic Grades</h3>
        {Array.isArray(viewedGrade.analytic_grades) && viewedGrade.analytic_grades.length > 0 ? (
          <table className="w-full text-sm border">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="border px-3 py-1">Question</th>
                <th className="border px-3 py-1">Grade</th>
              </tr>
            </thead>
            <tbody>
              {viewedGrade.analytic_grades.map((a, i) => (
                <tr key={i}>
                  <td className="border px-3 py-1">{a.question_label}</td>
                  <td className="border px-3 py-1">{a.grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm italic text-gray-500">No analytic grades available.</p>
        )}

  </div>
)}
{reviewReply && (
  <div className="mt-10 border-t pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
    {/* Left: Original Review Request */}
    <div>
      <h3 className="text-lg font-semibold mb-2">Review Request</h3>
      <p>
        <strong>Course:</strong> {reviewReply.request.course}
      </p>
      <p>
        <strong>Period:</strong> {reviewReply.request.exam_period}
      </p>
      <p>
        <strong>Message:</strong> {reviewReply.request.message}
      </p>
      <p>
        <strong>Requested At:</strong>{" "}
        {new Date(reviewReply.request.created_at).toLocaleString()}
      </p>
    </div>

    {/* Right: Instructor Reply */}
    <div>
      <h3 className="text-lg font-semibold mb-2">Instructor Reply</h3>
      <p>
        <strong>Status:</strong> {reviewReply.reply.status}
      </p>
      <p>
        <strong>Message:</strong> {reviewReply.reply.message}
      </p>
      <p>
        <strong>Replied At:</strong>{" "}
        {new Date(reviewReply.reply.replied_at).toLocaleString()}
      </p>

      {reviewReply.reply.attachment_path && (
        <p>
          <strong>Attachment:</strong>{" "}
          <a
            href={reviewReply.reply.attachment_path}
            className="text-blue-600 underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            View File
          </a>
        </p>
      )}

      {!reviewReply.reply.ack && (
        <button
          onClick={() =>
            handleAcknowledge(reviewReply.reply.review_request_id)
          }
          className="mt-3 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
        >
          Acknowledge Reply
        </button>
      )}
    </div>
  </div>
)}



        </div>
      );
    };

    export default ViewGrades;
