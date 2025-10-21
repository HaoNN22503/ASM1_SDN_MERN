import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const images = [
  "https://i.pinimg.com/736x/94/9c/01/949c01773961bc8d962f81e40aa8d302.jpg",
  "https://i.pinimg.com/1200x/6d/d2/c1/6dd2c10ebf3859f240e47648233c5311.jpg",
  "https://i.pinimg.com/1200x/50/16/ba/5016ba41900e37b39fef7bf36cba0ea5.jpg",
  "https://i.pinimg.com/736x/49/8f/2d/498f2d79d97e4067f1c49e8c303adb32.jpg",
];

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      // Call backend API to authenticate
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log("Login response:", data);

      if (data.success && data.data?.token) {
        // Save token to localStorage
        localStorage.setItem("token", data.data.token);

        // Save user data to localStorage
        localStorage.setItem("user", JSON.stringify(data.data.member));

        // Redirect to home page
        navigate("/");
      } else {
        setError(data.message || "Invalid email or password");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("Unable to connect to server. Please try again.");
    }
  };

  return (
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
        <div className="block relative overflow-hidden bg-black/10">
          {/* Progress bar */}
          <div className="absolute top-4 left-4 right-4 z-10 flex gap-2">
            {images.map((_, index) => (
              <div
                key={index}
                className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden"
              >
                <div
                  className={`h-full bg-white rounded-full transition-all ease-linear ${
                    index < currentSlide
                      ? "w-full duration-0"
                      : index === currentSlide
                      ? "w-full duration-[3000ms]"
                      : "w-0 duration-0"
                  }`}
                  style={{
                    width:
                      index < currentSlide
                        ? "100%"
                        : index === currentSlide
                        ? "100%"
                        : "0%",
                  }}
                ></div>
              </div>
            ))}
          </div>
          {/* Current slide image */}
          <img
            src={images[currentSlide]}
            alt={`Perfume ${currentSlide + 1}`}
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
            style={{ zIndex: 0 }}
          />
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
          <div className="mb-8 text-center">
            <h2 className="text-xl font-bold mb-1">Araluxe</h2>
            <h1 className="text-4xl font-extrabold mb-2">Welcome Back!</h1>
            <p className="text-gray-500 text-base">Login to your account</p>
          </div>
          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 rounded-lg px-4 py-2 mb-4 text-sm text-center">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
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
              <label className="block text-sm font-medium mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  required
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
            </div>
            <div className="flex items-center justify-between text-sm mt-2 mb-4">
              <div></div>
              <a
                href="#"
                className="text-gray-500 hover:text-black font-medium transition-colors"
              >
                Forgot Password?
              </a>
            </div>
            <button
              type="submit"
              className="w-full bg-black text-white rounded-xl py-3 font-semibold mt-2 transition-all duration-200 hover:bg-gray-800 shadow-lg text-lg"
            >
              Login
            </button>
          </form>
          <p className="text-center text-sm mt-8">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-black hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
