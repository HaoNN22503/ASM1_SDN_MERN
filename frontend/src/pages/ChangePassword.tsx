import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User } from "../types";

const ChangePassword: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      navigate("/login");
      return;
    }
    setUser(JSON.parse(storedUser));
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMessage("");

    // Validation
    if (formData.newPassword.length < 6) {
      setError("New password must be at least 6 characters long");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    if (!/(?=.*[a-zA-Z])(?=.*[0-9])/.test(formData.newPassword)) {
      setError("Password must contain both letters and numbers");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please login again");
        navigate("/login");
        return;
      }

      // Call API to change password
      const response = await fetch(
        "http://localhost:5000/api/auth/change-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword: formData.currentPassword,
            newPassword: formData.newPassword,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setMessage("Password changed successfully!");
        setFormData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setTimeout(() => {
          navigate("/profile");
        }, 2000);
      } else {
        setError(data.message || "Failed to change password");
      }
    } catch (err) {
      console.error("Change password error:", err);
      setError("Unable to connect to server. Please try again.");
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
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-black via-gray-800 to-black px-8 py-8 text-white text-center">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-key text-3xl"></i>
            </div>
            <h2 className="text-2xl font-bold">Change Password</h2>
            <p className="text-gray-300 text-sm mt-1">
              Update your account security
            </p>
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
            {error && (
              <div className="bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-300 text-red-800 mb-6 rounded-full px-6 py-4 shadow-lg flex items-center gap-3 animate-[scale-in_0.3s_ease-out]">
                <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-exclamation-triangle text-white text-lg"></i>
                </div>
                <span className="font-semibold text-base">{error}</span>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-col gap-2">
                <label className="font-semibold text-gray-800">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    value={formData.currentPassword}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        currentPassword: e.target.value,
                      })
                    }
                    placeholder="Enter current password"
                    className="bg-white rounded-xl px-5 py-3 border border-gray-200 shadow-sm focus:outline-none focus:border-black w-full pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    <i
                      className={`fas ${
                        showCurrentPassword ? "fa-eye-slash" : "fa-eye"
                      }`}
                    ></i>
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-semibold text-gray-800">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={formData.newPassword}
                    onChange={(e) =>
                      setFormData({ ...formData, newPassword: e.target.value })
                    }
                    placeholder="Enter new password"
                    className="bg-white rounded-xl px-5 py-3 border border-gray-200 shadow-sm focus:outline-none focus:border-black w-full pr-12"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    <i
                      className={`fas ${
                        showNewPassword ? "fa-eye-slash" : "fa-eye"
                      }`}
                    ></i>
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-semibold text-gray-800">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        confirmPassword: e.target.value,
                      })
                    }
                    placeholder="Re-enter new password"
                    className="bg-white rounded-xl px-5 py-3 border border-gray-200 shadow-sm focus:outline-none focus:border-black w-full pr-12"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    <i
                      className={`fas ${
                        showConfirmPassword ? "fa-eye-slash" : "fa-eye"
                      }`}
                    ></i>
                  </button>
                </div>
              </div>
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-xl px-8 py-4 font-bold transition-all duration-200 shadow text-base bg-black text-white hover:bg-gray-800 hover:scale-[1.01]"
                >
                  <span className="text-xl">✓</span>
                  Update Password
                </button>
              </div>
            </form>
            <hr className="my-8" />
            <Link
              to="/profile"
              className="w-full flex items-center justify-center gap-2 border border-gray-300 rounded-xl px-6 py-4 font-semibold bg-white hover:bg-gray-50 transition-all duration-200 shadow"
            >
              <span className="text-xl">
                <i className="fas fa-arrow-left"></i>
              </span>
              Back to Profile
            </Link>
          </div>
        </div>
        <div className="mt-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-md p-5">
          <div className="flex gap-3">
            <i className="fas fa-shield-alt text-yellow-600 text-xl flex-shrink-0 mt-0.5"></i>
            <div className="text-sm text-gray-700">
              <p className="font-semibold mb-1">Security Tip</p>
              <p className="text-xs text-gray-600">
                Never share your password with anyone. Araluxe will never ask
                for your password via email or phone.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
