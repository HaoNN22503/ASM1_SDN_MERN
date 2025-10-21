import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Perfume, User } from "../types";

const PerfumeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [perfume, setPerfume] = useState<Perfume | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [rating, setRating] = useState(3);
  const [comment, setComment] = useState("");
  const [mainImage, setMainImage] = useState("");
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [hasUserCommented, setHasUserCommented] = useState(false);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(3);
  const [editContent, setEditContent] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null
  );
  const [showOptionsMenu, setShowOptionsMenu] = useState<string | null>(null);

  useEffect(() => {
    // Close options menu when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showOptionsMenu && !target.closest(".relative")) {
        setShowOptionsMenu(null);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [showOptionsMenu]);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    // Fetch perfume data from API
    const fetchPerfume = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/perfumes/${id}`
        );
        const data = await response.json();

        console.log("Perfume API response:", data);

        if (data.success && data.data) {
          const perfumeData = data.data;

          // Transform comments to match frontend structure
          const transformedComments =
            perfumeData.comments
              ?.map(
                (comment: {
                  _id: string;
                  author: { _id: string; name: string } | string | undefined;
                  content: string;
                  rating: number;
                  createdAt?: string;
                }) => {
                  // Defensive: skip if comment or author is missing
                  if (!comment || !comment.author) {
                    console.warn("Skipping malformed comment:", comment);
                    return undefined;
                  }
                  let authorObj;
                  if (typeof comment.author === "string") {
                    authorObj = { _id: comment.author, name: "Anonymous" };
                  } else if (
                    typeof comment.author === "object" &&
                    comment.author._id &&
                    comment.author.name
                  ) {
                    authorObj = comment.author;
                  } else {
                    // Malformed author object
                    console.warn(
                      "Skipping comment with malformed author:",
                      comment
                    );
                    return undefined;
                  }
                  return {
                    _id: comment._id,
                    author: authorObj,
                    content: comment.content,
                    rating: comment.rating,
                    createdAt: comment.createdAt || new Date().toISOString(),
                  };
                }
              )
              // Remove any undefined (malformed) comments
              .filter(Boolean) || [];

          const perfumeWithComments: Perfume = {
            ...perfumeData,
            comments: transformedComments,
          };

          setPerfume(perfumeWithComments);

          // Check if current user has commented
          if (storedUser) {
            const currentUser = JSON.parse(storedUser);
            const userComment = transformedComments.find(
              (c: {
                _id: string;
                author: { _id: string; name: string };
                content: string;
                rating: number;
                createdAt: string;
              }) => c.author._id === currentUser._id
            );
            setHasUserCommented(!!userComment);
          }

          // Set main image - handle both array and string
          if (Array.isArray(perfumeData.uri) && perfumeData.uri.length > 0) {
            setMainImage(perfumeData.uri[0]);
          } else if (typeof perfumeData.uri === "string") {
            setMainImage(perfumeData.uri);
          } else {
            setMainImage("/assets/image/placeholder.jpg");
          }
        }
      } catch (error) {
        console.error("Error fetching perfume:", error);
      }
    };

    if (id) {
      fetchPerfume();
    }
  }, [id]);
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, []);
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check if user is logged in
    if (!user) {
      alert("Please login to leave a review");
      navigate("/login");
      return;
    }

    // Validate comment content
    if (!comment.trim()) {
      alert("Please write a review before submitting");
      return;
    }

    // Validate rating
    if (rating < 1 || rating > 3) {
      alert("Please select a rating between 1 and 3 stars");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Authentication token not found. Please login again.");
        navigate("/login");
        return;
      }

      console.log("Submitting review:", { rating, content: comment });

      const response = await fetch(
        `http://localhost:5000/api/perfumes/${id}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            rating,
            content: comment,
          }),
        }
      );

      const data = await response.json();
      console.log("Submit review response:", data);

      if (data.success) {
        // Show success popup
        setShowSuccessPopup(true);
        setComment("");
        setRating(3);
        setHasUserCommented(true);

        // Auto hide after 3 seconds
        setTimeout(() => {
          setShowSuccessPopup(false);
        }, 3000);

        // Refresh perfume data without page reload
        const refreshResponse = await fetch(
          `http://localhost:5000/api/perfumes/${id}`
        );
        const refreshData = await refreshResponse.json();
        if (refreshData.success && refreshData.data) {
          const perfumeData = refreshData.data;
          const transformedComments =
            perfumeData.comments?.map(
              (comment: {
                _id: string;
                author: { _id: string; name: string } | string;
                content: string;
                rating: number;
                createdAt?: string;
              }) => ({
                _id: comment._id,
                author: {
                  _id:
                    typeof comment.author === "string"
                      ? comment.author
                      : comment.author._id,
                  name:
                    typeof comment.author === "string"
                      ? "Anonymous"
                      : comment.author.name,
                },
                content: comment.content,
                rating: comment.rating,
                createdAt: comment.createdAt || new Date().toISOString(),
              })
            ) || [];

          setPerfume({ ...perfumeData, comments: transformedComments });
        }
      } else {
        alert(data.message || "Failed to submit review");
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      alert(
        "❌ Error submitting review. Please check your connection and try again."
      );
    }
  };

  const handleUpdateComment = async (commentId: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Please login again");
        navigate("/login");
        return;
      }

      const response = await fetch(
        `http://localhost:5000/api/perfumes/${id}/comments/${commentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            rating: editRating,
            content: editContent,
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        setEditingComment(null);
        setShowSuccessPopup(true);
        setTimeout(() => setShowSuccessPopup(false), 3000);

        // Refresh comments
        const refreshResponse = await fetch(
          `http://localhost:5000/api/perfumes/${id}`
        );
        const refreshData = await refreshResponse.json();
        if (refreshData.success && refreshData.data) {
          const perfumeData = refreshData.data;
          const transformedComments =
            perfumeData.comments?.map(
              (comment: {
                _id: string;
                author: { _id: string; name: string } | string;
                content: string;
                rating: number;
                createdAt?: string;
              }) => ({
                _id: comment._id,
                author: {
                  _id:
                    typeof comment.author === "string"
                      ? comment.author
                      : comment.author._id,
                  name:
                    typeof comment.author === "string"
                      ? "Anonymous"
                      : comment.author.name,
                },
                content: comment.content,
                rating: comment.rating,
                createdAt: comment.createdAt || new Date().toISOString(),
              })
            ) || [];

          setPerfume({ ...perfumeData, comments: transformedComments });
        }
      } else {
        alert(data.message || "Failed to update comment");
      }
    } catch (error) {
      console.error("Error updating comment:", error);
      alert("Error updating comment");
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Please login again");
        navigate("/login");
        return;
      }

      const response = await fetch(
        `http://localhost:5000/api/perfumes/${id}/comments/${commentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        setShowDeleteConfirm(null);
        setHasUserCommented(false);
        setShowSuccessPopup(true);
        setTimeout(() => setShowSuccessPopup(false), 3000);

        // Refresh comments
        const refreshResponse = await fetch(
          `http://localhost:5000/api/perfumes/${id}`
        );
        const refreshData = await refreshResponse.json();
        if (refreshData.success && refreshData.data) {
          const perfumeData = refreshData.data;
          const transformedComments =
            perfumeData.comments?.map(
              (comment: {
                _id: string;
                author: { _id: string; name: string } | string;
                content: string;
                rating: number;
                createdAt?: string;
              }) => ({
                _id: comment._id,
                author: {
                  _id:
                    typeof comment.author === "string"
                      ? comment.author
                      : comment.author._id,
                  name:
                    typeof comment.author === "string"
                      ? "Anonymous"
                      : comment.author.name,
                },
                content: comment.content,
                rating: comment.rating,
                createdAt: comment.createdAt || new Date().toISOString(),
              })
            ) || [];

          setPerfume({ ...perfumeData, comments: transformedComments });
        }
      } else {
        alert(data.message || "Failed to delete comment");
      }
    } catch (error) {
      console.error("Error deleting comment:", error);
      alert("Error deleting comment");
    }
  };

  if (!perfume) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Success Popup */}
      {showSuccessPopup && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100]">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full mx-4 relative animate-[scale-in_0.3s_ease-out]">
            <button
              onClick={() => setShowSuccessPopup(false)}
              className="absolute top-4 right-4 btn btn-circle btn-ghost btn-sm"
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
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <svg
                  className="w-10 h-10 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                Success!
              </h3>
              <p className="text-gray-600">
                Your review has been {editingComment ? "updated" : "submitted"}{" "}
                successfully.
              </p>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-6 py-8">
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
          <span className="font-medium">Back to All Perfumes</span>
        </Link>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Images */}
          <div className="bg-white rounded-3xl shadow-xl p-8 sticky top-24 h-fit">
            <div
              className="mb-6 bg-gray-50 rounded-2xl p-6 flex items-center justify-center"
              style={{ minHeight: "400px" }}
            >
              <img
                src={mainImage}
                alt={perfume.perfumeName}
                className="w-full h-96 object-contain rounded-xl transition-opacity duration-300"
              />
            </div>

            <div className="grid grid-cols-4 gap-3">
              {(Array.isArray(perfume.uri) ? perfume.uri : [perfume.uri]).map(
                (img, index) => (
                  <button
                    key={index}
                    onClick={() => setMainImage(img)}
                    className={`relative group overflow-hidden rounded-xl border-2 transition-all duration-300 ${
                      mainImage === img
                        ? "border-black"
                        : "border-gray-200 hover:border-black"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${perfume.perfumeName} ${index + 1}`}
                      className="w-full h-24 object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </button>
                )
              )}
            </div>
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl shadow-xl p-8">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-4xl font-bold mb-2">
                    {perfume.perfumeName}
                  </h1>
                  <div className="flex items-center gap-2 text-gray-600">
                    <i className="fas fa-tag"></i>
                    <p className="text-xl font-medium">
                      {perfume.brand.brandName}
                    </p>
                  </div>
                </div>

                {/* Concentration Badge - always visible, styled by type */}
                <div className="relative inline-block">
                  {/* Glow effect for Extrait */}
                  {perfume.concentration.toLowerCase() === "extrait" && (
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600 rounded-2xl blur-lg opacity-75 animate-pulse"></div>
                  )}
                  <div
                    className={`relative px-8 py-4 rounded-2xl font-black text-xl shadow-2xl flex items-center gap-3 border-2
                      ${
                        perfume.concentration.toLowerCase() === "extrait"
                          ? "bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-white border-yellow-300"
                          : perfume.concentration.toLowerCase() === "edp"
                          ? "bg-blue-600 text-white border-blue-300"
                          : perfume.concentration.toLowerCase() === "edt"
                          ? "bg-green-600 text-white border-green-300"
                          : "bg-gray-700 text-white border-gray-300"
                      }
                    `}
                  >
                    {/* Icon by type */}
                    {perfume.concentration.toLowerCase() === "extrait" ? (
                      <i className="fas fa-crown animate-bounce"></i>
                    ) : perfume.concentration.toLowerCase() === "edp" ? (
                      <i className="fas fa-gem animate-pulse"></i>
                    ) : perfume.concentration.toLowerCase() === "edt" ? (
                      <i className="fas fa-tint animate-pulse"></i>
                    ) : (
                      <i className="fas fa-star animate-spin-slow"></i>
                    )}
                    <div className="flex flex-col leading-tight">
                      <span className="text-xs font-medium uppercase tracking-wider text-white/80">
                        {perfume.concentration.toLowerCase() === "extrait"
                          ? "Premium"
                          : perfume.concentration.toLowerCase() === "edp"
                          ? "Eau de Parfum"
                          : perfume.concentration.toLowerCase() === "edt"
                          ? "Eau de Toilette"
                          : "Concentration"}
                      </span>
                      <span className="text-lg font-black uppercase tracking-wide">
                        {perfume.concentration}
                      </span>
                    </div>
                    <i className="fas fa-star animate-spin-slow"></i>
                  </div>
                </div>
              </div>

              <div className="divider my-6"></div>

              <div className="grid grid-cols-3 gap-4">
                <div className="p-4">
                  <p className="text-xs text-gray-600 mb-1 font-medium">
                    Price
                  </p>
                  <p className="text-2xl font-bold text-green-700">
                    {perfume.price.toLocaleString("vi-VN")}₫
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-gray-600 mb-1 font-medium">
                    Volume
                  </p>
                  <p className="text-2xl font-bold text-blue-700">
                    {perfume.volume}ml
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-gray-600 mb-1 font-medium">For</p>
                  <div className="flex items-center gap-2">
                    {perfume.targetAudience === "female" && (
                      <i className="fas fa-venus text-2xl text-pink-600"></i>
                    )}
                    {perfume.targetAudience === "male" && (
                      <i className="fas fa-mars text-2xl text-blue-600"></i>
                    )}
                    {perfume.targetAudience === "unisex" && (
                      <i className="fas fa-users text-2xl text-purple-600"></i>
                    )}
                    <p className="text-xl font-bold text-purple-700 capitalize">
                      {perfume.targetAudience}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-3xl shadow-xl p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
                  <i className="fas fa-align-left text-white"></i>
                </div>
                <h3 className="text-2xl font-bold">Description</h3>
              </div>
              <p className="text-gray-700 leading-relaxed">
                {perfume.description}
              </p>
            </div>

            {/* Ingredients */}
            <div className="bg-white rounded-3xl shadow-xl p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
                  <i className="fas fa-flask text-white"></i>
                </div>
                <h3 className="text-2xl font-bold">Ingredients</h3>
              </div>
              <p className="text-gray-700 leading-relaxed">
                {perfume.ingredients}
              </p>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-12 bg-white rounded-3xl shadow-xl p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center">
              <i className="fas fa-star text-white"></i>
            </div>
            <h2 className="text-3xl font-bold">Reviews & Ratings</h2>
          </div>

          {!user ? (
            <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 mb-8">
              <div className="flex gap-4 items-center">
                <i className="fas fa-info-circle text-blue-600 text-3xl"></i>
                <div>
                  <p className="font-semibold text-gray-800 mb-1">
                    Want to share your experience?
                  </p>
                  <p className="text-gray-600">
                    Please{" "}
                    <Link
                      to="/login"
                      className="font-bold text-blue-600 hover:underline"
                    >
                      login
                    </Link>{" "}
                    to leave a review.
                  </p>
                </div>
              </div>
            </div>
          ) : !hasUserCommented && user && !user.isAdmin ? (
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 rounded-2xl mb-8 border-2 border-gray-200">
              <div className="flex items-center gap-2 mb-6">
                <i className="fas fa-pen text-gray-700"></i>
                <h3 className="text-xl font-bold">Share Your Experience</h3>
              </div>
              <form onSubmit={handleSubmitReview} className="space-y-5">
                <div className="form-control">
                  <label className="label pb-2">
                    <span className="label-text font-semibold text-gray-700">
                      Your Rating
                    </span>
                  </label>
                  <div className="flex gap-2 items-center">
                    <div className="flex gap-1">
                      {[1, 2, 3].map((star) => (
                        <i
                          key={star}
                          onClick={() => setRating(star)}
                          className={`fas fa-star text-4xl cursor-pointer transition-all duration-200 hover:scale-110 ${
                            star <= rating ? "text-yellow-500" : "text-gray-300"
                          }`}
                        ></i>
                      ))}
                    </div>
                    <span className="ml-2 text-lg font-semibold text-gray-700">
                      ({rating}/3)
                    </span>
                  </div>
                </div>
                <div className="form-control">
                  <label className="label pb-2">
                    <span className="label-text font-semibold text-gray-700">
                      Your Review
                    </span>
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="textarea textarea-bordered p-2 mt-1 w-full resize-none rounded-xl h-32 focus:outline-none text-base"
                    placeholder="Share your thoughts about this perfume..."
                  ></textarea>
                </div>
                <button
                  type="submit"
                  disabled={!comment.trim()}
                  className={`btn text-white rounded-full px-8 py-3 transition-all duration-200 shadow-lg font-semibold ${
                    comment.trim()
                      ? "bg-black hover:bg-gray-800 hover:scale-105 cursor-pointer"
                      : "bg-gray-400 cursor-not-allowed opacity-60"
                  }`}
                >
                  <i className="fas fa-check mr-2"></i>
                  Submit Review
                </button>
              </form>
            </div>
          ) : null}

          <div className="divider my-8"></div>

          {perfume.comments && perfume.comments.length > 0 ? (
            <>
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <i className="fas fa-comments"></i>
                Customer Reviews ({perfume.comments.length})
              </h3>
              <div className="space-y-4">
                {perfume.comments.map((c) => (
                  <div
                    key={c._id}
                    className="bg-gradient-to-r from-gray-50 to-white border-l-4 border-black pl-6 pr-6 py-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative"
                  >
                    {editingComment === c._id ? (
                      /* Edit Mode */
                      <div className="space-y-4">
                        <div className="form-control">
                          <label className="label pb-2">
                            <span className="label-text font-semibold text-gray-700">
                              Update Rating
                            </span>
                          </label>
                          <div className="flex gap-2 items-center">
                            <div className="flex gap-1">
                              {[1, 2, 3].map((star) => (
                                <i
                                  key={star}
                                  onClick={() => setEditRating(star)}
                                  className={`fas fa-star text-3xl cursor-pointer transition-all duration-200 hover:scale-110 ${
                                    star <= editRating
                                      ? "text-yellow-500"
                                      : "text-gray-300"
                                  }`}
                                ></i>
                              ))}
                            </div>
                            <span className="ml-2 text-lg font-semibold text-gray-700">
                              ({editRating}/3)
                            </span>
                          </div>
                        </div>
                        <div className="form-control">
                          <label className="label pb-2">
                            <span className="label-text font-semibold text-gray-700">
                              Update Review
                            </span>
                          </label>
                          <textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="textarea textarea-bordered w-full resize-none rounded-xl h-24 focus:outline-none text-base"
                          ></textarea>
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleUpdateComment(c._id)}
                            className="btn bg-black hover:bg-gray-800 text-white rounded-full px-6 py-2 transition-all duration-200 hover:scale-105"
                          >
                            <i className="fas fa-check mr-1"></i>
                            Save Changes
                          </button>
                          <button
                            onClick={() => setEditingComment(null)}
                            className="btn btn-ghost rounded-full px-6 py-2 hover:bg-gray-100 transition-all duration-200"
                          >
                            <i className="fas fa-times mr-1"></i>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* View Mode */
                      <>
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-gray-700 to-gray-900 rounded-full flex items-center justify-center text-white font-bold text-lg">
                              {c.author.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold text-gray-800">
                                {c.author.name}
                              </p>
                              <p className="text-xs text-gray-500 flex items-center gap-1">
                                <i className="fas fa-calendar"></i>
                                {new Date(c.createdAt).toLocaleDateString(
                                  "en-US",
                                  {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  }
                                )}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex flex-col items-end">
                              <div className="flex items-center gap-1 text-yellow-500 text-xl">
                                {"★".repeat(c.rating)}
                                {"☆".repeat(3 - c.rating)}
                              </div>
                              <span className="text-xs text-gray-600 font-semibold">
                                {c.rating}/3
                              </span>
                            </div>
                            {/* Options menu - only show for user's own comment */}
                            {user && c.author._id === user._id && (
                              <div className="relative">
                                <button
                                  onClick={() =>
                                    setShowOptionsMenu(
                                      showOptionsMenu === c._id ? null : c._id
                                    )
                                  }
                                  className="btn btn-circle btn-ghost btn-sm hover:bg-gray-100"
                                >
                                  <svg
                                    className="w-5 h-5 text-gray-600"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                                  </svg>
                                </button>
                                {showOptionsMenu === c._id && (
                                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
                                    <button
                                      onClick={() => {
                                        setEditingComment(c._id);
                                        setEditRating(c.rating);
                                        setEditContent(c.content);
                                        setShowOptionsMenu(null);
                                      }}
                                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 transition-colors"
                                    >
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2"
                                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                        />
                                      </svg>
                                      <span className="font-medium text-gray-700">
                                        Edit Review
                                      </span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        setShowDeleteConfirm(c._id);
                                        setShowOptionsMenu(null);
                                      }}
                                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-red-50 transition-colors text-red-600"
                                    >
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2"
                                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                        />
                                      </svg>
                                      <span className="font-medium">
                                        Delete Review
                                      </span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        <p className="text-gray-700 leading-relaxed">
                          {c.content}
                        </p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
              <i className="fas fa-comment-slash text-gray-400 text-6xl mb-4"></i>
              <p className="text-gray-500 text-lg font-medium mb-2">
                No reviews yet
              </p>
              <p className="text-gray-400 text-sm">
                Be the first to share your experience with this perfume!
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100]">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full mx-4">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <svg
                  className="w-10 h-10 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                Delete Review?
              </h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete your review? This action cannot
                be undone.
              </p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="btn btn-ghost flex-1 rounded-full px-6 py-3 hover:bg-gray-100 transition-all duration-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteComment(showDeleteConfirm)}
                  className="btn bg-red-600 hover:bg-red-700 text-white flex-1 rounded-full px-6 py-3 transition-all duration-200 hover:scale-105 font-semibold shadow-lg"
                >
                  <i className="fas fa-trash-alt mr-2"></i>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PerfumeDetail;
