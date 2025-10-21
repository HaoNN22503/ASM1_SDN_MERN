import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Brand } from "../../types";

const Brands: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [brandToDelete, setBrandToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);
  // State for showing the option menu for a brand
  const [showMenu, setShowMenu] = useState<string | null>(null);

  // Close menu on click outside
  useEffect(() => {
    const handleClick = () => setShowMenu(null);
    if (showMenu) {
      window.addEventListener("click", handleClick);
      return () => window.removeEventListener("click", handleClick);
    }
  }, [showMenu]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  // Remove dialog refs for edit/delete, use state for overlays
  // Edit and Delete overlays are controlled by selectedBrand and brandToDelete state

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

    // Fetch brands from API
    const token = localStorage.getItem("token");
    fetch("http://localhost:5000/api/brands", {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setBrands(data.data);
        } else {
          setBrands([]);
        }
      })
      .catch(() => setBrands([]));
  }, [navigate]);

  const openCreateModal = () => {
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
  };

  const openEditModal = (id: string, name: string) => {
    setSelectedBrand({ id, name });
  };

  const closeEditModal = () => {
    setSelectedBrand(null);
  };

  const openDeleteModal = (id: string, name: string) => {
    setBrandToDelete({ id, name });
  };

  const closeDeleteModal = () => {
    setBrandToDelete(null);
  };

  const handleCreateBrand = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const brandName = formData.get("brandName") as string;
    const token = localStorage.getItem("token");
    fetch("http://localhost:5000/api/brands", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ brandName }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          showNotification("Brand created successfully!", "success");
          closeCreateModal();
          // Reload brands
          fetch("http://localhost:5000/api/brands", {
            headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          })
            .then((res) => res.json())
            .then((data) => {
              if (data.success && Array.isArray(data.data)) {
                setBrands(data.data);
              }
            });
        } else {
          showNotification("Failed to create brand!", "error");
        }
      })
      .catch(() => {
        showNotification("Error creating brand!", "error");
      });
  };

  const handleUpdateBrand = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const brandName = formData.get("brandName") as string;
    const token = localStorage.getItem("token");
    if (!selectedBrand) return;
    fetch(`http://localhost:5000/api/brands/${selectedBrand.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ brandName }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          showNotification("Brand updated successfully!", "success");
          closeEditModal();
          // Reload brands
          fetch("http://localhost:5000/api/brands", {
            headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          })
            .then((res) => res.json())
            .then((data) => {
              if (data.success && Array.isArray(data.data)) {
                setBrands(data.data);
              }
            });
        } else {
          showNotification("Failed to update brand!", "error");
        }
      })
      .catch(() => {
        showNotification("Error updating brand!", "error");
      });
  };

  const confirmDelete = () => {
    if (brandToDelete) {
      const token = localStorage.getItem("token");
      fetch(`http://localhost:5000/api/brands/${brandToDelete.id}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            showNotification("Brand deleted successfully!", "success");
            closeDeleteModal();
            // Reload brands
            fetch("http://localhost:5000/api/brands", {
              headers: {
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
            })
              .then((res) => res.json())
              .then((data) => {
                if (data.success && Array.isArray(data.data)) {
                  setBrands(data.data);
                }
              });
          } else {
            showNotification("Failed to delete brand!", "error");
          }
        })
        .catch(() => {
          showNotification("Error deleting brand!", "error");
        });
    }
  };

  // Notification modal state
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error";
    visible: boolean;
  }>({ message: "", type: "success", visible: false });

  const showNotification = (
    message: string,
    type: "success" | "error" = "success"
  ) => {
    setNotification({ message, type, visible: true });
    setTimeout(() => {
      setNotification((prev) => ({ ...prev, visible: false }));
    }, 2500);
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const time = date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const day = date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
    });
    return { time, day };
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-green-50 via-white to-blue-50 min-h-screen">
      {/* Notification Modal */}
      {notification.visible && (
        <div
          className={`fixed top-6 left-1/2 z-[100] -translate-x-1/2 px-6 py-4 rounded-xl shadow-lg flex items-center gap-3 transition-all duration-300
          ${
            notification.type === "success"
              ? "bg-green-500 text-white"
              : "bg-red-500 text-white"
          }
        `}
        >
          <i
            className={`fas ${
              notification.type === "success"
                ? "fa-check-circle"
                : "fa-times-circle"
            } text-2xl`}
          ></i>
          <span className="font-semibold text-lg">{notification.message}</span>
        </div>
      )}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                Brands Management
              </h1>
              <p className="text-gray-600">
                Manage all brands in your perfume collection
              </p>
            </div>
            <button
              onClick={openCreateModal}
              className="px-6 py-3 bg-gradient-to-r from-green-400 to-emerald-400 hover:from-green-500 hover:to-emerald-500 text-white font-semibold rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
            >
              <i className="fas fa-plus-circle mr-2"></i>
              Add New Brand
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {brands.map((brand) => {
            const dateTime = formatDateTime(
              (brand as Brand & { createdAt: string }).createdAt
            );
            return (
              <div
                key={brand._id}
                className="bg-white rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 p-6 group relative"
              >
                {/* Option button on far left */}
                <div className="absolute top-4 right-4 z-10">
                  <div className="relative">
                    <button
                      className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowMenu(showMenu === brand._id ? null : brand._id);
                      }}
                    >
                      <i className="fas fa-ellipsis-v text-gray-400 text-lg"></i>
                    </button>
                    {showMenu === brand._id && (
                      <div className="absolute left-10 top-0 bg-white rounded-2xl shadow-xl w-44 p-2 border border-gray-100 z-50 flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(brand._id, brand.brandName);
                            setShowMenu(null);
                          }}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 text-gray-700 hover:text-blue-600 rounded-xl transition-all"
                        >
                          <i className="fas fa-edit text-lg"></i>
                          <span className="font-medium text-base">Update</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openDeleteModal(brand._id, brand.brandName);
                            setShowMenu(null);
                          }}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-rose-50 text-gray-700 hover:text-rose-600 rounded-xl transition-all"
                        >
                          <i className="fas fa-trash text-lg"></i>
                          <span className="font-medium text-base">Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-start mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-300">
                    <i className="fas fa-tag text-gray-600 text-xl"></i>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-1 truncate w-full">
                    {brand.brandName}
                  </h3>
                  <p className="text-xs text-gray-400">
                    {dateTime.time}, {dateTime.day}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {brands.length === 0 && (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-tags text-gray-400 text-3xl"></i>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No brands yet
            </h3>
            <p className="text-gray-500 mb-6">
              Get started by creating your first brand
            </p>
            <button
              onClick={openCreateModal}
              className="px-6 py-3 bg-gradient-to-r from-green-400 to-emerald-400 hover:from-green-500 hover:to-emerald-500 text-white rounded-2xl font-medium shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
            >
              <i className="fas fa-plus-circle mr-2"></i>Add Your First Brand
            </button>
          </div>
        )}
      </main>

      {/* Create Brand Popup Overlay */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
          <div className="modal-box max-w-md w-full rounded-[2rem] shadow-2xl border-0 p-0 overflow-hidden relative animate-fadeIn">
            {/* Header gradient */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-400 p-8 pb-6 flex items-center gap-5">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <i className="fas fa-plus text-white text-3xl"></i>
              </div>
              <div>
                <h3 className="font-bold text-3xl text-white leading-tight">
                  Create New Brand
                </h3>
                <p className="text-green-50 text-base mt-1 font-medium">
                  Add a new brand to your collection
                </p>
              </div>
            </div>
            <form
              onSubmit={handleCreateBrand}
              className="space-y-4 px-8 pt-6 pb-8 bg-white"
            >
              <div className="form-control flex flex-col">
                <label className="label mb-1">
                  <span className="label-text font-semibold text-gray-700 text-base flex items-center gap-2">
                    <i className="fas fa-tag text-green-500"></i>
                    Brand Name *
                  </span>
                </label>
                <input
                  type="text"
                  name="brandName"
                  placeholder="e.g., Chanel, Dior, Versace..."
                  className="input px-3 input-bordered border border-gray-200 focus:border-green-500 focus:outline-none rounded-xl h-12 text-base transition-all duration-300 bg-gray-50"
                  required
                />
                <label className="label mt-1">
                  <span className="label-text-alt text-gray-500">
                    Enter the brand name you want to add
                  </span>
                </label>
              </div>
              <div className="flex gap-4 pt-2">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  className="flex-1 px-0 py-0 h-14 bg-gray-100 hover:bg-gray-200 text-gray-500 font-semibold rounded-2xl transition-all duration-300 border-0 text-lg flex items-center justify-center gap-2 shadow-none"
                >
                  <i className="fas fa-times text-xl"></i> Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-0 py-0 h-14 bg-gradient-to-r from-green-500 to-emerald-400 hover:from-green-600 hover:to-emerald-500 text-white font-semibold rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 text-lg flex items-center justify-center gap-2"
                >
                  <i className="fas fa-check text-xl"></i> Create Brand
                </button>
              </div>
            </form>
            <button
              className="absolute top-5 right-5 text-white/70 hover:text-white text-3xl bg-transparent border-0 p-0 m-0"
              onClick={closeCreateModal}
              aria-label="Close"
              type="button"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {/* Edit Brand Popup Overlay */}
      {selectedBrand && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
          <div className="modal-box bg-white max-w-md w-full rounded-[2rem] shadow-2xl border-0 p-0 overflow-hidden relative animate-fadeIn">
            {/* Header gradient */}
            <div className="bg-gradient-to-r from-sky-400 to-cyan-400 p-8 pb-6 flex items-center gap-5">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <i className="fas fa-edit text-white text-3xl"></i>
              </div>
              <div>
                <h3 className="font-bold text-3xl text-white leading-tight">
                  Edit Brand
                </h3>
                <p className="text-blue-50 text-base mt-1 font-medium">
                  Update brand information
                </p>
              </div>
            </div>
            <form
              onSubmit={handleUpdateBrand}
              className="space-y-4 px-8 pt-6 pb-8 bg-white"
            >
              <div className="form-control flex flex-col">
                <label className="label mb-1">
                  <span className="label-text font-semibold text-gray-700 text-base flex items-center gap-2">
                    <i className="fas fa-tag text-blue-500"></i>
                    Brand Name *
                  </span>
                </label>
                <input
                  type="text"
                  name="brandName"
                  defaultValue={selectedBrand?.name}
                  placeholder="Enter brand name"
                  className="input px-3 input-bordered border border-gray-200 focus:border-sky-400 focus:outline-none rounded-xl h-12 text-base transition-all duration-300 bg-gray-50"
                  required
                />
                <label className="label mt-1">
                  <span className="label-text-alt text-gray-500">
                    Modify the brand name as needed
                  </span>
                </label>
              </div>
              <div className="flex gap-4 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="flex-1 px-0 py-0 h-14 bg-gray-100 hover:bg-gray-200 text-gray-500 font-semibold rounded-2xl transition-all duration-300 border-0 text-lg flex items-center justify-center gap-2 shadow-none"
                >
                  <i className="fas fa-times text-xl"></i> Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-0 py-0 h-14 bg-gradient-to-r from-sky-400 to-cyan-400 hover:from-sky-500 hover:to-cyan-500 text-white font-semibold rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 text-lg flex items-center justify-center gap-2"
                >
                  <i className="fas fa-save text-xl"></i> Update Brand
                </button>
              </div>
            </form>
            <button
              className="absolute top-5 right-5 text-white/70 hover:text-white text-3xl bg-transparent border-0 p-0 m-0"
              onClick={closeEditModal}
              aria-label="Close"
              type="button"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {/* Delete Brand Popup Overlay */}
      {brandToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
          <div className="modal-box bg-white max-w-md w-full rounded-[2rem] shadow-2xl border-0 p-0 overflow-hidden relative animate-fadeIn">
            {/* Header gradient */}
            <div className="bg-gradient-to-r from-pink-500 to-rose-400 p-8 pb-6 flex items-center gap-5">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <i className="fas fa-exclamation-triangle text-white text-3xl"></i>
              </div>
              <div>
                <h3 className="font-bold text-3xl text-white leading-tight">
                  Confirm Delete
                </h3>
                <p className="text-pink-50 text-base mt-1 font-medium">
                  This action cannot be undone
                </p>
              </div>
            </div>
            <div className="px-8 pt-6 pb-8 bg-white space-y-5">
              <div className="rounded-2xl border border-pink-200 bg-pink-50 py-5 px-4 text-center">
                <span className="block text-gray-700 text-lg font-medium">
                  Are you sure you want to delete
                </span>
                <span className="block text-2xl font-bold text-pink-600 mt-1 mb-1">
                  {brandToDelete?.name}
                </span>
                <span className="block text-gray-700 text-lg font-medium">
                  ?
                </span>
              </div>
              <div className="flex items-center justify-center gap-2 text-gray-500 text-base">
                <i className="fas fa-info-circle"></i>
                <span>
                  All data associated with this brand will be permanently
                  removed.
                </span>
              </div>
              <div className="flex gap-4 pt-2">
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  className="flex-1 px-0 py-0 h-14 bg-gray-100 hover:bg-gray-200 text-gray-500 font-semibold rounded-2xl transition-all duration-300 border-0 text-lg flex items-center justify-center gap-2 shadow-none"
                >
                  <i className="fas fa-times text-xl"></i> Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="flex-1 px-0 py-0 h-14 bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 text-white font-semibold rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 text-lg flex items-center justify-center gap-2"
                >
                  <i className="fas fa-trash text-xl"></i> Delete
                </button>
              </div>
            </div>
            <button
              className="absolute top-5 right-5 text-white/70 hover:text-white text-3xl bg-transparent border-0 p-0 m-0"
              onClick={closeDeleteModal}
              aria-label="Close"
              type="button"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Brands;
