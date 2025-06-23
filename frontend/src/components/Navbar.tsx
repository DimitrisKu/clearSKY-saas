import { Link } from "react-router-dom";
import { authService } from "../services/authService";

const Navbar = () => {
  const user = authService.getUser();
  if (!user) return null;

  return (
    <nav className="bg-blue-600 text-white px-6 py-3 flex items-center justify-between shadow">
      {/* Left: Brand */}
      <div className="text-xl font-semibold tracking-wide">Clear Sky</div>

      {/* Right: Navigation buttons */}
      <div className="flex space-x-6 items-center">
        <Link to="/dashboard" className="hover:underline">
          Dashboard
        </Link>

        <Link to="/statistics" className="hover:underline">
          Statistics
        </Link>

        {user.role === "institution" && (
          <Link to="/user-manager" className="hover:underline">
            User Manager
          </Link>
        )}
        
        {user?.role === "student" && (
          <Link to="/viewgrades" className="hover:underline">View Grades</Link>
        )}
        {user?.role === "instructor" && (
          <Link to="/postgrades" className="hover:underline">Post Grades</Link>
        )}
        {user?.role === "instructor" && (
          <Link to="/review-requests" className="hover:underline">Review Requests</Link>
        )}

        <Link to="/logout" className="hover:underline">
          Logout
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
