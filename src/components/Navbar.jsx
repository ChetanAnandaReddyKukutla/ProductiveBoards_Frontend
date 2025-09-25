// components/Navbar.jsx
import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, booting } = useContext(AuthContext);
  const displayName = user?.username || user?.email?.split("@")[0];

  return (
    <nav className="bg-blue-700 text-white px-8 py-5 flex justify-between items-center shadow-lg border-b border-blue-800">
      <Link to="/dashboard" className="text-3xl font-extrabold tracking-tight">ProductiveBoards</Link>

      {booting ? null : (
        user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm md:text-lg font-semibold bg-blue-900/70 px-3 py-1 rounded">
              {displayName}
            </span>
            <button
              onClick={logout}
              className="bg-red-500 px-4 py-2 rounded-lg hover:bg-red-600 font-bold transition"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link to="/login" className="bg-white text-blue-700 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50 transition">
              Login
            </Link>
            <Link to="/signup" className="bg-blue-500 px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 transition">
              Sign up
            </Link>
          </div>
        )
      )}
    </nav>
  );
}
