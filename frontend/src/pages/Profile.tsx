import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User } from "../types";

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    YOB: 1990,
    gender: "Male" as "Male" | "Female",
  });
  const [originalData, setOriginalData] = useState({
    name: "",
    YOB: 1990,
    gender: "Male" as "Male" | "Female",
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      navigate("/login");
      return;
    }
    const userData = JSON.parse(storedUser);
    setUser(userData);
    const initialData = {
      name: userData.name,
      YOB: userData.YOB,
      gender: userData.gender,
    };
    setFormData(initialData);
    setOriginalData(initialData);
  }, [navigate]);

  // Check if form has changes (ignore whitespace-only changes in name)
  const hasChanges = () => {
    const nameChanged = formData.name.trim() !== originalData.name.trim();
    return (
      nameChanged ||
      formData.YOB !== originalData.YOB ||
      formData.gender !== originalData.gender
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      // Call API to update profile
      const response = await fetch("http://localhost:5000/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        // Update user in localStorage
        const updatedUser = { ...user, ...data.data.member };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
        // Update original data to reflect saved changes
        const newData = {
          name: updatedUser.name,
          YOB: updatedUser.YOB,
          gender: updatedUser.gender,
        };
        setFormData(newData);
        setOriginalData(newData);
        setMessage("Profile updated successfully!");
        setTimeout(() => setMessage(""), 3000);
      } else {
        setMessage(data.message || "Failed to update profile");
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (error) {
      console.error("Update profile error:", error);
      setMessage("Unable to connect to server. Please try again.");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 mb-6 hover:bg-white rounded-xl transition-colors group"
        >
          <svg
            className="w-5 h-5 group-hover:-translate-x-1 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          <span className="font-medium">Back to Home</span>
        </Link>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-black via-gray-800 to-black px-8 py-8 text-white">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-3xl font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-1">My Profile</h2>
                <p className="text-gray-300 text-sm flex items-center gap-2">
                  <span className="px-2 py-1 bg-white/20 rounded-md text-xs font-medium">
                    {user.isAdmin ? "👑 Admin" : "✨ Member"}
                  </span>
                  <span>{user.email}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="p-8">
            {message && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 text-green-800 mb-6 rounded-full px-6 py-4 shadow-lg flex items-center gap-3 animate-[scale-in_0.3s_ease-out]">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-check text-white text-lg"></i>
                </div>
                <span className="font-semibold text-base">{message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-col gap-4">
                <label className="font-semibold text-gray-800 flex items-center gap-2">
                  Email Address
                  <span className="text-xs text-gray-500 ml-2">
                    Cannot be changed
                  </span>
                </label>
                <input
                  type="email"
                  value={user.email}
                  className="bg-gray-100 rounded-xl px-5 py-3 text-gray-600 border border-gray-200 shadow-sm focus:outline-none cursor-not-allowed"
                  disabled
                />
              </div>

              <div className="flex flex-col gap-4">
                <label className="font-semibold text-gray-800 flex items-center gap-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="bg-white rounded-xl px-5 py-3 border border-gray-200 shadow-sm focus:outline-none focus:border-black"
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="flex flex-col gap-4">
                  <label className="font-semibold text-gray-800 flex items-center gap-2">
                    Year of Birth
                  </label>
                  <input
                    type="number"
                    value={formData.YOB}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        YOB: parseInt(e.target.value),
                      })
                    }
                    min="1900"
                    max="2024"
                    className="bg-white rounded-xl px-5 py-3 border border-gray-200 shadow-sm focus:outline-none focus:border-black"
                    placeholder="1990"
                    required
                  />
                </div>
                <div className="flex flex-col gap-4">
                  <label className="font-semibold text-gray-800 flex items-center gap-2">
                    Gender
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        gender: e.target.value as "Male" | "Female",
                      })
                    }
                    className="bg-white rounded-xl px-5 py-3 border border-gray-200 shadow-sm focus:outline-none focus:border-black cursor-pointer"
                    required
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={!hasChanges()}
                  className={`w-full flex items-center justify-center gap-2 rounded-xl px-8 py-4 font-bold transition-all duration-200 shadow text-base ${
                    hasChanges()
                      ? "bg-black text-white hover:bg-gray-800 hover:scale-[1.01] cursor-pointer"
                      : "bg-gray-200 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  <span className="text-xl">✓</span>
                  Update Profile
                </button>
              </div>
            </form>

            <hr className="my-8" />

            <div className="grid grid-cols-2 gap-4">
              <Link
                to="/change-password"
                className="flex items-center justify-center gap-2 border border-gray-300 rounded-xl px-6 py-4 font-semibold bg-white hover:bg-gray-50 transition-all duration-200 shadow"
              >
                <span className="text-xl">
                  <i className="fas fa-lock"></i>
                </span>
                Change Password
              </Link>
              <Link
                to="/"
                className="flex items-center justify-center gap-2 border border-gray-300 rounded-xl px-6 py-4 font-semibold bg-white hover:bg-gray-50 transition-all duration-200 shadow"
              >
                <span className="text-xl">
                  <i className="fas fa-home"></i>
                </span>
                Back to Home
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-6 bg-white rounded-2xl shadow-md p-6">
          <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
            <i className="fas fa-info-circle text-gray-600"></i>
            Account Information
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-gray-500 mb-1">Account Type</p>
              <p className="font-semibold">
                {user.isAdmin ? "Administrator" : "Standard Member"}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-gray-500 mb-1">Age</p>
              <p className="font-semibold">
                {new Date().getFullYear() - user.YOB} years old
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
