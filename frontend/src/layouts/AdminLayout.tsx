import React, { useState } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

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
    navigate("/");
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  // Avatar dropdown state
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* Admin Header - modern style */}
      <header className="sticky top-0 z-50 bg-transparent">
        <div className="max-w-7xl mx-auto px-6 pt-6 flex items-center justify-between">
          {/* Logo */}
          <div className="text-2xl font-bold text-gray-900">Araluxe</div>

          {/* Centered Navigation */}
          <nav className="flex-1 flex justify-center">
            <div className="flex bg-[#f5f6fa] rounded-2xl px-2 py-1 gap-2">
              <Link
                to="/admin/dashboard"
                className={`px-6 py-2 rounded-xl font-medium transition-all text-base ${
                  isActive("/admin/dashboard")
                    ? "bg-white text-gray-900 shadow"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/admin/brands"
                className={`px-6 py-2 rounded-xl font-medium transition-all text-base ${
                  isActive("/admin/brands")
                    ? "bg-white text-gray-900 shadow"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Brands
              </Link>
              <Link
                to="/admin/perfumes"
                className={`px-6 py-2 rounded-xl font-medium transition-all text-base ${
                  isActive("/admin/perfumes")
                    ? "bg-white text-gray-900 shadow"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Perfumes
              </Link>
              <Link
                to="/admin/collectors"
                className={`px-6 py-2 rounded-xl font-medium transition-all text-base ${
                  isActive("/admin/collectors")
                    ? "bg-white text-gray-900 shadow"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Collectors
              </Link>
            </div>
          </nav>

          {/* Avatar & Dropdown */}
          <div className="relative">
            <button
              className="flex items-center gap-3 px-4 py-2 rounded-full bg-[#f5f6fa] hover:bg-[#e9ecef] transition-all focus:outline-none"
              onClick={() => setShowDropdown((v) => !v)}
            >
              <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-lg">
                A
              </div>
              <div className="text-left">
                <div className="font-semibold text-gray-900 leading-tight">
                  Admin
                </div>
                <div className="text-xs text-gray-500 leading-tight">Admin</div>
              </div>
              <svg
                className="w-4 h-4 text-gray-400 ml-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            {showDropdown && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 z-50 py-3">
                <div className="px-6 pb-2 text-xs text-gray-500 font-semibold">
                  Account
                </div>
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    navigate("/profile");
                  }}
                  className="w-full flex items-center gap-3 px-6 py-3 text-gray-900 hover:bg-gray-100 rounded-xl font-medium"
                >
                  <i className="fas fa-user text-lg"></i>
                  Profile
                </button>
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    navigate("/change-password");
                  }}
                  className="w-full flex items-center gap-3 px-6 py-3 text-gray-900 hover:bg-gray-100 rounded-xl font-medium"
                >
                  <i className="fas fa-key text-lg"></i>
                  Change Password
                </button>
                <div className="border-t my-2"></div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-6 py-3 text-red-600 hover:bg-red-50 rounded-xl font-medium"
                >
                  <i className="fas fa-sign-out-alt text-lg"></i>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <Outlet />
      </main>

      {/* Admin Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="text-center text-gray-600 text-sm">
            <p>© 2025 Araluxe Admin Panel. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AdminLayout;
