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
} from "lucide-react";
import AdminGroupDetailModal from "./AdminGroupDetailModal";
import api from "../../api/api";

const AdminGroupManagement = () => {
  // Initial group data matching the screenshot
  const [groups, setGroups] = useState([]);

  // Stats summary for Groups (Calculated from groups state)
  const groupStats = [
    {
      id: 1,
      title: "Total Kelompok",
      value: groups.length.toString(),
      icon: Users,
      bgIcon: "bg-blue-100 text-blue-600",
      trendText: "Total dibuat",
      trendIsUp: true,
    },
    {
      id: 2,
      title: "Kelompok Aktif",
      value: groups.filter((g) => g.status === "Aktif").length.toString(),
      icon: UserCheck,
      bgIcon: "bg-emerald-100 text-emerald-600",
      trendText: "Sedang berjalan",
      trendIsUp: true,
    },
    {
      id: 3,
      title: "Kelompok Selesai",
      value: groups.filter((g) => g.status === "Selesai").length.toString(),
      icon: UserPlus,
      bgIcon: "bg-slate-100 text-slate-600",
      trendText: "Sudah tercapai",
      trendIsUp: true,
    },
  ];

  const fetchGroups = async () => {
    try {
      const res = await api.get("/admin/savings/groups");
      const mapped = res.data.groups.map((g) => {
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
          rawCreatedAt: g.created_at,
          category: g.kategori || "Umum",
          icon: PlusCircle,
          iconBg: "bg-blue-100 text-blue-600",
          members: [],
          history: [],
        };
      });
      setGroups(mapped);
    } catch (err) {
      console.error("Gagal mengambil grup tabungan", err);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("Semua Status");
  const [selectedCategory, setSelectedCategory] = useState("Semua Kategori");
  const [sortBy, setSortBy] = useState("latest");
  const [currentPage, setCurrentPage] = useState(1);

  // Group Detail Modal State
  const [selectedGroupForDetail, setSelectedGroupForDetail] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Modal State for Add Group
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newGroup, setNewGroup] = useState({
    name: "",
    membersCount: "",
    targetAmount: "",
    category: "Tabungan",
    status: "Aktif",
  });

  // Handle Format Currency Rp
  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(number);
  };

  // Add Group Submission
  const handleAddGroupSubmit = async (e) => {
    e.preventDefault();
    if (!newGroup.name || !newGroup.targetAmount) return;

    try {
      await api.post("/admin/savings/groups", {
        name: newGroup.name,
        target_amount: newGroup.targetAmount,
        kategori: newGroup.category,
        description: "Dibuat oleh admin",
      });

      setNewGroup({
        name: "",
        membersCount: "",
        targetAmount: "",
        category: "Tabungan",
        status: "Aktif",
      });
      setIsAddModalOpen(false);
      fetchGroups(); // Refresh data from backend
    } catch (err) {
      alert(
        "Gagal menambah grup: " + (err.response?.data?.message || err.message),
      );
    }
  };

  // Delete Group
  const handleDeleteGroup = async (id) => {
    if (
      !window.confirm(
        "Apakah Anda yakin ingin menghapus kelompok tabungan ini secara permanen?",
      )
    ) {
      return;
    }
    try {
      await api.delete(`/admin/savings/groups/${id}`);
      setGroups((prev) => prev.filter((g) => g.id !== id));
      if (selectedGroupForDetail?.id === id) {
        setIsDetailModalOpen(false);
        setSelectedGroupForDetail(null);
      }
      alert("Kelompok tabungan berhasil dihapus!");
    } catch (err) {
      alert(
        "Gagal menghapus kelompok tabungan: " +
          (err.response?.data?.message || err.message),
      );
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
      group.category === selectedCategory;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Sorting groups
  const sortedGroups = [...filteredGroups].sort((a, b) => {
    if (sortBy === "latest") {
      const timeA = a.rawCreatedAt ? new Date(a.rawCreatedAt).getTime() : a.id || 0;
      const timeB = b.rawCreatedAt ? new Date(b.rawCreatedAt).getTime() : b.id || 0;
      return timeB - timeA;
    }
    if (sortBy === "oldest") {
      const timeA = a.rawCreatedAt ? new Date(a.rawCreatedAt).getTime() : a.id || 0;
      const timeB = b.rawCreatedAt ? new Date(b.rawCreatedAt).getTime() : b.id || 0;
      return timeA - timeB;
    }
    if (sortBy === "name-asc") {
      return (a.name || "").localeCompare(b.name || "", "id", { sensitivity: "base" });
    }
    if (sortBy === "name-desc") {
      return (b.name || "").localeCompare(a.name || "", "id", { sensitivity: "base" });
    }
    return 0;
  });

  // Dynamic Pagination calculations
  const ITEMS_PER_PAGE = 5;
  const totalPages = Math.max(1, Math.ceil(sortedGroups.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginatedGroups = sortedGroups.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedStatus, selectedCategory, sortBy]);

  return (
    <div className="space-y-6">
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
              placeholder="Cari nama kelompok..."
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
              <option value="Arisan">Arisan</option>
              <option value="Tabungan">Tabungan</option>
              <option value="Wisata">Wisata</option>
              <option value="Qurban">Qurban</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Sort Dropdown */}
          <div className="relative w-full sm:w-48">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium py-2.5 pl-9 pr-8 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 hover:bg-slate-100 transition-colors"
            >
              <option value="latest">Urutkan: Terbaru</option>
              <option value="oldest">Urutkan: Terlama</option>
              <option value="name-asc">Urutkan: Nama (A - Z)</option>
              <option value="name-desc">Urutkan: Nama (Z - A)</option>
            </select>
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Primary Action Button (Right) */}
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="w-full md:w-auto flex items-center justify-center gap-2 bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold text-xs py-2.5 px-5 rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kelompok</span>
        </button>
      </div>

      {/* GROUP DATA TABLE CARD */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <th className="py-4 px-6">NAMA KELOMPOK</th>
                <th className="py-4 px-6">ANGGOTA</th>
                <th className="py-4 px-6">TARGET TABUNGAN</th>
                <th className="py-4 px-6">STATUS</th>
                <th className="py-4 px-6">TANGGAL DIBUAT</th>
                <th className="py-4 px-6 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {paginatedGroups.length > 0 ? (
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
                          <span className="font-bold text-slate-900 text-sm">
                            {group.name}
                          </span>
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

                      {/* Aksi Controls (Eye icon to open Group Detail Popup & Trash icon to delete) */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setSelectedGroupForDetail(group);
                              setIsDetailModalOpen(true);
                            }}
                            className="p-2 text-slate-400 hover:text-[#2563EB] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Lihat Detail Grup Tabungan"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteGroup(group.id)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Grup Tabungan"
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
                    Tidak ada data kelompok tabungan yang ditemukan.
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
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                Tambah Kelompok Tabungan Baru
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddGroupSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Kelompok
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Arisan Wisata 2024"
                  value={newGroup.name}
                  onChange={(e) =>
                    setNewGroup({ ...newGroup, name: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Jumlah Anggota
                </label>
                <input
                  type="number"
                  required
                  placeholder="Masukkan jumlah anggota"
                  value={newGroup.membersCount}
                  onChange={(e) =>
                    setNewGroup({ ...newGroup, membersCount: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Target Tabungan (Rp)
                </label>
                <input
                  type="number"
                  required
                  placeholder="Contoh: 50000000"
                  value={newGroup.targetAmount}
                  onChange={(e) =>
                    setNewGroup({ ...newGroup, targetAmount: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Kategori
                  </label>
                  <select
                    value={newGroup.category}
                    onChange={(e) =>
                      setNewGroup({ ...newGroup, category: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="Arisan">Arisan</option>
                    <option value="Tabungan">Tabungan</option>
                    <option value="Wisata">Wisata</option>
                    <option value="Qurban">Qurban</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Status
                  </label>
                  <select
                    value={newGroup.status}
                    onChange={(e) =>
                      setNewGroup({ ...newGroup, status: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-blue-600 rounded-xl shadow-md shadow-blue-500/20"
                >
                  Simpan Kelompok
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GROUP DETAIL POPUP MODAL */}
      <AdminGroupDetailModal
        group={selectedGroupForDetail}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        onDeleteGroup={handleDeleteGroup}
      />
    </div>
  );
};

export default AdminGroupManagement;
