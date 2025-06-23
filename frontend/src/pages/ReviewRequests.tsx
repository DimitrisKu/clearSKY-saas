import React, { useEffect, useState } from "react";
import axios from "axios";
import { authService } from "../services/authService";
import { toast } from "react-toastify";

const API = import.meta.env.VITE_API_BASE_URL;

interface ReviewRequest {
  id: number;
  student_id: string;
  institution: string;
  course: string;
  period: string;
  status: string;
  created_at: string;
}

const ReviewRequests = () => {
  const [requests, setRequests] = useState<ReviewRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedRequest, setSelectedRequest] = useState<ReviewRequest | null>(null);
  const [replyStatus, setReplyStatus] = useState("accepted");
  const [replyMessage, setReplyMessage] = useState("");
  const [attachmentPath, setAttachmentPath] = useState("");
  const [reviewDetail, setReviewDetail] = useState<{
  course: string;
  period: string;
  message: string;
  created_at: string;
} | null>(null);


  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await axios.get(`${API}/reviews/instructor`, {
          headers: authService.getAuthHeaders(),
        });
        setRequests(res.data);
      } catch (err) {
        toast.error("Failed to fetch review requests.");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();

    const confirmed = window.confirm(
      "Are you sure you want to send this reply? This action is final."
    );
    if (!confirmed || !selectedRequest) return;

    try {
      await axios.post(
        `${API}/reviews/reply`,
        {
          review_request_id: selectedRequest.id,
          status: replyStatus,
          message: replyMessage,
          attachment_path: attachmentPath,
        },
        {
          headers: authService.getAuthHeaders(),
        }
      );

      toast.success("Reply sent successfully.");
      setSelectedRequest(null);
    } catch (err) {
      toast.error("Failed to send reply.");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Review Requests</h1>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : requests.length === 0 ? (
        <p className="text-gray-500">No review requests found.</p>
      ) : (
        <table className="w-full text-sm border mb-8">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="px-3 py-2 border">Course</th>
              <th className="px-3 py-2 border">Exam Period</th>
              <th className="px-3 py-2 border">Student ID</th>
              <th className="px-3 py-2 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-3 py-2 border">{r.course}</td>
                <td className="px-3 py-2 border">{r.period}</td>
                <td className="px-3 py-2 border">{r.student_id}</td>
                <td className="px-3 py-2 border">
                  <button
                   onClick={async () => {
                      setSelectedRequest(r);
                      setReplyStatus("accepted");
                      setReplyMessage("");
                      setAttachmentPath("");

                      try {
                        console.log("Fetching review details for ID:", r.id);
                        const res = await axios.post(`${API}/reviews/view`, {
                          course: null,
                          period: null,
                          id: r.id,
                        }, {
                          headers: authService.getAuthHeaders(),
                        });
                        console.log("Review details fetched:", res);

                        if (Array.isArray(res.data) && res.data.length > 0) {
                          setReviewDetail(res.data[0]); // ✅ Use the first item
                        } else {
                          setReviewDetail(null);
                        }
                      } catch {
                        toast.error("Failed to fetch review details.");
                        setReviewDetail(null);
                      }
                    }}
                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition"
                  >
                    Reply
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selectedRequest && (
  <div className="mt-8 border-t pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
    {/* Left: Review Request Detail */}
    <div>
      <h2 className="text-xl font-semibold mb-4">Review Request</h2>
      {reviewDetail ? (
        <div className="space-y-2">
          <p>
            <strong>Course:</strong> {reviewDetail.course}
          </p>
          <p>
            <strong>Exam Period:</strong> {reviewDetail.period}
          </p>
          <p>
            <strong>Message:</strong> {reviewDetail.message}
          </p>
          <p>
            <strong>Requested At:</strong>{" "}
            {new Date(reviewDetail.created_at).toLocaleString()}
          </p>
        </div>
      ) : (
        <p className="text-gray-500">No details available.</p>
      )}
    </div>

    {/* Right: Reply Form */}
    <div>
      <h2 className="text-xl font-semibold mb-4">Send Reply</h2>
      <form onSubmit={handleSubmitReply} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Action:</label>
          <select
            value={replyStatus}
            onChange={(e) => setReplyStatus(e.target.value)}
            className="w-full p-2 border rounded"
          >
            <option value="accepted">Accept</option>
            <option value="denied">Deny</option>
          </select>
        </div>

        <div>
          <label className="block font-medium mb-1">Message to Student:</label>
          <textarea
            value={replyMessage}
            onChange={(e) => setReplyMessage(e.target.value)}
            className="w-full p-2 border rounded"
            rows={4}
            maxLength={500}
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-1">File Link (optional):</label>
          <input
            type="url"
            value={attachmentPath}
            onChange={(e) => setAttachmentPath(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="https://drive.google.com/..."
          />
        </div>

        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
        >
          Send Reply
        </button>
      </form>
    </div>
  </div>
)}

    </div>
  );
};

export default ReviewRequests;
