import React from "react";
import { Outlet } from "react-router-dom";
import UserHeader from "../components/UserHeader";
import Footer from "../components/Footer";

const UserLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header with white background */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto">
          <UserHeader />
        </div>
      </header>

      <main className="flex-grow bg-gradient-to-br from-gray-50 to-gray-100">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default UserLayout;
