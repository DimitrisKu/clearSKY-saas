import { Link } from "react-router-dom";
import { authService } from "../services/authService";

const Navbar = (): React.ReactElement => {
  const user = authService.getUser();

  return (
    <nav className="bg-blue-700 text-white px-4 py-3 flex justify-between items-center">
      <div className="text-lg font-bold">Clear Sky</div>
      <div className="space-x-4">
        <Link to="/dashboard" className="hover:underline">Dashboard</Link>

        {user?.role === "institution" && (
          <Link to="/user-manager" className="hover:underline">User Manager</Link>
        )}

        {user?.role === "student" && (
          <Link to="/viewgrades" className="hover:underline">View Grades</Link>
        )}
        {user?.role === "instructor" && (
          <Link to="/postgrades" className="hover:underline">Post Grades</Link>
        )}

        <Link to="/statistics" className="hover:underline">Statistics</Link>

        <Link
          to="/logout"
          className="bg-white text-blue-700 font-semibold px-3 py-1 rounded hover:bg-gray-100 transition"
        >
          Logout
        </Link>

      </div>
    </nav>
  );
};

export default Navbar;
