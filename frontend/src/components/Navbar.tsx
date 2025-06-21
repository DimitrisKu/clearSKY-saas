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

        <Link to="/logout" className="hover:underline">Logout</Link>
      </div>
    </nav>
  );
};

export default Navbar;
