import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend, ResponsiveContainer
} from "recharts";
import { authService } from "../services/authService";
import { normalizeGrades, groupAndNormalizeByQuestion } from "../utils/statisticsUtils";

// Data types
interface Course {
  course_name: string;
  exam_period: string;
  initial_submission: string;
  final_submission: string | null;
}

interface GradeCount {
  grade: number;
  count: number;
}

interface QuestionChart {
  [question_label: string]: GradeCount[];
}

const COLORS = ["#3b82f6", "#6366f1", "#10b981", "#f59e0b", "#ef4444", "#a855f7", "#14b8a6", "#e11d48", "#0ea5e9", "#facc15", "#84cc16"];

const Statistics = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [gradeDistribution, setGradeDistribution] = useState<GradeCount[]>([]);
  const [questionCharts, setQuestionCharts] = useState<QuestionChart>({});
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  const API = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    axios.get(`${API}/grades/available`, {
      headers: authService.getAuthHeaders(),
    })
      .then((res) => setCourses(res.data.courses))
      .catch((err) => console.error("Courses fetch failed:", err));
  }, []);

  const fetchStatistics = (course: Course) => {
    setSelectedCourse(course);
    setActiveQuestionIndex(0);
    const params = new URLSearchParams({
      course: course.course_name,
      exam_period: course.exam_period,
    });

    axios.get(`${API}/grades/statistics?${params.toString()}`, {
      headers: authService.getAuthHeaders(),
    })
      .then((res) => {
        setGradeDistribution(normalizeGrades(res.data.grade_distribution));
        setQuestionCharts(groupAndNormalizeByQuestion(res.data.analytic_distribution));
      })
      .catch((err) => console.error("Statistics fetch failed:", err));
  };

  const questionLabels = Object.keys(questionCharts);
  const activeLabel = questionLabels[activeQuestionIndex];
  const activeData = questionCharts[activeLabel] || [];

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Available Courses</h1>

        {selectedCourse && (
            <button
            onClick={() => {
                setSelectedCourse(null);
                setGradeDistribution([]);
                setQuestionCharts({});
            }}
            className="text-sm bg-gray-200 hover:bg-gray-300 text-black px-3 py-1 rounded flex items-center gap-1"
            >
            <span>←</span> Courses
            </button>
        )}
        </div>

      <table className="w-full bg-white shadow rounded mb-6 text-sm">
        <thead>
          <tr className="bg-gray-200 text-left">
            <th className="p-2">Course name</th>
            <th className="p-2">Exam period</th>
            <th className="p-2">Initial grades</th>
            <th className="p-2">Final grades</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course, idx) => (
            <tr
              key={idx}
              onClick={() => fetchStatistics(course)}
              className="cursor-pointer hover:bg-blue-50"
            >
              <td className="p-2">{course.course_name}</td>
              <td className="p-2">{course.exam_period}</td>
              <td className="p-2">{course.initial_submission || "-"}</td>
              <td className="p-2">{course.final_submission || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>


        {gradeDistribution.length > 0  && selectedCourse && (
        <div className="bg-white p-6 shadow rounded">
            <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">{selectedCourse?.course_name}</h3>
            {activeData.length > 0 && (
            <div className="space-x-2">
                <button
                onClick={() => setActiveQuestionIndex(i => (i - 1 + questionLabels.length) % questionLabels.length)}
                className="px-3 py-1 bg-gray-200 rounded"
                >
                ←
                </button>
                <button
                onClick={() => setActiveQuestionIndex(i => (i + 1) % questionLabels.length)}
                className="px-3 py-1 bg-gray-200 rounded"
                >
                →
                </button>
            </div>
            )}
            </div>

            <div className="grid grid-cols-2 gap-6">
            {/* Overall Grade Distribution */}
            <div className="bg-white p-4 rounded shadow">
                <h4 className="text-sm font-semibold mb-2">Grade Distribution</h4>
                <ResponsiveContainer width="100%" height={250}>
                <BarChart data={gradeDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="grade" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3b82f6" />
                </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Question-Specific Chart */}
            {activeData.length > 0 && (
              <div className="bg-white p-4 rounded shadow">
                <h4 className="text-sm font-semibold mb-2">Question {activeLabel}</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={activeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="grade" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            </div>
        </div>
        )}

    </div>
  );
};

export default Statistics;
