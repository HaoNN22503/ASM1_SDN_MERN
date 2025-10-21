import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Perfume, Brand } from "../../types";

const Perfumes: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedPerfume, setSelectedPerfume] = useState<Perfume | null>(null);
  const [perfumeToDelete, setPerfumeToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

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
    fetch("http://localhost:5000/api/brands")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setBrands(data.data);
        }
      })
      .catch(() => {});

    // Fetch perfumes from API
    fetch("http://localhost:5000/api/perfumes")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setPerfumes(data.data);
        }
      })
      .catch(() => {});
  }, [navigate]);

  const openCreateModal = () => {
    setIsCreateOpen(true);
  };

  const openEditModal = (perfume: Perfume) => {
    setSelectedPerfume(perfume);
    setIsEditOpen(true);
  };

  const openDeleteModal = (id: string, name: string) => {
    setPerfumeToDelete({ id, name });
    setIsDeleteOpen(true);
  };

  const handleCreatePerfume = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const uriText = formData.get("uri") as string;

    const newPerfume = {
      perfumeName: formData.get("perfumeName") as string,
      brand: formData.get("brand") as string,
      price: parseInt(formData.get("price") as string),
      concentration: formData.get("concentration") as string,
      volume: parseInt(formData.get("volume") as string),
      targetAudience: formData.get("targetAudience") as
        | "male"
        | "female"
        | "unisex",
      description: formData.get("description") as string,
      ingredients: formData.get("ingredients") as string,
      uri: uriText.split("\n").filter((url) => url.trim()),
    };

    const token = localStorage.getItem("token");
    fetch("http://localhost:5000/api/perfumes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(newPerfume),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          showNotification("✅ Perfume created successfully!");
          setIsCreateOpen(false);
          // Reload perfumes list
          fetch("http://localhost:5000/api/perfumes")
            .then((res) => res.json())
            .then((data) => {
              if (data.success && Array.isArray(data.data)) {
                setPerfumes(data.data);
              }
            });
        } else {
          showNotification("❌ Failed to create perfume!");
        }
      })
      .catch(() => {
        showNotification("❌ Error creating perfume!");
      });
  };

  const handleUpdatePerfume = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const uriText = formData.get("uri") as string;

    const updatedPerfume = {
      _id: selectedPerfume?._id,
      perfumeName: formData.get("perfumeName") as string,
      brand: formData.get("brand") as string,
      price: parseInt(formData.get("price") as string),
      concentration: formData.get("concentration") as string,
      volume: parseInt(formData.get("volume") as string),
      targetAudience: formData.get("targetAudience") as
        | "male"
        | "female"
        | "unisex",
      description: formData.get("description") as string,
      ingredients: formData.get("ingredients") as string,
      uri: uriText.split("\n").filter((url) => url.trim()),
    };

    console.log("Updating perfume:", updatedPerfume);
    showNotification("✅ Perfume updated successfully!");
    setIsEditOpen(false);
    // In real app: call API and reload data
  };

  const confirmDelete = () => {
    if (perfumeToDelete) {
      const token = localStorage.getItem("token");
      fetch(`http://localhost:5000/api/perfumes/${perfumeToDelete.id}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            showNotification("✅ Perfume deleted successfully!");
            setIsDeleteOpen(false);
            // Reload perfumes list
            fetch("http://localhost:5000/api/perfumes")
              .then((res) => res.json())
              .then((data) => {
                if (data.success && Array.isArray(data.data)) {
                  setPerfumes(data.data);
                }
              });
          } else {
            showNotification("❌ Failed to delete perfume!");
          }
        })
        .catch(() => {
          showNotification("❌ Error deleting perfume!");
        });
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
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                Perfumes Management
              </h1>
              <p className="text-gray-600">
                Manage all perfumes in your collection
              </p>
            </div>
            <button
              onClick={openCreateModal}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105"
            >
              <i className="fas fa-plus-circle mr-2"></i>
              Add New Perfume
            </button>
          </div>
        </div>

        {/* Perfumes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {perfumes.map((perfume) => (
            <div
              key={perfume._id}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all overflow-hidden border border-gray-100 group"
            >
              <div className="relative overflow-hidden">
                <img
                  src={
                    perfume.uri && perfume.uri[0]
                      ? perfume.uri[0]
                      : "/assets/image/placeholder.jpg"
                  }
                  alt={perfume.perfumeName}
                  className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute top-3 right-3 px-3 py-1 bg-white/90 backdrop-blur-sm text-blue-600 text-xs font-bold rounded-lg shadow-lg">
                  {perfume.concentration}
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-bold text-lg text-gray-800 truncate mb-1">
                  {perfume.perfumeName}
                </h3>
                <p className="text-sm text-gray-500 font-medium mb-3">
                  {perfume.brand ? perfume.brand.brandName : "N/A"}
                </p>

                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-semibold capitalize border border-blue-200">
                    {perfume.targetAudience}
                  </span>
                  <span className="px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs font-semibold border border-purple-200">
                    {perfume.volume}ml
                  </span>
                </div>

                <p className="text-xl font-bold text-gray-800 mb-4">
                  {perfume.price ? perfume.price.toLocaleString("vi-VN") : "0"}{" "}
                  VND
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(perfume)}
                    className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-lg transition-colors font-medium text-sm"
                  >
                    <i className="fas fa-edit mr-1"></i>Edit
                  </button>
                  <button
                    onClick={() =>
                      openDeleteModal(perfume._id, perfume.perfumeName)
                    }
                    className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium text-sm"
                  >
                    <i className="fas fa-trash mr-1"></i>Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {perfumes.length === 0 && (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-bottle-droplet text-gray-400 text-3xl"></i>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No perfumes yet
            </h3>
            <p className="text-gray-500 mb-6">
              Get started by adding your first perfume
            </p>
            <button
              onClick={openCreateModal}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium"
            >
              <i className="fas fa-plus-circle mr-2"></i>Add Your First Perfume
            </button>
          </div>
        )}
      </main>

      {/* Create Modal (state-controlled) */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsCreateOpen(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-5">
            <h3 className="font-bold text-2xl mb-5">Create New Perfume</h3>
            <form onSubmit={handleCreatePerfume} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label mb-2">
                    <span className="label-text font-semibold text-gray-700">
                      Perfume Name *
                    </span>
                  </label>
                  <input
                    type="text"
                    name="perfumeName"
                    placeholder="Enter perfume name"
                    className="input input-bordered px-3 w-full border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base py-3 h-10"
                    required
                  />
                </div>
                <div className="form-control">
                  <label className="label mb-2">
                    <span className="label-text font-semibold text-gray-700">
                      Brand *
                    </span>
                  </label>
                  <select
                    name="brand"
                    className="select select-bordered px-3 w-full border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base  h-10"
                    required
                  >
                    <option value="">Select brand</option>
                    {brands.map((brand) => (
                      <option key={brand._id} value={brand._id}>
                        {brand.brandName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="form-control">
                  <label className="label mb-2">
                    <span className="label-text font-semibold text-gray-700">
                      Price (VND) *
                    </span>
                  </label>
                  <input
                    type="number"
                    name="price"
                    placeholder="0"
                    className="input input-bordered px-3 w-full border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base py-3 h-10"
                    required
                  />
                </div>
                <div className="form-control">
                  <label className="label mb-2">
                    <span className="label-text font-semibold text-gray-700">
                      Concentration *
                    </span>
                  </label>
                  <select
                    name="concentration"
                    className="select select-bordered w-full px-3 border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base h-10"
                    required
                  >
                    <option value="EDP">EDP</option>
                    <option value="EDT">EDT</option>
                    <option value="Extrait">Extrait</option>
                    <option value="Cologne">Cologne</option>
                  </select>
                </div>
                <div className="form-control">
                  <label className="label mb-2">
                    <span className="label-text font-semibold text-gray-700">
                      Volume (ml) *
                    </span>
                  </label>
                  <input
                    type="number"
                    name="volume"
                    placeholder="0"
                    className="input input-bordered w-full border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base px-3 h-10"
                    required
                  />
                </div>
              </div>

              <div className="form-control">
                <label className="label mb-2">
                  <span className="label-text font-semibold text-gray-700">
                    Target Audience *
                  </span>
                </label>
                <select
                  name="targetAudience"
                  className="select select-bordered w-full border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base px-3 h-10"
                  required
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>

              <div className="form-control flex items-center ">
                <label className="label mb-2">
                  <span className="label-text font-semibold text-gray-700">
                    Description *
                  </span>
                </label>
                <textarea
                  name="description"
                  placeholder="Enter description"
                  className="textarea textarea-bordered ml-3 border-2 border-gray-200 focus:border-blue-500 w-[200px] focus:outline-none rounded-xl resize-none text-base py-3 p-2 min-h-[96px]"
                  required
                ></textarea>
              </div>

              <div className="form-control">
                <label className="label mb-2">
                  <span className="label-text font-semibold text-gray-700">
                    Ingredients *
                  </span>
                </label>
                <input
                  type="text"
                  name="ingredients"
                  placeholder="Enter ingredients"
                  className="input input-bordered w-full border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base px-3 h-10"
                  required
                />
              </div>

              <div className="form-control flex items-center">
                <label className="label mb-2">
                  <span className="label-text font-semibold text-gray-700">
                    Image URLs (one per line) *
                  </span>
                </label>
                <textarea
                  name="uri"
                  placeholder={
                    "https://example.com/image1.jpg\nhttps://example.com/image2.jpg"
                  }
                  className="textarea textarea-bordered ml-3 border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl resize-none text-base p-2 w-[300px] min-h-[96px]"
                  required
                ></textarea>
              </div>

              <div className="flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-6 py-2 rounded-xl border-2 border-gray-300 bg-white text-gray-800 font-semibold hover:bg-gray-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold shadow hover:from-purple-700 hover:to-blue-700 transition-all"
                >
                  Create Perfume
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal (state-controlled) */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsEditOpen(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-5">
            <h3 className="font-bold text-2xl mb-5">Edit Perfume</h3>
            <form onSubmit={handleUpdatePerfume} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label mb-2">
                    <span className="label-text font-semibold text-gray-700">
                      Perfume Name *
                    </span>
                  </label>
                  <input
                    type="text"
                    name="perfumeName"
                    defaultValue={selectedPerfume?.perfumeName}
                    className="input input-bordered px-3 w-full border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base py-3 h-10"
                    required
                  />
                </div>
                <div className="form-control">
                  <label className="label mb-2">
                    <span className="label-text font-semibold text-gray-700">
                      Brand *
                    </span>
                  </label>
                  <select
                    name="brand"
                    defaultValue={
                      typeof selectedPerfume?.brand === "object"
                        ? selectedPerfume?.brand._id
                        : selectedPerfume?.brand
                    }
                    className="select select-bordered px-3 w-full border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base h-10"
                    required
                  >
                    {brands.map((brand) => (
                      <option key={brand._id} value={brand._id}>
                        {brand.brandName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="form-control">
                  <label className="label mb-2">
                    <span className="label-text font-semibold text-gray-700">
                      Price (VND) *
                    </span>
                  </label>
                  <input
                    type="number"
                    name="price"
                    defaultValue={selectedPerfume?.price}
                    className="input input-bordered px-3 w-full border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base py-3 h-10"
                    required
                  />
                </div>
                <div className="form-control">
                  <label className="label mb-2">
                    <span className="label-text font-semibold text-gray-700">
                      Concentration *
                    </span>
                  </label>
                  <select
                    name="concentration"
                    defaultValue={selectedPerfume?.concentration}
                    className="select select-bordered w-full px-3 border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base h-10"
                    required
                  >
                    <option value="EDP">EDP</option>
                    <option value="EDT">EDT</option>
                    <option value="Extrait">Extrait</option>
                    <option value="Cologne">Cologne</option>
                  </select>
                </div>
                <div className="form-control">
                  <label className="label mb-2">
                    <span className="label-text font-semibold text-gray-700">
                      Volume (ml) *
                    </span>
                  </label>
                  <input
                    type="number"
                    name="volume"
                    defaultValue={selectedPerfume?.volume}
                    className="input input-bordered w-full border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base px-3 h-10"
                    required
                  />
                </div>
              </div>

              <div className="form-control">
                <label className="label mb-2">
                  <span className="label-text font-semibold text-gray-700">
                    Target Audience *
                  </span>
                </label>
                <select
                  name="targetAudience"
                  defaultValue={selectedPerfume?.targetAudience}
                  className="select select-bordered w-full border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base px-3 h-10"
                  required
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>

              <div className="form-control flex items-center ">
                <label className="label mb-2">
                  <span className="label-text font-semibold text-gray-700">
                    Description *
                  </span>
                </label>
                <textarea
                  name="description"
                  defaultValue={selectedPerfume?.description}
                  className="textarea textarea-bordered ml-3 border-2 border-gray-200 focus:border-blue-500 w-[200px] focus:outline-none rounded-xl resize-none text-base py-3 p-2 min-h-[96px]"
                  required
                ></textarea>
              </div>

              <div className="form-control">
                <label className="label mb-2">
                  <span className="label-text font-semibold text-gray-700">
                    Ingredients *
                  </span>
                </label>
                <input
                  type="text"
                  name="ingredients"
                  defaultValue={selectedPerfume?.ingredients}
                  className="input input-bordered w-full border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl text-base px-3 h-10"
                  required
                />
              </div>

              <div className="form-control flex items-center">
                <label className="label mb-2">
                  <span className="label-text font-semibold text-gray-700">
                    Image URLs (one per line) *
                  </span>
                </label>
                <textarea
                  name="uri"
                  defaultValue={
                    Array.isArray(selectedPerfume?.uri)
                      ? selectedPerfume?.uri.join("\n")
                      : selectedPerfume?.uri
                  }
                  className="textarea textarea-bordered ml-3 border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-xl resize-none text-base p-2 w-[300px] min-h-[96px]"
                  required
                ></textarea>
              </div>

              <div className="flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-6 py-2 rounded-xl border-2 border-gray-300 bg-white text-gray-800 font-semibold hover:bg-gray-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold shadow hover:from-purple-700 hover:to-blue-700 transition-all"
                >
                  Update Perfume
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal (state-controlled) */}
      {isDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsDeleteOpen(false)}
          />
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-0">
            {/* Header with gradient background */}
            <div className="rounded-t-3xl bg-gradient-to-r from-pink-400 to-pink-500 px-8 pt-8 pb-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white/30 rounded-2xl flex items-center justify-center">
                  <i className="fas fa-exclamation-triangle text-white text-3xl"></i>
                </div>
                <div>
                  <h3 className="font-bold text-2xl text-white">
                    Confirm Delete
                  </h3>
                  <p className="text-white/80 text-sm mt-1">
                    This action cannot be undone
                  </p>
                </div>
              </div>
            </div>

            <div className="px-8 pb-8 pt-2 space-y-6">
              <div
                className="bg-rose-50 border border-rose-200 rounded-xl p-6 flex flex-col items-center justify-center"
                style={{ boxShadow: "0 0 0 2px #fda4af" }}
              >
                <p className="text-gray-700 text-center text-lg">
                  Are you sure you want to delete
                  <br />
                  <span className="font-bold text-xl text-pink-600">
                    {perfumeToDelete?.name ? (
                      <span style={{ fontWeight: 700 }}>
                        {perfumeToDelete.name}
                      </span>
                    ) : (
                      ""
                    )}
                  </span>
                  ?
                </p>
              </div>

              <p className="text-base text-gray-600 text-center flex items-center justify-center gap-2">
                <i className="fas fa-info-circle text-gray-400"></i>
                All data associated with this perfume will be permanently
                removed.
              </p>

              <div className="flex gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDeleteOpen(false)}
                  className="flex-1 px-0 py-0 rounded-xl bg-gray-100 border border-gray-200 hover:bg-gray-200 text-gray-700 font-semibold text-lg h-14 flex items-center justify-center gap-2 shadow"
                  style={{ minWidth: 0 }}
                >
                  <i className="fas fa-times text-xl"></i>
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="flex-1 px-0 py-0 rounded-xl bg-gradient-to-r from-pink-400 to-pink-500 hover:from-pink-500 hover:to-pink-600 text-white font-semibold text-lg h-14 flex items-center justify-center gap-2 shadow"
                  style={{ minWidth: 0 }}
                >
                  <i className="fas fa-trash text-xl"></i>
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

export default Perfumes;
