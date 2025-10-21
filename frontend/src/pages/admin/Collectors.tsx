import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User } from "../../types";

const Collectors: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [members, setMembers] = useState<User[]>([]);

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

    // Fetch members from API
    const token = localStorage.getItem("token");
    fetch("http://localhost:5000/api/members", {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setMembers(data.data);
        } else {
          setMembers([]);
        }
      })
      .catch(() => setMembers([]));
  }, [navigate]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  // Only show collectors (not admins)
  const collectors = members.filter((m) => !m.isAdmin);
  const maleCount = collectors.filter((m) => m.gender === "Male").length;
  const femaleCount = collectors.filter((m) => m.gender === "Female").length;

  const collectorCount = collectors.length;
  const sortedMembers = [...collectors]
    .sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    })
    .slice(0, 3);

  return (
    <div className="bg-gradient-to-br from-green-50 via-white to-blue-50 min-h-screen">
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                Collectors Management
              </h1>
              <p className="text-gray-600">
                View all registered members and collectors
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="px-6 py-3 bg-white rounded-xl shadow-md border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg flex items-center justify-center">
                    <i className="fas fa-users text-purple-600 text-xl"></i>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Total Collectors</p>
                    <p className="text-2xl font-bold text-gray-800">
                      {members.length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collectors.map((member, index) => (
            <div
              key={member._id}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all p-6 border border-gray-100"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-800">
                      {member.name}
                    </h3>
                    <p className="text-sm text-gray-500">{member.email}</p>
                  </div>
                </div>
                <div className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-lg">
                  Collector
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                    <i
                      className={`fas ${
                        member.gender === "Male"
                          ? "fa-mars text-blue-600"
                          : "fa-venus text-pink-600"
                      }`}
                    ></i>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Gender</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {member.gender}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                    <i className="fas fa-calendar text-green-600"></i>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Year of Birth</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {member.YOB} ({new Date().getFullYear() - member.YOB}{" "}
                      years old)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
                    <i className="fas fa-clock text-purple-600"></i>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Joined Date</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {member.createdAt
                        ? new Date(member.createdAt).toLocaleDateString("vi-VN")
                        : "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="text-xs text-gray-500 text-center">
                  Collector ID:{" "}
                  <span className="font-mono font-semibold">#{index + 1}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {members.length === 0 && (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-users text-gray-400 text-3xl"></i>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No collectors yet
            </h3>
            <p className="text-gray-500">
              Collectors will appear here once they register
            </p>
          </div>
        )}

        {members.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Gender Distribution */}
            <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
              <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                <i className="fas fa-chart-pie text-purple-500"></i>
                Gender Distribution
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 flex items-center gap-2">
                    <i className="fas fa-mars text-blue-500"></i> Male
                  </span>
                  <span className="font-bold text-gray-800">
                    {maleCount} collectors
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 flex items-center gap-2">
                    <i className="fas fa-venus text-pink-500"></i> Female
                  </span>
                  <span className="font-bold text-gray-800">
                    {femaleCount} collectors
                  </span>
                </div>
              </div>
            </div>

            {/* Role Distribution */}
            <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
              <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                <i className="fas fa-shield-halved text-yellow-500"></i>
                Role Distribution
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 flex items-center gap-2">
                    <i className="fas fa-user text-gray-400"></i> Collectors
                  </span>
                  <span className="font-bold text-gray-800">
                    {collectorCount} collectors
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
              <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                <i className="fas fa-clock text-green-500"></i>
                Recent Joins
              </h3>
              <div className="space-y-3">
                {sortedMembers.map((member) => (
                  <div key={member._id} className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {member.createdAt
                          ? new Date(member.createdAt).toLocaleDateString(
                              "vi-VN"
                            )
                          : "N/A"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Collectors;
