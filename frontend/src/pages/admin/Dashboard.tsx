import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Stats } from "../../types";

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [stats] = useState<Stats>({
    totalBrands: 16,
    totalPerfumes: 19,
    totalMembers: 9,
    totalAdmins: 1,
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      navigate("/login");
      return;
    }
    const userData = JSON.parse(storedUser);
    if (!userData.isAdmin) {
      navigate("/");
      return;
    }
    setUser(userData);
  }, [navigate]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome, Admin
          </h1>
          <p className="text-gray-600">
            An overview of customer insights, sales performance, and revenue
            analytics.
          </p>
        </div>

        {/* Content Grid */}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-1">
                  TOTAL BRANDS
                </p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {stats.totalBrands}
                </h3>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <i className="fas fa-tag text-green-600 text-xl"></i>
              </div>
            </div>
            <a
              href="#"
              className="mt-4 text-sm text-green-600 hover:text-green-700 font-medium inline-flex items-center gap-1"
            >
              View Details <i className="fas fa-arrow-right text-xs"></i>
            </a>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-1">
                  TOTAL PERFUMES
                </p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {stats.totalPerfumes}
                </h3>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <i className="fas fa-spray-can text-blue-600 text-xl"></i>
              </div>
            </div>
            <a
              href="#"
              className="mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-1"
            >
              View Details <i className="fas fa-arrow-right text-xs"></i>
            </a>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-1">
                  TOTAL MEMBERS
                </p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {stats.totalMembers}
                </h3>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <i className="fas fa-users text-purple-600 text-xl"></i>
              </div>
            </div>
            <a
              href="#"
              className="mt-4 text-sm text-purple-600 hover:text-purple-700 font-medium inline-flex items-center gap-1"
            >
              View Details <i className="fas fa-arrow-right text-xs"></i>
            </a>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-1">
                  TOTAL ADMINS
                </p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {stats.totalAdmins}
                </h3>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <i className="fas fa-crown text-yellow-600 text-xl"></i>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm mt-3">
              <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                <i className="fas fa-shield-alt mr-1"></i> Administrators
              </span>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2 bg-white rounded-2xl shadow p-8 border border-gray-100">
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-gray-900">
                Quick Actions
              </h3>
              <p className="text-base text-gray-500 mt-1">
                Perform common tasks quickly
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <button className="flex items-center gap-4 p-6 bg-green-50 rounded-xl hover:shadow-md transition-all group">
                <div className="w-14 h-14 bg-green-500 rounded-lg flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  <i className="fas fa-plus text-white text-2xl"></i>
                </div>
                <div className="text-left">
                  <p className="font-bold text-lg text-gray-900">Add Brand</p>
                  <p className="text-sm text-gray-500">Create new brand</p>
                </div>
              </button>
              <button className="flex items-center gap-4 p-6 bg-blue-50 rounded-xl hover:shadow-md transition-all group">
                <div className="w-14 h-14 bg-blue-500 rounded-lg flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  <i className="fas fa-plus text-white text-2xl"></i>
                </div>
                <div className="text-left">
                  <p className="font-bold text-lg text-gray-900">Add Perfume</p>
                  <p className="text-sm text-gray-500">Create new perfume</p>
                </div>
              </button>
              <button className="flex items-center gap-4 p-6 bg-purple-50 rounded-xl hover:shadow-md transition-all group">
                <div className="w-14 h-14 bg-purple-500 rounded-lg flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  <i className="fas fa-list text-white text-2xl"></i>
                </div>
                <div className="text-left">
                  <p className="font-bold text-lg text-gray-900">
                    Manage Brands
                  </p>
                  <p className="text-sm text-gray-500">Edit or delete</p>
                </div>
              </button>
              <button className="flex items-center gap-4 p-6 bg-yellow-50 rounded-xl hover:shadow-md transition-all group">
                <div className="w-14 h-14 bg-yellow-500 rounded-lg flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  <i className="fas fa-users text-white text-2xl"></i>
                </div>
                <div className="text-left">
                  <p className="font-bold text-lg text-gray-900">
                    View Members
                  </p>
                  <p className="text-sm text-gray-500">All members list</p>
                </div>
              </button>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow p-8 border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              System Status
            </h3>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-check-circle text-green-600 text-xl"></i>
                </div>
                <div>
                  <p className="text-base font-semibold text-gray-900">
                    Database Online
                  </p>
                  <p className="text-sm text-gray-500">
                    All systems operational
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-server text-blue-600 text-xl"></i>
                </div>
                <div>
                  <p className="text-base font-semibold text-gray-900">
                    Server Status
                  </p>
                  <p className="text-sm text-gray-500">Running smoothly</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-clock text-yellow-600 text-xl"></i>
                </div>
                <div>
                  <p className="text-base font-semibold text-gray-900">
                    Last Backup
                  </p>
                  <p className="text-sm text-gray-500">2 hours ago</p>
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem("user");
                navigate("/");
              }}
              className="mt-8 w-full px-4 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-lg transition-all inline-flex items-center justify-center gap-2 text-lg"
            >
              <i className="fas fa-sign-out-alt"></i>
              Logout
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
