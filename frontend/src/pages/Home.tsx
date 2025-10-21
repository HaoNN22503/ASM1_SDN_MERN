import React, { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Perfume, Brand, User } from "../types";

const Home: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [user, setUser] = useState<User | null>(null);

  const search = searchParams.get("search") || "";
  const selectedBrand = searchParams.get("brand") || "";
  const selectedTargetAudience = searchParams.get("targetAudience") || "";
  const selectedPriceRange = searchParams.get("priceRange") || "";

  useEffect(() => {
    // Load user from localStorage
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    // Fetch brands from API
    const fetchBrands = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/brands");
        const data = await response.json();
        if (data.success) {
          setBrands(data.data);
        }
      } catch (error) {
        console.error("Error fetching brands:", error);
      }
    };

    // Fetch perfumes from API
    const fetchPerfumes = async () => {
      try {
        const queryParams = new URLSearchParams();
        if (search) queryParams.append("search", search);
        if (selectedBrand) queryParams.append("brand", selectedBrand);
        if (selectedTargetAudience)
          queryParams.append("targetAudience", selectedTargetAudience);
        if (selectedPriceRange) {
          const [min, max] = selectedPriceRange.split("-");
          queryParams.append("minPrice", min);
          queryParams.append("maxPrice", max);
        }

        const url = `http://localhost:5000/api/perfumes?${queryParams.toString()}`;
        console.log("Fetching perfumes from:", url);

        const response = await fetch(url);
        const data = await response.json();

        console.log("Perfumes API response:", data);
        console.log("Number of perfumes:", data.data?.length);
        if (data.data && data.data.length > 0) {
          console.log("First perfume:", data.data[0]);
        }

        if (data.success) {
          setPerfumes(data.data);
        }
      } catch (error) {
        console.error("Error fetching perfumes:", error);
      }
    };

    fetchBrands();
    fetchPerfumes();
  }, [search, selectedBrand, selectedTargetAudience, selectedPriceRange]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const params: Record<string, string> = {};

    formData.forEach((value, key) => {
      if (value) params[key] = value.toString();
    });

    setSearchParams(params);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    window.location.href = "/";
  };

  const navigate = useNavigate();

  return (
    <div>
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between absolute top-0 left-0 right-0 z-10">
        <div className="text-3xl w-[20%] font-semibold text-white">Araluxe</div>
        <nav className="hidden md:flex gap-10 font-bold items-center bg-black/10 text-white rounded-full px-6 py-2">
          <Link className="hover:bg-black/70 px-4 py-1 rounded-lg" to="/">
            Home
          </Link>
          <a className="hover:bg-black/70 px-4 py-1 rounded-lg" href="#">
            Shop
          </a>
          <a className="hover:bg-black/70 px-4 py-1 rounded-lg" href="#">
            Best Sellers
          </a>
          <a className="hover:bg-black/70 px-4 py-1 rounded-lg" href="#">
            New Arrivals
          </a>
          <a className="hover:bg-black/70 px-4 py-1 rounded-lg" href="#">
            Contact
          </a>
        </nav>
        <div className="flex gap-2 w-[20%] justify-end items-center">
          {user ? (
            <>
              {user.isAdmin && (
                <Link
                  to="/admin/dashboard"
                  className="btn btn-ghost flex items-center p-2 text-white hover:bg-yellow-500 hover:border-yellow-500 rounded-full px-5 transition-all duration-200"
                >
                  <i className="fas fa-crown mr-1"></i>Admin
                </Link>
              )}
              <Link
                to="/profile"
                className="text-white rounded-full px-5 py-2 font-medium transition-all duration-200 hover:bg-white/10 hover:backdrop-blur-sm hover:border hover:border-white/30 hover:text-black hover:bg-white"
              >
                {user.name}
              </Link>
              <button
                onClick={handleLogout}
                className="text-white rounded-full px-5 py-2 font-medium transition-all duration-200 hover:bg-white/10 hover:backdrop-blur-sm hover:border hover:border-white/30 hover:text-black hover:bg-white"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="text-white font-medium rounded px-5 py-2 transition-all duration-200 hover:bg-[#4a2e1b] hover:border hover:border-black"
              >
                Register
              </Link>
              <Link
                to="/login"
                className="text-white font-medium rounded px-5 py-2 transition-all duration-200 hover:bg-[#4a2e1b] hover:border hover:border-black"
              >
                Login
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative">
        <img
          src="/assets/image/home.webp"
          alt="Hero"
          className="w-full object-cover brightness-75"
        />

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-5xl md:text-6xl font-serif text-white leading-tight drop-shadow-lg">
            Indulge in
            <span className="block text-6xl md:text-7xl font-bold">
              Timeless
            </span>
            <span className="block text-4xl md:text-5xl mt-2">Luxury</span>
          </h1>
          <p className="mt-4 text-white/90 max-w-2xl">
            Discover curated fragrances from 40+ top brands.
          </p>

          {/* Search and Filter Form */}
          <form
            onSubmit={handleSearch}
            className="mt-8 w-11/12 md:w-3/4 lg:w-2/3 bg-white/90 rounded-2xl shadow-2xl p-4 absolute bottom-[-50px]"
          >
            <div className="flex justify-between gap-4 items-center">
              {/* Search Name Input */}
              <div className="flex w-[23%] items-center gap-2 border-r border-gray-200 pr-3">
                <i className="fas fa-search text-gray-600 text-md"></i>
                <div className="flex-1">
                  <input
                    type="text"
                    name="search"
                    defaultValue={search}
                    placeholder="Search perfume name"
                    className="w-full border-none focus:outline-none text-sm font-medium bg-transparent placeholder:text-gray-400"
                  />
                </div>
              </div>

              {/* Brand Dropdown */}
              <div className="flex w-[23%] items-center gap-2 border-r border-gray-200 pr-3">
                <i className="fas fa-tag text-gray-600 text-sm"></i>
                <div className="flex-1">
                  <select
                    name="brand"
                    defaultValue={selectedBrand}
                    className="w-full border-none focus:outline-none text-sm font-medium cursor-pointer bg-transparent"
                  >
                    <option value="">All Brands</option>
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.brandName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Item/Category Dropdown */}
              <div className="flex w-[23%] items-center gap-2 border-r border-gray-200 pr-3">
                <i className="fas fa-users text-gray-600 text-sm"></i>
                <div className="flex-1">
                  <select
                    name="targetAudience"
                    defaultValue={selectedTargetAudience}
                    className="w-full border-none focus:outline-none text-sm font-medium cursor-pointer bg-transparent"
                  >
                    <option value="">All Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="unisex">Unisex</option>
                  </select>
                </div>
              </div>

              {/* Price Range Dropdown */}
              <div className="flex w-[23%] items-center gap-2 pr-3">
                <i className="fas fa-dollar-sign text-gray-600 text-sm"></i>
                <div className="flex-1">
                  <select
                    name="priceRange"
                    defaultValue={selectedPriceRange}
                    className="w-full border-none focus:outline-none text-sm font-medium cursor-pointer bg-transparent"
                  >
                    <option value="">All Prices</option>
                    <option value="0-1000000">Under 1M</option>
                    <option value="1000000-3000000">1M - 3M</option>
                    <option value="3000000-5000000">3M - 5M</option>
                    <option value="5000000-10000000">5M - 10M</option>
                    <option value="10000000-999999999">Over 10M</option>
                  </select>
                </div>
              </div>

              {/* Search Button */}
              <button
                type="submit"
                className="rounded-full bg-black hover:bg-black/70 border-none w-10 h-10 transition-all duration-200 hover:scale-110 shadow-md"
              >
                <i className="fas fa-search text-white text-base"></i>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Products */}
      <div className=" px-24 py-20">
        <div className="flex items-center justify-between">
          <h2 className="text-5xl font-serif">
            {search || selectedBrand ? "Search Results" : "All Perfumes"}
          </h2>
        </div>

        {perfumes.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8">
            {perfumes.map((perfume) => (
              <div
                key={perfume._id}
                className={`bg-white hover:bg-slate-50 border border-slate-100 shadow-sm relative cursor-pointer rounded-lg text-center transition-all duration-300`}
                onClick={() => navigate(`/perfume/${perfume._id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    navigate(`/perfume/${perfume._id}`);
                  }
                }}
              >
                {/* Concentration Badge - always visible, styled by type */}
                {perfume.concentration && (
                  <div
                    className={`absolute top-2 right-2 px-3 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1 z-10
                      ${
                        perfume.concentration.toLowerCase() === "extrait"
                          ? "bg-gradient-to-r from-amber-500 to-yellow-600 text-white border-amber-300 border-2"
                          : perfume.concentration.toLowerCase() === "edp"
                          ? "bg-blue-600 text-white border-blue-300 border-2"
                          : perfume.concentration.toLowerCase() === "edt"
                          ? "bg-green-600 text-white border-green-300 border-2"
                          : "bg-gray-700 text-white border-gray-300 border-2"
                      }
                    `}
                  >
                    <svg
                      className="w-3 h-3"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <circle cx="10" cy="10" r="8" />
                    </svg>
                    {perfume.concentration.toUpperCase()}
                  </div>
                )}

                <div className="flex items-center justify-center">
                  <img
                    src={
                      Array.isArray(perfume.uri) && perfume.uri.length > 0
                        ? perfume.uri[0]
                        : "/assets/image/placeholder.jpg"
                    }
                    alt={perfume.perfumeName}
                    className="w-full object-cover rounded-tr-xl rounded-tl-xl h-[308.6px]"
                  />
                </div>
                <div className="p-3">
                  <div className="font-bold text-lg">{perfume.perfumeName}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    {perfume.brand ? perfume.brand.brandName : "N/A"}
                  </div>
                  <div className="text-xs text-gray-500 mt-1 capitalize">
                    {perfume.targetAudience}
                  </div>
                  <div
                    className={`font-bold text-xl mt-2 ${
                      perfume.concentration &&
                      perfume.concentration.toLowerCase() === "extrait"
                        ? "text-amber-700"
                        : ""
                    }`}
                  >
                    {perfume.price
                      ? perfume.price.toLocaleString("vi-VN")
                      : "0"}
                    VND
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-2xl text-gray-500">No perfumes found</p>
            <Link
              to="/"
              className="btn btn-primary rounded-full px-8 py-3 mt-4 transition-all duration-200 hover:scale-105 shadow-lg"
            >
              View All
            </Link>
          </div>
        )}

        {/* Promotional Banner */}
        <div className="relative mt-16 rounded-2xl overflow-hidden shadow-2xl group">
          <img
            src="/assets/image/banner2.jpg"
            alt="Special Offer"
            className="w-full h-[280px] object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-center px-4">
            <h3 className="text-4xl md:text-5xl font-serif text-white mb-4">
              Special Collection
            </h3>
            <p className="text-white/90 text-lg mb-6">
              Discover exclusive fragrances at special prices
            </p>
            <a
              href="/perfume"
              className="bg-white text-black px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
            >
              Shop Now
            </a>
          </div>
        </div>

        {/* Discover Premium Brands */}
        <section className="mt-16">
          <div className="text-center mb-12">
            <h3 className="text-5xl font-serif mb-3">
              Discover Premium Brands
            </h3>
            <p className="text-gray-600">
              Explore fragrances from world-renowned luxury brands
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {brands.slice(0, 12).map((brand) => (
              <a
                key={brand._id}
                href={`/?brand=${brand._id}`}
                className="bg-white hover:bg-gray-50 border-2 border-gray-100 hover:border-gray-300 rounded-xl p-6 flex items-center justify-center text-base font-semibold transition-all duration-300 shadow-sm hover:shadow-md group"
              >
                <span className="group-hover:scale-110 transition-transform duration-300">
                  {brand.brandName}
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* Explore Collections */}
        <section className="mt-16 mb-12">
          <div className="text-center mb-12">
            <h3 className="text-5xl font-serif mb-3">
              Explore Our Collections
            </h3>
            <p className="text-gray-600">
              Curated selections for every occasion
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="relative group overflow-hidden rounded-2xl shadow-lg">
              <img
                src="../assets/image/dashboard1.jpg"
                alt="Collection 1"
                className="w-full h-72 object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                <h4 className="text-white text-xl font-bold">
                  Evening Elegance
                </h4>
              </div>
            </div>
            <div className="relative group overflow-hidden rounded-2xl shadow-lg mt-8">
              <img
                src="../assets/image/dashboard2.jpg"
                alt="Collection 2"
                className="w-full h-72 object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                <h4 className="text-white text-xl font-bold">Fresh & Citrus</h4>
              </div>
            </div>
            <div className="relative group overflow-hidden rounded-2xl shadow-lg">
              <img
                src="../assets/image/dashboard3.jpg"
                alt="Collection 3"
                className="w-full h-72 object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                <h4 className="text-white text-xl font-bold">Floral Romance</h4>
              </div>
            </div>
            <div className="relative group overflow-hidden rounded-2xl shadow-lg mt-8">
              <img
                src="../assets/image/dashboard4.jpg"
                alt="Collection 4"
                className="w-full h-72 object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                <h4 className="text-white text-xl font-bold">Woody & Spicy</h4>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-20">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand Info */}
            <div>
              <h4 className="text-3xl font-bold mb-4">Araluxe</h4>
              <p className="text-gray-400 text-sm">
                Your destination for premium fragrances from the world's most
                prestigious brands.
              </p>
              <div className="flex gap-4 mt-6">
                <a href="#" className="hover:text-gray-300 transition-colors">
                  <i className="fab fa-facebook-f text-xl"></i>
                </a>
                <a href="#" className="hover:text-gray-300 transition-colors">
                  <i className="fab fa-instagram text-xl"></i>
                </a>
                <a href="#" className="hover:text-gray-300 transition-colors">
                  <i className="fab fa-twitter text-xl"></i>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h5 className="font-bold text-lg mb-4">Quick Links</h5>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link
                    to="/"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Shop
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    About Us
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            {/* Categories */}
            <div>
              <h5 className="font-bold text-lg mb-4">Categories</h5>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="/?targetAudience=male"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Men's Fragrances
                  </a>
                </li>
                <li>
                  <a
                    href="/?targetAudience=female"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Women's Fragrances
                  </a>
                </li>
                <li>
                  <a
                    href="/?targetAudience=unisex"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Unisex Perfumes
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    New Arrivals
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h5 className="font-bold text-lg mb-4">Contact Us</h5>
              <ul className="space-y-3 text-sm text-gray-400">
                <li className="flex items-start gap-2">
                  <i className="fas fa-map-marker-alt mt-1"></i>
                  <span>123 Perfume Street, Luxury District</span>
                </li>
                <li className="flex items-center gap-2">
                  <i className="fas fa-phone"></i>
                  <span>+84 123 456 789</span>
                </li>
                <li className="flex items-center gap-2">
                  <i className="fas fa-envelope"></i>
                  <span>info@araluxe.com</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>
              &copy; 2025 Araluxe. All rights reserved. |{" "}
              <a href="#" className="hover:text-white">
                Privacy Policy
              </a>{" "}
              |{" "}
              <a href="#" className="hover:text-white">
                Terms of Service
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
