import React, { useState, useEffect } from "react";
import api from "../../api/api";
import {
  Plus,
  Edit2,
  Trash2,
  GraduationCap,
  FileText,
  Plane,
  X,
  Shield,
  UserPlus,
  Receipt,
  Wallet,
  ShoppingCart,
  Home,
  Car,
  Heart,
  Music,
  Briefcase,
  Coffee,
  CheckCircle2,
} from "lucide-react";

// Available Category Icons matching the screenshot
const categoryIcons = [
  {
    id: "graduation",
    icon: GraduationCap,
    label: "Pendidikan",
    color: "bg-blue-100 text-blue-600",
  },
  {
    id: "receipt",
    icon: Receipt,
    label: "Tagihan",
    color: "bg-slate-100 text-slate-600",
  },
  {
    id: "plane",
    icon: Plane,
    label: "Wisata",
    color: "bg-amber-100 text-amber-500",
    specialBg: "bg-[#FEF9C3] text-[#CA8A04]",
  },
  {
    id: "wallet",
    icon: Wallet,
    label: "Keuangan",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    id: "cart",
    icon: ShoppingCart,
    label: "Belanja",
    color: "bg-rose-100 text-rose-600",
  },
  {
    id: "home",
    icon: Home,
    label: "Rumah",
    color: "bg-indigo-100 text-indigo-600",
  },
  {
    id: "car",
    icon: Car,
    label: "Transportasi",
    color: "bg-cyan-100 text-cyan-600",
  },
  {
    id: "heart",
    icon: Heart,
    label: "Kesehatan",
    color: "bg-pink-100 text-pink-600",
  },
  {
    id: "music",
    icon: Music,
    label: "Hiburan",
    color: "bg-purple-100 text-purple-600",
  },
  {
    id: "briefcase",
    icon: Briefcase,
    label: "Perjalanan",
    color: "bg-sky-100 text-sky-600",
  },
  {
    id: "coffee",
    icon: Coffee,
    label: "Kuliner",
    color: "bg-orange-100 text-orange-600",
  },
  {
    id: "plus",
    icon: Plus,
    label: "Lainnya",
    color: "bg-slate-100 text-slate-600",
  },
];

const AdminSystemSettings = () => {
  const [activeSubTab, setActiveSubTab] = useState("kategori");

  // Initial Category Data matching screenshot
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem("admin_categories");
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((cat) => {
        const iconObj =
          categoryIcons.find((i) => i.id === cat.iconId) || categoryIcons[0];
        // Sanitize huge IDs from Date.now() to small integers for Postgres
        const sanitizedId =
          cat.id > 1000000 ? Math.floor(Math.random() * 9000) + 1000 : cat.id;
        return { ...cat, id: sanitizedId, icon: iconObj.icon };
      });
    }
    return [
      {
        id: 1,
        no: "01",
        name: "Tabungan Pendidikan",
        type: "Pemasukan",
        iconId: "graduation",
        icon: GraduationCap,
        iconBg: "bg-blue-100 text-blue-600",
      },
      {
        id: 2,
        no: "02",
        name: "Biaya Admin",
        type: "Pengeluaran",
        iconId: "receipt",
        icon: FileText,
        iconBg: "bg-slate-100 text-slate-600",
      },
      {
        id: 3,
        no: "03",
        name: "Tabungan Wisata",
        type: "Pemasukan",
        iconId: "plane",
        icon: Plane,
        iconBg: "bg-amber-100 text-amber-500",
      },
    ];
  });

  // Modal State for Add Category
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: "",
    type: "Pemasukan",
    iconId: "graduation",
  });
  const [showAllIcons, setShowAllIcons] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Modal State for Edit Category
  const [editingCategory, setEditingCategory] = useState(null);

  // Configuration Form State
  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem("admin_config");
    if (saved) return JSON.parse(saved);
    return {
      appName: "Rekam Dana Admin",
      systemEmail: "system@rekamdana.id",
      appDescription:
        "Sistem manajemen tabungan kelompok dan pencatatan transaksi terpadu untuk efisiensi finansial bersama.",
      maintenanceMode: false,
    };
  });

  // Admins State
  const [admins, setAdmins] = useState([]);

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const res = await api.get("/admin/users");
        if (res.data && res.data.users) {
          const adminUsers = res.data.users.filter((u) => u.role === "admin");
          setAdmins(adminUsers);
        }
      } catch (err) {
        console.error("Failed to fetch admins:", err);
      }
    };
    fetchAdmins();
  }, []);

  // Persist states to localStorage
  useEffect(() => {
    // Save categories without icon component to avoid circular JSON
    const catsToSave = categories.map(({ icon, ...rest }) => rest);
    localStorage.setItem("admin_categories", JSON.stringify(catsToSave));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem("admin_config", JSON.stringify(config));
  }, [config]);
  const [isAddAdminModalOpen, setIsAddAdminModalOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    name: "",
    email: "",
    password: "",
  });

  // Add Category Handler
  const handleAddCategorySubmit = (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;

    const selectedIconObj =
      categoryIcons.find((c) => c.id === newCategory.iconId) ||
      categoryIcons[0];

    // Convert Date.now() ID to a small integer (max int in postgres is 2147483647)
    // We can use a random ID between 1000 and 9999
    const newId = Math.floor(Math.random() * 9000) + 1000;

    const nextNo = (categories.length + 1).toString().padStart(2, "0");
    const createdCategory = {
      id: newId,
      no: nextNo,
      name: newCategory.name.trim(),
      type: newCategory.type,
      iconId: selectedIconObj.id,
      icon: selectedIconObj.icon,
      iconBg:
        newCategory.type === "Pemasukan"
          ? selectedIconObj.color || "bg-blue-100 text-blue-600"
          : "bg-rose-100 text-rose-600",
    };

    // Before adding, let's fix any existing categories that have huge IDs
    const fixedCategories = categories.map((c) =>
      c.id > 1000000
        ? { ...c, id: Math.floor(Math.random() * 9000) + 1000 }
        : c,
    );

    setCategories([...fixedCategories, createdCategory]);
    setNewCategory({ name: "", type: "Pemasukan", iconId: "graduation" });
    setIsAddModalOpen(false);
    showToast("Kategori baru berhasil ditambahkan!");
  };

  // Edit Category Submit
  const handleEditCategorySubmit = (e) => {
    e.preventDefault();
    if (!editingCategory) return;

    setCategories((prev) =>
      prev.map((c) => (c.id === editingCategory.id ? editingCategory : c)),
    );
    setEditingCategory(null);
  };

  // Delete Category Handler
  const handleDeleteCategory = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  // Add Admin Handler
  const handleAddAdminSubmit = async (e) => {
    e.preventDefault();
    if (
      !newAdmin.name.trim() ||
      !newAdmin.email.trim() ||
      !newAdmin.password.trim()
    )
      return;

    try {
      const res = await api.post("/admin/admins", {
        name: newAdmin.name.trim(),
        email: newAdmin.email.trim(),
        password: newAdmin.password,
      });

      setAdmins([...admins, res.data.user]);
      setNewAdmin({ name: "", email: "", password: "" });
      setIsAddAdminModalOpen(false);
      showToast("Akun admin baru berhasil dibuat!");
    } catch (err) {
      alert(
        "Gagal membuat admin: " + (err.response?.data?.message || err.message),
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* SUB-TABS NAVIGATION (Kategori | Konfigurasi | Akun Admin) */}
      <div className="border-b border-slate-200 flex items-center gap-8">
        <button
          onClick={() => setActiveSubTab("kategori")}
          className={`pb-3 text-sm font-semibold transition-all relative ${
            activeSubTab === "kategori"
              ? "text-[#3B82F6] font-bold"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Kategori
          {activeSubTab === "kategori" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#3B82F6] rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveSubTab("konfigurasi")}
          className={`pb-3 text-sm font-semibold transition-all relative ${
            activeSubTab === "konfigurasi"
              ? "text-[#3B82F6] font-bold"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Konfigurasi
          {activeSubTab === "konfigurasi" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#3B82F6] rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveSubTab("akun-admin")}
          className={`pb-3 text-sm font-semibold transition-all relative ${
            activeSubTab === "akun-admin"
              ? "text-[#3B82F6] font-bold"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Akun Admin
          {activeSubTab === "akun-admin" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#3B82F6] rounded-full" />
          )}
        </button>
      </div>

      {/* TAB 1: KATEGORI */}
      {activeSubTab === "kategori" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          {/* Header & Add Action */}
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              Daftar Kategori Transaksi
            </h3>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Kategori</span>
            </button>
          </div>

          {/* Categories Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  <th className="py-4 px-6 w-16">NO</th>
                  <th className="py-4 px-6">NAMA KATEGORI</th>
                  <th className="py-4 px-6">TIPE</th>
                  <th className="py-4 px-6">IKON</th>
                  <th className="py-4 px-6 text-right">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {categories.length > 0 ? (
                  categories.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <tr
                        key={cat.id}
                        className="hover:bg-slate-50/60 transition-colors"
                      >
                        {/* No */}
                        <td className="py-4 px-6 text-slate-400 font-medium text-xs">
                          {cat.no}
                        </td>

                        {/* Nama Kategori */}
                        <td className="py-4 px-6 font-bold text-slate-900 text-sm">
                          {cat.name}
                        </td>

                        {/* Tipe (Pemasukan / Pengeluaran Pill) */}
                        <td className="py-4 px-6">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wide ${
                              cat.type === "Pemasukan"
                                ? "bg-emerald-100 text-emerald-600"
                                : "bg-rose-100 text-rose-600"
                            }`}
                          >
                            {cat.type}
                          </span>
                        </td>

                        {/* Ikon Badge */}
                        <td className="py-4 px-6">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center ${cat.iconBg}`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                        </td>

                        {/* Aksi (Edit & Delete) */}
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-3">
                            <button
                              onClick={() => setEditingCategory(cat)}
                              className="p-1.5 text-slate-600 hover:text-blue-600 rounded-lg hover:bg-slate-100 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-12 text-center text-slate-400 text-xs font-medium"
                    >
                      Tidak ada kategori transaksi yang tersedia.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: KONFIGURASI UMUM */}
      {activeSubTab === "konfigurasi" && (
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-900">
            Konfigurasi Umum
          </h3>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert("Konfigurasi umum berhasil disimpan!");
            }}
            className="space-y-6"
          >
            {/* Row 1: Nama Aplikasi & Email Sistem */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Nama Aplikasi
                </label>
                <input
                  type="text"
                  value={config.appName}
                  onChange={(e) =>
                    setConfig({ ...config, appName: e.target.value })
                  }
                  className="w-full bg-white border border-slate-200 text-slate-800 text-xs py-2.5 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Email Sistem
                </label>
                <input
                  type="email"
                  value={config.systemEmail}
                  onChange={(e) =>
                    setConfig({ ...config, systemEmail: e.target.value })
                  }
                  className="w-full bg-white border border-slate-200 text-slate-800 text-xs py-2.5 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                />
              </div>
            </div>

            {/* Row 2: Deskripsi Aplikasi */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Deskripsi Aplikasi
              </label>
              <textarea
                rows="3"
                value={config.appDescription}
                onChange={(e) =>
                  setConfig({ ...config, appDescription: e.target.value })
                }
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs p-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium leading-relaxed resize-none"
              />
            </div>

            {/* Row 3: Mode Pemeliharaan */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Mode Pemeliharaan (Maintenance)
              </label>
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setConfig({
                      ...config,
                      maintenanceMode: !config.maintenanceMode,
                    })
                  }
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    config.maintenanceMode ? "bg-[#3B82F6]" : "bg-slate-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      config.maintenanceMode
                        ? "translate-x-5"
                        : "translate-x-0"
                    }`}
                  />
                </button>
                <span className="text-xs text-slate-500 font-medium">
                  Nonaktifkan akses publik sementara
                </span>
              </div>
            </div>

            {/* Bottom Action Button (Right Aligned) */}
            <div className="pt-6 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold text-xs py-2.5 px-6 rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer"
              >
                Simpan Konfigurasi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: AKUN ADMIN */}
      {activeSubTab === "akun-admin" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              Daftar Administrator Sistem
            </h3>
            <button
              onClick={() => setIsAddAdminModalOpen(true)}
              className="flex items-center gap-2 bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-md shadow-blue-500/20 cursor-pointer transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tambah Admin</span>
            </button>
          </div>

          <div className="p-6 space-y-4">
            {admins.map((admin) => (
              <div
                key={admin.id}
                className="flex items-center justify-between p-4 bg-blue-50/50 rounded-xl border border-blue-100 transition-all hover:bg-blue-50"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {admin.username || admin.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {admin.role === "admin"
                        ? "System Administrator"
                        : "Administrator"}
                    </p>
                  </div>
                </div>
                {/* Asumsikan id=3 adalah admin utama (atau logika lain untuk memproteksi admin utama) */}
                {admin.email !== "admin@gmail.com" && (
                  <button
                    onClick={async () => {
                      if (window.confirm("Hapus akun admin ini?")) {
                        try {
                          await api.delete(`/admin/users/${admin.id}`);
                          setAdmins(admins.filter((a) => a.id !== admin.id));
                          showToast("Admin berhasil dihapus!");
                        } catch (err) {
                          alert(
                            "Gagal menghapus admin: " +
                              (err.response?.data?.message || err.message),
                          );
                        }
                      }
                    }}
                    className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs font-medium animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ADD CATEGORY MODAL */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 pb-4 flex items-center justify-between border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">
                Tambah Kategori Baru
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCategorySubmit} className="p-6 space-y-5">
              {/* Nama Kategori */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Nama Kategori
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Dana Darurat"
                  value={newCategory.name}
                  onChange={(e) =>
                    setNewCategory({ ...newCategory, name: e.target.value })
                  }
                  className="w-full bg-white border border-slate-200 text-slate-800 text-sm py-3 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                />
              </div>

              {/* Tipe Kategori */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Tipe Kategori
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {/* Pemasukan Option */}
                  <button
                    type="button"
                    onClick={() =>
                      setNewCategory({ ...newCategory, type: "Pemasukan" })
                    }
                    className={`py-3 px-4 rounded-xl flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                      newCategory.type === "Pemasukan"
                        ? "border-2 border-[#3B82F6] bg-[#EFF6FF] text-[#2563EB] font-semibold"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-normal"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center transition-all ${
                        newCategory.type === "Pemasukan"
                          ? "border-2 border-[#3B82F6]"
                          : "border border-slate-300"
                      }`}
                    >
                      {newCategory.type === "Pemasukan" && (
                        <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
                      )}
                    </span>
                    <span className="text-sm">Pemasukan</span>
                  </button>

                  {/* Pengeluaran Option */}
                  <button
                    type="button"
                    onClick={() =>
                      setNewCategory({ ...newCategory, type: "Pengeluaran" })
                    }
                    className={`py-3 px-4 rounded-xl flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                      newCategory.type === "Pengeluaran"
                        ? "border-2 border-[#3B82F6] bg-[#EFF6FF] text-[#2563EB] font-semibold"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-normal"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center transition-all ${
                        newCategory.type === "Pengeluaran"
                          ? "border-2 border-[#3B82F6]"
                          : "border border-slate-300"
                      }`}
                    >
                      {newCategory.type === "Pengeluaran" && (
                        <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
                      )}
                    </span>
                    <span className="text-sm">Pengeluaran</span>
                  </button>
                </div>
              </div>

              {/* Pilih Ikon */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label className="text-sm font-semibold text-slate-700">
                    Pilih Ikon
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowAllIcons(!showAllIcons)}
                    className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    {showAllIcons ? "Lebih Sedikit" : "Lihat Semua"}
                  </button>
                </div>

                <div className="grid grid-cols-6 gap-2.5">
                  {categoryIcons.map((item) => {
                    const IconComponent = item.icon;
                    const isSelected = newCategory.iconId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setNewCategory({ ...newCategory, iconId: item.id })
                        }
                        className={`rounded-2xl h-12 sm:h-14 flex items-center justify-center transition-all cursor-pointer ${
                          isSelected
                            ? "border-2 border-[#3B82F6] bg-[#EFF6FF] text-[#2563EB] shadow-sm scale-105"
                            : item.specialBg
                              ? `${item.specialBg} hover:opacity-90`
                              : "bg-[#F8FAFC] hover:bg-slate-100 text-slate-600"
                        }`}
                        title={item.label}
                      >
                        <IconComponent className="w-5 h-5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Modal Action Buttons */}
              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-6 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#3B82F6] hover:bg-blue-600 text-white text-sm font-semibold rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer active:scale-95"
                >
                  Simpan Kategori
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT CATEGORY MODAL */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                Edit Kategori Transaksi
              </h3>
              <button
                onClick={() => setEditingCategory(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditCategorySubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Kategori
                </label>
                <input
                  type="text"
                  required
                  value={editingCategory.name}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      name: e.target.value,
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tipe Transaksi
                </label>
                <select
                  value={editingCategory.type}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      type: e.target.value,
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="Pemasukan">Pemasukan</option>
                  <option value="Pengeluaran">Pengeluaran</option>
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-blue-600 rounded-xl shadow-md shadow-blue-500/20"
                >
                  Update Kategori
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD ADMIN MODAL */}
      {isAddAdminModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsAddAdminModalOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 pb-4 flex items-center justify-between border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">
                Tambah Akun Admin
              </h3>
              <button
                onClick={() => setIsAddAdminModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddAdminSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  placeholder="Masukkan nama admin..."
                  value={newAdmin.name}
                  onChange={(e) =>
                    setNewAdmin({ ...newAdmin, name: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-sm py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="admin@rekamdana.id"
                  value={newAdmin.email}
                  onChange={(e) =>
                    setNewAdmin({ ...newAdmin, email: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-sm py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Buat password untuk admin..."
                  value={newAdmin.password}
                  onChange={(e) =>
                    setNewAdmin({ ...newAdmin, password: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-sm py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 mt-4">
                <button
                  type="button"
                  onClick={() => setIsAddAdminModalOpen(false)}
                  className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#3B82F6] hover:bg-blue-600 text-white text-sm font-semibold rounded-xl shadow-md shadow-blue-500/20 transition-all"
                >
                  Buat Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSystemSettings;
