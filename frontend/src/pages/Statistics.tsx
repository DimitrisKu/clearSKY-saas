import { useEffect, useState } from "react";
import axios from "axios";

interface Course {
  course_name: string;
  exam_period: string;
  initial_submission: string;
  final_submission: string | null;
}

interface ChartData {
  label: string;
  values: number[];
}

const StatisticsPage = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [stats, setStats] = useState<ChartData[]>([]);
  const API = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    axios.get(`${API}/grades/available`)
      .then(res => setCourses(res.data.courses))
      .catch(err => console.error(err));
  }, [API]);

  const fetchStatistics = (course: Course) => {
    setSelectedCourse(course);
    const params = new URLSearchParams({
      course: course.course_name,
      exam_period: course.exam_period
    });
    axios.get(`${API}/grades/statistics?${params.toString()}`)
      .then(res => setStats(res.data))
      .catch(err => console.error(err));
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Available course statistics</h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded">Go to my courses</button>
      </header>

      <table className="w-full bg-white shadow rounded mb-6 text-sm">
        <thead>
          <tr className="bg-gray-200 text-left">
            <th className="p-2">Course name</th>
            <th className="p-2">Exam period</th>
            <th className="p-2">Initial grades submission</th>
            <th className="p-2">Final grades submission</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course, idx) => (
            <tr
              key={idx}
              className="cursor-pointer hover:bg-blue-50"
              onClick={() => fetchStatistics(course)}
            >
              <td className="p-2">{course.course_name}</td>
              <td className="p-2">{course.exam_period}</td>
              <td className="p-2">{course.initial_submission || "-"}</td>
              <td className="p-2">{course.final_submission || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedCourse && stats.length > 0 && (
        <section className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white shadow rounded p-4">
              <h3 className="font-semibold mb-2">{stat.label}</h3>
              <div className="text-xs text-gray-500">Chart for {stat.label} goes here</div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};

export default StatisticsPage;
