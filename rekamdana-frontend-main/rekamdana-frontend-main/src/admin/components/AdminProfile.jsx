import React, { useState, useEffect } from "react";
import { User, Mail, Shield, Camera, Save, Key } from "lucide-react";
import api from "../../api/api";

const AdminProfile = () => {
  const [user, setUser] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
    address: "",
  });
  const [toastMessage, setToastMessage] = useState(null);

  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    // Load from localStorage
    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
    setUser(savedUser);
    setFormData({
      username: savedUser.username || "",
      email: savedUser.email || "",
      phone: savedUser.phone_number || "",
      address: savedUser.domisili || "",
    });

    // Refresh data terbaru dari server
    const fetchAdminProfile = async () => {
      try {
        if (savedUser.id) {
          const res = await api.get(`/users/${savedUser.id}`);
          const freshUser = res.data.user || res.data;
          if (freshUser) {
            setUser((prev) => ({ ...prev, ...freshUser }));
            setFormData({
              username: freshUser.username || "",
              email: freshUser.email || "",
              phone: freshUser.phone_number || "",
              address: freshUser.domisili || "",
            });
            localStorage.setItem("user", JSON.stringify({ ...savedUser, ...freshUser }));
            window.dispatchEvent(new Event("storage"));
          }
        }
      } catch (err) {
        console.error("Gagal mengambil data profil admin terbaru:", err);
      }
    };

    fetchAdminProfile();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const form = new FormData();
      form.append("image", file);

      const token = localStorage.getItem("token");
      const res = await api.put("/users/profile/upload-image", form, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const updatedUserFromApi = res.data.user;
      const newImageUrl = res.data.imageUrl || updatedUserFromApi?.image;

      if (!newImageUrl) {
        alert("Upload berhasil tapi URL gambar tidak ditemukan.");
        return;
      }

      const updatedUser = {
        ...user,
        ...(updatedUserFromApi || {}),
        image: newImageUrl,
      };

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      showToast("Foto profil admin berhasil diperbarui!");
      window.dispatchEvent(new Event("storage"));
    } catch (err) {
      console.error("Upload image error:", err);
      alert(
        err.response?.data?.message ||
          "Gagal upload foto profil admin. Pastikan ukuran file < 2MB.",
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    try {
      if (user.id) {
        await api.put(`/admin/users/${user.id}`, {
          username: formData.username,
          phone_number: formData.phone,
          domisili: formData.address,
          image: user.image,
        });
      }

      const updatedUser = {
        ...user,
        username: formData.username,
        phone_number: formData.phone,
        domisili: formData.address,
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      setIsEditing(false);
      showToast("Profil berhasil diperbarui!");
      window.dispatchEvent(new Event("storage"));
    } catch (err) {
      alert(
        "Gagal menyimpan profil: " +
          (err.response?.data?.message || err.message),
      );
    }
  };

  const avatarUrl =
    user.image ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username || "Admin")}&background=random`;

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!newPassword.trim()) {
      alert("Password tidak boleh kosong");
      return;
    }

    try {
      await api.put(`/admin/users/${user.id}/reset-password`, {
        newPassword: newPassword,
      });
      showToast("Password berhasil diubah!");
      setIsPasswordModalOpen(false);
      setNewPassword("");
    } catch (err) {
      alert(
        "Gagal merubah password: " +
          (err.response?.data?.message || err.message),
      );
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-fade-in-up relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 right-8 z-50 animate-bounce-short">
          <div className="bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg shadow-emerald-500/20 font-medium flex items-center gap-2">
            <Shield className="w-5 h-5" />
            {toastMessage}
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-8 lg:p-10 text-white relative overflow-hidden shadow-xl">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-blue-500/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          {/* Avatar Group */}
          <div className="relative group">
            <div className="w-32 h-32 rounded-full p-1 bg-white/20 backdrop-blur-sm border border-white/30 shadow-2xl relative overflow-hidden flex items-center justify-center bg-slate-800">
              {uploadingImage ? (
                <div className="flex flex-col items-center justify-center text-xs text-white">
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mb-1"></div>
                  <span>Mengunggah...</span>
                </div>
              ) : (
                <img
                  src={avatarUrl}
                  alt="Profile Avatar"
                  className="w-full h-full rounded-full object-cover"
                />
              )}
            </div>
            {isEditing && (
              <label className="absolute bottom-0 right-0 p-2.5 bg-blue-600 hover:bg-blue-700 rounded-full text-white shadow-lg border-2 border-slate-900 transition-transform transform hover:scale-110 cursor-pointer">
                <Camera className="w-5 h-5" />
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
              </label>
            )}
          </div>

          {/* User Info Header */}
          <div className="text-center md:text-left flex-1">
            <h1 className="text-3xl font-bold tracking-tight mb-2">
              {user.username || "Admin Utama"}
            </h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-300">
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full text-sm font-medium backdrop-blur-sm border border-white/10">
                <Shield className="w-4 h-4 text-emerald-400" />
                {user.role === "admin" ? "System Administrator" : "User"}
              </span>
              <span className="flex items-center gap-1.5 text-sm">
                <Mail className="w-4 h-4" />
                {user.email}
              </span>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex-shrink-0 pt-4 md:pt-0">
            {isEditing ? (
              <div className="flex gap-3">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-all backdrop-blur-sm border border-white/20"
                >
                  Batal
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 shadow-lg shadow-blue-500/30 text-white font-semibold transition-all"
                >
                  <Save className="w-4 h-4" />
                  Simpan Perubahan
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-6 py-3 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-semibold transition-all shadow-xl shadow-white/5"
              >
                Edit Profil
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Details Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Personal Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-sm border border-slate-200/60 relative">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-blue-500" />
              Informasi Pribadi
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Nama Lengkap
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-slate-50 focus:bg-white"
                  />
                ) : (
                  <div className="w-full p-3 rounded-xl border border-transparent bg-slate-50 text-slate-800 font-medium">
                    {user.username || "-"}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Email Utama
                </label>
                <div className="w-full p-3 rounded-xl border border-transparent bg-slate-50 text-slate-500 font-medium cursor-not-allowed">
                  {user.email || "-"}
                </div>
                {isEditing && (
                  <p className="text-xs text-slate-400 mt-1">
                    Email tidak dapat diubah
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Nomor Telepon
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-slate-50 focus:bg-white"
                    placeholder="08123456789"
                  />
                ) : (
                  <div className="w-full p-3 rounded-xl border border-transparent bg-slate-50 text-slate-800 font-medium flex items-center gap-2">
                    {user.phone_number || "-"}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Domisili
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-slate-50 focus:bg-white"
                    placeholder="Kota / Daerah"
                  />
                ) : (
                  <div className="w-full p-3 rounded-xl border border-transparent bg-slate-50 text-slate-800 font-medium flex items-center gap-2">
                    {user.domisili || "-"}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Security & Status */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/60">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Key className="w-5 h-5 text-amber-500" />
              Keamanan Akun
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              Disarankan untuk memperbarui password Anda secara berkala agar
              akun tetap aman.
            </p>
            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="w-full py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer"
            >
              Ubah Password
            </button>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-6 border border-blue-100/50 shadow-inner">
            <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wider">
              Status Akun
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-600 font-medium text-sm">
                  Status Saat Ini
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-bold">
                  {user.status_mahasiswa || "Aktif"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600 font-medium text-sm">
                  Bergabung Sejak
                </span>
                <span className="text-slate-900 font-semibold text-sm">
                  {user.created_at
                    ? new Date(user.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "-"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">
                Ubah Password
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Masukkan password baru Anda.
              </p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Password Baru
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50 focus:bg-white transition-colors"
                  placeholder="Masukkan password baru"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsPasswordModalOpen(false);
                    setNewPassword("");
                  }}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg shadow-blue-500/30 transition-all"
                >
                  Simpan Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProfile;
