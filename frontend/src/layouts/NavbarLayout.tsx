import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/logout");
  };

  return (
    <nav className="w-full bg-blue-600 text-white px-6 py-3 shadow-md flex justify-between items-center">
      <div className="text-xl font-semibold">clearSKY Dashboard</div>
      <button
        onClick={handleLogout}
        className="bg-white text-blue-600 px-3 py-1 rounded hover:bg-gray-200"
      >
        Logout
      </button>
    </nav>
  );
};

export default Navbar;
