import React, { useState, useEffect } from "react";
import {
  Users,
  UserCheck,
  UserPlus,
  Search,
  Plus,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  PlusCircle,
  Eye,
  Trash2,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import AdminGroupDetailModal from "./AdminGroupDetailModal";
import api from "../../api/api";

const AdminGroupManagement = () => {
  const [groups, setGroups] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Group Detail Modal State
  const [selectedGroupForDetail, setSelectedGroupForDetail] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Add Group Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newGroup, setNewGroup] = useState({
    name: "",
    targetAmount: "",
    category: "Tabungan",
    ownerId: "",
    dueDate: "",
    frequency: "Mingguan",
    description: "",
    status: "Aktif",
  });

  // Delete Group Modal State
  const [groupToDelete, setGroupToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("Semua Status");
  const [selectedCategory, setSelectedCategory] = useState("Semua Kategori");
  const [currentPage, setCurrentPage] = useState(1);

  // Toast feedback helper
  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Handle Format Currency Rp
  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(number);
  };

  // Fetch groups from backend
  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/savings/groups");
      const mapped = (res.data.groups || []).map((g) => {
        const target = Number(g.target_amount) || 0;
        const current = Number(g.current_amount) || 0;
        const progress =
          target > 0 ? Math.min(Math.round((current / target) * 100), 100) : 0;
        const membersCount = Number(g.members_count) || 0;

        return {
          id: g.id,
          name: g.name,
          code: `#SAV-${g.id}`,
          membersCount: membersCount,
          currentAmount: current,
          targetAmount: target,
          progress: progress,
          status:
            g.status === "active"
              ? "Aktif"
              : g.status === "completed"
                ? "Selesai"
                : "Batal",
          createdDate: new Date(g.created_at).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          category: g.kategori || "Tabungan",
          creatorName: g.creator_username || "Admin",
          creatorEmail: g.creator_email || "-",
          description: g.description || "-",
          frequency: g.frekuensi || "Mingguan",
          dueDate: g.tanggal_tercapai || "-",
          icon: PlusCircle,
          iconBg: "bg-blue-100 text-blue-600",
        };
      });
      setGroups(mapped);
    } catch (err) {
      console.error("Gagal mengambil data grup tabungan:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch users for owner dropdown
  const fetchUsers = async () => {
    try {
      const res = await api.get("/admin/users");
      setUsersList(res.data.users || []);
    } catch (err) {
      console.error("Gagal mengambil daftar pengguna:", err);
    }
  };

  useEffect(() => {
    fetchGroups();
    fetchUsers();
  }, []);

  // Stats summary for Groups (Calculated from groups state)
  const groupStats = [
    {
      id: 1,
      title: "Total Tabungan",
      value: groups.length.toString(),
      icon: Users,
      bgIcon: "bg-blue-100 text-blue-600",
      trendText: "Total tabungan terdaftar",
      trendIsUp: true,
    },
    {
      id: 2,
      title: "Tabungan Aktif",
      value: groups.filter((g) => g.status === "Aktif").length.toString(),
      icon: UserCheck,
      bgIcon: "bg-emerald-100 text-emerald-600",
      trendText: "Sedang berjalan",
      trendIsUp: true,
    },
    {
      id: 3,
      title: "Tabungan Selesai",
      value: groups.filter((g) => g.status === "Selesai").length.toString(),
      icon: UserPlus,
      bgIcon: "bg-slate-100 text-slate-600",
      trendText: "Target tercapai",
      trendIsUp: true,
    },
  ];

  // Add Group Submission
  const handleAddGroupSubmit = async (e) => {
    e.preventDefault();
    if (!newGroup.name.trim() || !newGroup.targetAmount) {
      alert("Nama tabungan dan target tabungan wajib diisi!");
      return;
    }

    const targetNum = Number(newGroup.targetAmount);
    if (isNaN(targetNum) || targetNum <= 0) {
      alert("Target tabungan harus berupa nominal lebih dari 0!");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: newGroup.name.trim(),
        target_amount: targetNum,
        kategori: newGroup.category,
        frekuensi: newGroup.frequency,
        tanggal_tercapai: newGroup.dueDate || null,
        description: newGroup.description.trim() || null,
        status: newGroup.status === "Selesai" ? "completed" : "active",
      };

      if (newGroup.ownerId) {
        payload.created_by = Number(newGroup.ownerId);
      }

      await api.post("/admin/savings/groups", payload);

      setNewGroup({
        name: "",
        targetAmount: "",
        category: "Tabungan",
        ownerId: "",
        dueDate: "",
        frequency: "Mingguan",
        description: "",
        status: "Aktif",
      });
      setIsAddModalOpen(false);
      await fetchGroups();
      showToast("Tabungan baru berhasil ditambahkan!");
    } catch (err) {
      alert(
        "Gagal menambah tabungan: " +
          (err.response?.data?.message || err.message),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Delete Modal
  const handleOpenDeleteModal = (group) => {
    setGroupToDelete(group);
    setIsDeleteModalOpen(true);
  };

  // Confirm Delete Group
  const handleConfirmDelete = async () => {
    if (!groupToDelete) return;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/savings/groups/${groupToDelete.id}`);
      setGroups((prev) => prev.filter((g) => g.id !== groupToDelete.id));
      setIsDeleteModalOpen(false);
      if (selectedGroupForDetail?.id === groupToDelete.id) {
        setIsDetailModalOpen(false);
        setSelectedGroupForDetail(null);
      }
      setGroupToDelete(null);
      showToast("Tabungan berhasil dihapus secara permanen!");
    } catch (err) {
      alert(
        "Gagal menghapus tabungan: " +
          (err.response?.data?.message || err.message),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter groups
  const filteredGroups = groups.filter((group) => {
    const matchesSearch = group.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus =
      selectedStatus === "Semua Status" || group.status === selectedStatus;
    const matchesCategory =
      selectedCategory === "Semua Kategori" ||
      group.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Dynamic Pagination calculations
  const ITEMS_PER_PAGE = 5;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredGroups.length / ITEMS_PER_PAGE),
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginatedGroups = filteredGroups.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedStatus, selectedCategory]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs font-medium animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* STATS CARDS ROW (3 CARDS) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {groupStats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 tracking-wide">
                    {item.title}
                  </p>
                  <h3 className="text-2xl font-extrabold text-slate-900 mt-2">
                    {item.value}
                  </h3>
                </div>
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${item.bgIcon}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div
                className={`mt-4 flex items-center gap-1.5 text-xs font-semibold ${
                  item.trendIsUp ? "text-emerald-600" : "text-rose-500"
                }`}
              >
                <span>{item.trendIsUp ? "↑" : "↓"}</span>
                <span>{item.trendText}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* FILTER & ACTION BAR CARD */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search & Select Filters (Left) */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto flex-1">
          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="Cari nama tabungan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2.5 pl-9 pr-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Status Dropdown */}
          <div className="relative w-full sm:w-40">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium py-2.5 px-3.5 pr-8 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="Semua Status">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Selesai">Selesai</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Category Dropdown */}
          <div className="relative w-full sm:w-44">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium py-2.5 px-3.5 pr-8 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="Semua Kategori">Semua Kategori</option>
              <option value="Tabungan">Tabungan</option>
              <option value="Arisan">Arisan</option>
              <option value="Wisata">Wisata</option>
              <option value="Liburan">Liburan</option>
              <option value="Qurban">Qurban</option>
              <option value="Pendidikan">Pendidikan</option>
              <option value="Dana Darurat">Dana Darurat</option>
              <option value="Lainnya">Lainnya</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Sort Button */}
          <button
            onClick={() => setGroups((prev) => [...prev].reverse())}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-medium py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <span>Urutkan</span>
          </button>
        </div>

        {/* Primary Action Button (Right) */}
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="w-full md:w-auto flex items-center justify-center gap-2 bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold text-xs py-2.5 px-5 rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Tabungan</span>
        </button>
      </div>

      {/* GROUP DATA TABLE CARD */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <th className="py-4 px-6">NAMA TABUNGAN</th>
                <th className="py-4 px-6">ANGGOTA</th>
                <th className="py-4 px-6">TARGET TABUNGAN</th>
                <th className="py-4 px-6">STATUS</th>
                <th className="py-4 px-6">TANGGAL DIBUAT</th>
                <th className="py-4 px-6 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400 text-xs">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      <span>Memuat data tabungan...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedGroups.length > 0 ? (
                paginatedGroups.map((group) => {
                  const Icon = group.icon;
                  return (
                    <tr
                      key={group.id}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      {/* Nama Kelompok */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center ${group.iconBg}`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 text-sm block">
                              {group.name}
                            </span>
                            <span className="text-[11px] text-slate-400 font-normal">
                              Kategori: {group.category}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Anggota */}
                      <td className="py-4 px-6 text-slate-600 text-xs font-medium">
                        {group.membersCount} Anggota
                      </td>

                      {/* Target Tabungan */}
                      <td className="py-4 px-6 font-bold text-slate-900 text-xs">
                        {formatRupiah(group.targetAmount)}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wide ${
                            group.status === "Aktif"
                              ? "bg-emerald-100 text-emerald-600"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {group.status}
                        </span>
                      </td>

                      {/* Tanggal Dibuat */}
                      <td className="py-4 px-6 text-slate-500 text-xs font-normal">
                        {group.createdDate}
                      </td>

                      {/* Aksi Controls (Detail & Delete buttons) */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setSelectedGroupForDetail(group);
                              setIsDetailModalOpen(true);
                            }}
                            className="p-2 text-slate-400 hover:text-[#2563EB] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Lihat Detail Tabungan"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleOpenDeleteModal(group)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Tabungan"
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
                    colSpan="6"
                    className="py-12 text-center text-slate-400 text-xs font-medium"
                  >
                    Tidak ada data tabungan yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER & PAGINATION */}
        <div className="p-4 px-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 font-medium">
            Menampilkan {filteredGroups.length === 0 ? 0 : startIndex + 1} sampai{" "}
            {Math.min(startIndex + ITEMS_PER_PAGE, filteredGroups.length)} dari{" "}
            {filteredGroups.length} hasil
          </p>

          <div className="flex items-center gap-1.5">
            <button
              disabled={safeCurrentPage <= 1}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              className="p-1.5 border border-slate-200 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    safeCurrentPage === pageNum
                      ? "bg-[#3B82F6] text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {pageNum}
                </button>
              ),
            )}

            <button
              disabled={safeCurrentPage >= totalPages}
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              className="p-1.5 border border-slate-200 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ADD GROUP MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-200 my-8">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">
                  Tambah Tabungan Baru
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Buat tabungan baru dan tetapkan pemilik atau kelola bersama
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddGroupSubmit} className="p-6 space-y-4">
              {/* Nama Tabungan */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Tabungan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Tabungan Liburan Akhir Tahun"
                  value={newGroup.name}
                  onChange={(e) =>
                    setNewGroup({ ...newGroup, name: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              {/* Target Tabungan & Kategori */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Target Tabungan (Rp) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1000"
                    placeholder="Contoh: 10000000"
                    value={newGroup.targetAmount}
                    onChange={(e) =>
                      setNewGroup({ ...newGroup, targetAmount: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Kategori
                  </label>
                  <select
                    value={newGroup.category}
                    onChange={(e) =>
                      setNewGroup({ ...newGroup, category: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                  >
                    <option value="Tabungan">Tabungan</option>
                    <option value="Arisan">Arisan</option>
                    <option value="Wisata">Wisata</option>
                    <option value="Liburan">Liburan</option>
                    <option value="Qurban">Qurban</option>
                    <option value="Pendidikan">Pendidikan</option>
                    <option value="Dana Darurat">Dana Darurat</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>

              {/* Pemilik Tabungan */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Pemilik / Pembuat Tabungan
                </label>
                <select
                  value={newGroup.ownerId}
                  onChange={(e) =>
                    setNewGroup({ ...newGroup, ownerId: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                >
                  <option value="">Admin (Saya Sendiri)</option>
                  {usersList.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.username || u.name} ({u.email})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Pilih akun pengguna yang akan menjadi pemilik utama tabungan ini.
                </p>
              </div>

              {/* Tanggal Target & Frekuensi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Target Tanggal Selesai
                  </label>
                  <input
                    type="date"
                    value={newGroup.dueDate}
                    onChange={(e) =>
                      setNewGroup({ ...newGroup, dueDate: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Frekuensi Menabung
                  </label>
                  <select
                    value={newGroup.frequency}
                    onChange={(e) =>
                      setNewGroup({ ...newGroup, frequency: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                  >
                    <option value="Harian">Harian</option>
                    <option value="Mingguan">Mingguan</option>
                    <option value="Bulanan">Bulanan</option>
                  </select>
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Status Tabungan
                </label>
                <select
                  value={newGroup.status}
                  onChange={(e) =>
                    setNewGroup({ ...newGroup, status: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>

              {/* Deskripsi */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Deskripsi / Keterangan (Opsional)
                </label>
                <textarea
                  rows="2"
                  placeholder="Catatan mengenai tujuan tabungan ini..."
                  value={newGroup.description}
                  onChange={(e) =>
                    setNewGroup({ ...newGroup, description: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none transition-all"
                />
              </div>

              {/* Form Action Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-blue-600 rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2 active:scale-95"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>Simpan Tabungan</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE GROUP CONFIRMATION MODAL */}
      {isDeleteModalOpen && groupToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Hapus Kelompok Tabungan?
              </h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Apakah Anda yakin ingin menghapus kelompok tabungan{" "}
                <span className="font-bold text-slate-800">
                  "{groupToDelete.name}"
                </span>
                ? Seluruh transaksi dan data anggota dalam tabungan ini akan
                dihapus secara permanen dari sistem.
              </p>
            </div>

            <div className="p-4 px-6 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setGroupToDelete(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-md shadow-rose-600/20 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2 active:scale-95"
              >
                {isDeleting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Tabungan</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GROUP DETAIL POPUP MODAL */}
      <AdminGroupDetailModal
        group={selectedGroupForDetail}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        onDeleteGroup={handleOpenDeleteModal}
      />
    </div>
  );
};

export default AdminGroupManagement;
