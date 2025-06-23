import React, { useState } from "react";
import axios from "axios";
import { authService } from "../services/authService";
import { toast } from "react-toastify";

const PostGrades = () => {
  const [file, setFile] = useState<File | null>(null);
  const [gradesType, setGradesType] = useState<"initial" | "final">("final");
  const [parsedInfo, setParsedInfo] = useState<{
    course_name: string;
    exam_period: string;
    number_of_grades: number;
  } | null>(null);

  const API = import.meta.env.VITE_API_BASE_URL;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setParsedInfo(null);
  };

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(`${API}/grades/validateExcel`, formData,  {
        headers: authService.getAuthHeaders(),
      });

      setParsedInfo(response.data);
    } catch (err) {
      console.error("Validation failed:", err);
      let errorMessage = "Unknown error";
      if (
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as any).response === "object" &&
        (err as any).response !== null &&
        "data" in (err as any).response &&
        typeof (err as any).response.data === "object" &&
        (err as any).response.data !== null &&
        "error" in (err as any).response.data
      ) {
        errorMessage = (err as any).response.data.error;
      }
      toast.error("Validation failed: " + errorMessage);
    }
  };

  const handleCancel = () => {
    setFile(null);
    setParsedInfo(null);
  };

  const handleConfirmUpload = async () => {
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  try {
    const endpoint = `${API}/grades/upload/${gradesType}`;
    const response = await axios.post(endpoint, formData, {
        headers: authService.getAuthHeaders(),
    });

    toast.success(`Grades uploaded successfully! ${gradesType.toUpperCase()} grades posted.`);
    setFile(null);
    setParsedInfo(null);
  } catch (err) {
    console.error("Upload failed:", err);
    let errorMessage = "Unknown error";
    if (
      typeof err === "object" &&
      err !== null &&
      "response" in err &&
      typeof (err as any).response === "object" &&
      (err as any).response !== null &&
      "data" in (err as any).response &&
      typeof (err as any).response.data === "object" &&
      (err as any).response.data !== null &&
      "error" in (err as any).response.data
    ) {
      errorMessage = (err as any).response.data.error;
    }
    toast.error("Upload failed: " + errorMessage);
  }
};


  return (
    <div className="p-8 space-y-8">
      <div className="border rounded shadow p-4 bg-white">
        <h2 className="text-lg font-semibold mb-4">Post Grades</h2>
            <p className="mb-4">
            Upload an XLSX file containing grades for the course. You can submit either initial or final grades.</p>
        <div className="flex flex-wrap items-center space-x-4 mb-4">
          <select
            className="border px-2 py-1 rounded"
            value={gradesType}
            onChange={(e) => setGradesType(e.target.value as "initial" | "final")}
          >
            <option value="initial">Initial</option>
            <option value="final">Final</option>
          </select>

          <input
            type="file"
            accept=".xlsx"
            className="border px-2 py-1 rounded"
            onChange={handleFileChange}
          />
          <button
            onClick={handleUpload}
            className="bg-gray-300 hover:bg-gray-400 px-3 py-1 rounded"
            disabled={!file}
          >
            Submit {gradesType.toUpperCase()} grades
          </button>
        </div>
      </div>

      <div className="border rounded shadow p-4 bg-white">
        <h2 className="text-lg font-semibold mb-4">XLSX file parsing</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Course:</label>
            <input
              type="text"
              className="w-full border px-2 py-1 rounded"
              readOnly
              value={parsedInfo?.course_name || ""}
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Period:</label>
            <input
              type="text"
              className="w-full border px-2 py-1 rounded"
              readOnly
              value={parsedInfo?.exam_period || ""}
            />
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium">n. of grades</label>
              <input
                type="text"
                className="w-full border px-2 py-1 rounded"
                readOnly
                value={parsedInfo?.number_of_grades ?? ""}
              />
            </div>

            <button
              onClick={handleConfirmUpload}// to be implemented later
              disabled={!parsedInfo}
              className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
            >
              CONFIRM
            </button>

            <button
              onClick={handleCancel}
              disabled={!parsedInfo}
              className="bg-gray-300 hover:bg-gray-400 px-3 py-1 rounded"
            >
              CANCEL
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostGrades;
