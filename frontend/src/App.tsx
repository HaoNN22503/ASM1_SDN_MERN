import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import UserLayout from "./layouts/UserLayout";
import AdminLayout from "./layouts/AdminLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import ChangePassword from "./pages/ChangePassword";
import PerfumeDetail from "./pages/PerfumeDetail";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminCollectors from "./pages/admin/Collectors";
import AdminPerfumes from "./pages/admin/Perfumes";
import AdminBrands from "./pages/admin/Brands";

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<UserLayout />}>
          <Route path="/perfume/:id" element={<PerfumeDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/change-password" element={<ChangePassword />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="perfumes" element={<AdminPerfumes />} />
          <Route path="brands" element={<AdminBrands />} />
          <Route path="collectors" element={<AdminCollectors />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
