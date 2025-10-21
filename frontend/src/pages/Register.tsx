import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const images = [
    "https://i.pinimg.com/736x/49/8f/2d/498f2d79d97e4067f1c49e8c303adb32.jpg",
    "https://i.pinimg.com/736x/94/9c/01/949c01773961bc8d962f81e40aa8d302.jpg",
    "https://i.pinimg.com/1200x/6d/d2/c1/6dd2c10ebf3859f240e47648233c5311.jpg",
    "https://i.pinimg.com/1200x/50/16/ba/5016ba41900e37b39fef7bf36cba0ea5.jpg",
  ];

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev: number) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [images.length]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const YOB = parseInt(formData.get("YOB") as string);
    const gender = formData.get("gender") as "Male" | "Female";

    // Validate all fields
    if (!name || !email || !password || !YOB || !gender) {
      setError("Please fill in all fields");
      return;
    }

    try {
      // Call backend API to register
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password, YOB, gender }),
      });

      const data = await response.json();
      console.log("Register response:", data);

      if (data.success && data.data?.token) {
        // Save token to localStorage
        localStorage.setItem("token", data.data.token);

        // Save user data to localStorage
        localStorage.setItem("user", JSON.stringify(data.data.member));

        // Show success popup and redirect after 3s
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          navigate("/");
        }, 3000);
      } else {
        setError(data.message || "Registration failed. Please try again.");
      }
    } catch (error) {
      console.error("Registration error:", error);
      setError("Unable to connect to server. Please try again.");
    }
  };

  return (
    <>
      <div
        className="min-h-screen flex items-center justify-center p-4 transition-all duration-1000"
        style={{
          backgroundImage: `url('${images[currentSlide]}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-3xl w-full grid md:grid-cols-2 relative z-10">
          {/* Left image and progress bar */}
          <div className="hidden md:block relative overflow-hidden">
            <div className="absolute top-4 left-4 right-4 z-10 flex gap-2">
              {images.map((_, index) => (
                <div
                  key={index}
                  className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden"
                >
                  <div
                    className={`h-full bg-white rounded-full transition-all duration-[3000ms] ease-linear ${
                      index === currentSlide ? "w-full" : "w-0"
                    }`}
                  ></div>
                </div>
              ))}
            </div>
            <div className="relative w-full h-full">
              {images.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`Perfume ${index + 1}`}
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                    index === currentSlide ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
            </div>
          </div>
          {/* Right form panel */}
          <div className="p-8 md:p-12 relative">
            <button
              onClick={() => navigate("/")}
              className="absolute top-4 right-4 rounded-full p-2 hover:bg-gray-100 transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            <div className="mb-6 text-center">
              <h2 className="text-lg font-semibold text-gray-600 mb-1">
                Araluxe
              </h2>
              <h1 className="text-3xl font-bold mb-2">Create Your Account!</h1>
            </div>
            {error && (
              <div className="bg-red-100 border border-red-300 text-red-700 rounded-lg px-4 py-2 mb-4 text-sm text-center">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="your@email.com"
                  className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-black transition-all"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  </button>
                </div>
                <div className="text-xs text-gray-500 mt-1 ml-1">
                  ✓ Minimum 8 characters
                  <br />✓ Must have alphabetic & numeric character
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Year of Birth
                  </label>
                  <input
                    type="number"
                    name="YOB"
                    min="1900"
                    max="2024"
                    placeholder="1990"
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Gender
                  </label>
                  <select
                    name="gender"
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black transition-all"
                    required
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-black text-white rounded-xl py-3 font-semibold mt-4 transition-all duration-200 hover:bg-gray-800 shadow-lg flex items-center justify-center gap-2"
              >
                <span className="text-lg">✓</span> Create account
              </button>
            </form>
            <p className="text-center text-sm mt-6">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-black hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
      {/* Success popup always rendered last, on top */}
      {showSuccess && (
        <>
          <div className="fixed inset-0 flex items-center justify-center z-[9999] pointer-events-none">
            <div className="bg-white border-2 border-green-400 shadow-2xl rounded-2xl px-10 py-7 flex flex-col items-center animate-fade-in pointer-events-auto">
              <svg
                className="w-12 h-12 text-green-500 mb-2"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <div className="text-xl font-bold mb-1 text-green-700">
                Account created successfully!
              </div>
              <div className="text-gray-500 text-base">
                Redirecting to home page...
              </div>
            </div>
          </div>
          <div className="fixed inset-0 bg-black/40 z-[9998]"></div>
        </>
      )}
    </>
  );
};

export default Register;
