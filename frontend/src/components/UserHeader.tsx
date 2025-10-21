import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User } from "../types";
import axios from "axios";

const UserHeader: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = async () => {
    const token = localStorage.getItem("token");
    try {
      await axios.post(
        "http://localhost:5000/api/auth/logout",
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    } catch (error) {
      // Ignore error, always clear local
    }
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
  };

  return (
    <div className="flex items-center justify-between">
      <Link
        to="/"
        className="text-2xl font-bold tracking-tight hover:opacity-80 transition-opacity text-black"
      >
        Araluxe
      </Link>

      <div className="flex gap-2 items-center">
        {user ? (
          <>
            {user.isAdmin && (
              <Link
                to="/admin/dashboard"
                className="btn btn-sm bg-yellow-500 p-2  hover:bg-yellow-600 text-black border-none rounded-lg px-5 transition-all duration-200"
              >
                <i className="fas fa-crown mr-1"></i>Admin
              </Link>
            )}
            <Link
              to="/profile"
              className="flex items-center gap-2 bg-gray-50 text-gray-700 border border-gray-200 rounded-lg px-5 py-2 font-medium transition-all duration-200 hover:bg-gray-100"
            >
              <i className="fas fa-user text-gray-500"></i>
              {user.name}
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-gray-100 text-gray-700 border border-gray-200 rounded-lg px-5 py-2 font-medium transition-all duration-200 hover:bg-gray-200"
            >
              <i className="fas fa-sign-out-alt text-gray-500"></i>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/register"
              className="btn btn-ghost btn-sm text-gray-700 hover:bg-gray-100 rounded-full px-5 transition-all duration-200"
            >
              Register
            </Link>
            <Link
              to="/login"
              className="btn btn-sm bg-black hover:bg-gray-800 text-white border-none rounded-full px-5 transition-all duration-200"
            >
              Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default UserHeader;
