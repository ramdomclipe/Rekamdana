import React, { useState, useEffect } from "react";
import {
  Search,
  UserPlus,
  ArrowUpDown,
  Eye,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
} from "lucide-react";
import AdminUserDetail from "./AdminUserDetail";

const AdminUserManagement = ({
  users: propUsers,
  setUsers: propSetUsers,
  onSelectUser,
  onToggleStatus,
}) => {
  // Use props if provided by parent, otherwise use local state
  const [internalUsers, setInternalUsers] = useState([]);
  const users = propUsers || internalUsers;
  const setUsers = propSetUsers || setInternalUsers;

  // Internal selected user fallback if parent doesn't handle navigation
  const [internalSelectedUser, setInternalSelectedUser] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("Semua Status");
  const [sortBy, setSortBy] = useState("latest");
  const [currentPage, setCurrentPage] = useState(1);

  // Reset page when filters or sorting change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedStatus, sortBy]);

  // Modal State for Add User
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    status: "Aktif",
    phone: "",
    address: "",
  });

  // Toggle User Active Status
  const handleToggleStatus = (id) => {
    if (onToggleStatus) {
      onToggleStatus(id);
    } else {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === id
            ? { ...u, status: u.status === "Aktif" ? "Tidak Aktif" : "Aktif" }
            : u,
        ),
      );
    }
  };

  // Add User Submission
  const handleAddUserSubmit = (e) => {
    e.preventDefault();
    if (!newUser.name || !newUser.email) return;

    const createdUser = {
      id: Date.now(),
      name: newUser.name,
      email: newUser.email,
      status: newUser.status,
      joinDate: "Hari ini",
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      phone: newUser.phone || "+62 812-0000-0000",
      address: newUser.address || "Jl. Contoh Alamat No. 1, Jakarta",
      birthDate: "01 Jan 1995",
      totalSavings: "Rp 0",
      groupsCount: 0,
      groups: [],
      activities: [
        {
          id: 1,
          type: "user",
          title: "Akun Dibuat",
          desc: `Akun pengguna ${newUser.name} berhasil didaftarkan di sistem.`,
          time: "Baru saja",
        },
      ],
      growthData: [
        { month: "Jan", amount: 0 },
        { month: "Feb", amount: 0 },
        { month: "Mar", amount: 0 },
        { month: "Apr", amount: 0 },
        { month: "Mei", amount: 0 },
        { month: "Jun", amount: 0 },
      ],
    };

    setUsers([createdUser, ...users]);
    setNewUser({
      name: "",
      email: "",
      status: "Aktif",
      phone: "",
      address: "",
    });
    setIsAddModalOpen(false);
  };

  // Delete User
  const handleDeleteUser = (id) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    if (internalSelectedUser?.id === id) {
      setInternalSelectedUser(null);
    }
  };

  // Update user from detail page
  const handleUpdateUser = (updatedUser) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
    );
    if (internalSelectedUser?.id === updatedUser.id) {
      setInternalSelectedUser(updatedUser);
    }
  };

  // Click on Eye Button to view user detail
  const handleViewDetail = (user) => {
    if (onSelectUser) {
      onSelectUser(user);
    } else {
      setInternalSelectedUser(user);
    }
  };

  // If internal fallback is active, render AdminUserDetail
  if (internalSelectedUser && !onSelectUser) {
    return (
      <AdminUserDetail
        user={internalSelectedUser}
        onBack={() => setInternalSelectedUser(null)}
        onUpdateUser={handleUpdateUser}
        onDeleteUser={handleDeleteUser}
        onToggleStatus={handleToggleStatus}
      />
    );
  }

  // Filtering users
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      selectedStatus === "Semua Status" || user.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  // Sorting users
  const sortedUsers = [...filteredUsers].sort((a, b) => {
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

  const ITEMS_PER_PAGE = 10;
  const totalPages = Math.max(
    1,
    Math.ceil(sortedUsers.length / ITEMS_PER_PAGE),
  );
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginatedUsers = sortedUsers.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  return (
    <div className="space-y-6">
      {/* TOP FILTER & ACTION BAR CARD */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search & Select Filters (Left) */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto flex-1">
          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="Cari nama atau email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2.5 pl-9 pr-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Status Dropdown */}
          <div className="relative w-full sm:w-44">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium py-2.5 px-3.5 pr-8 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="Semua Status">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Tidak Aktif">Tidak Aktif</option>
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
          <UserPlus className="w-4 h-4" />
          <span>Tambah Pengguna</span>
        </button>
      </div>

      {/* USER DATA TABLE CARD */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <th className="py-4 px-6">NAMA PENGGUNA</th>
                <th className="py-4 px-6">EMAIL</th>
                <th className="py-4 px-6">STATUS AKUN</th>
                <th className="py-4 px-6">TANGGAL BERGABUNG</th>
                <th className="py-4 px-6 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    {/* Nama Pengguna */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-9 h-9 rounded-full object-cover ring-2 ring-slate-100"
                        />
                        <span className="font-bold text-slate-900 text-sm">
                          {user.name}
                        </span>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="py-4 px-6 text-slate-600 text-xs font-normal">
                      {user.email}
                    </td>

                    {/* Status Akun Pill */}
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wide ${
                          user.status === "Aktif"
                            ? "bg-emerald-100 text-emerald-600"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>

                    {/* Tanggal Bergabung */}
                    <td className="py-4 px-6 text-slate-500 text-xs font-normal">
                      {user.joinDate}
                    </td>

                    {/* Aksi Controls (Toggle Switch + Eye Button) */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-3">
                        {/* Toggle Switch */}
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(user.id)}
                          title={
                            user.status === "Aktif"
                              ? "Nonaktifkan akun"
                              : "Aktifkan akun"
                          }
                          className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            user.status === "Aktif"
                              ? "bg-[#3B82F6]"
                              : "bg-slate-300"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              user.status === "Aktif"
                                ? "translate-x-4"
                                : "translate-x-0"
                            }`}
                          />
                        </button>

                        {/* Eye Button for Detail Pengguna */}
                        <button
                          onClick={() => handleViewDetail(user)}
                          className="p-1.5 text-slate-400 hover:text-[#3B82F6] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Lihat Detail Pengguna"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="py-12 text-center text-slate-400 text-xs font-medium"
                  >
                    Tidak ada data pengguna yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER & PAGINATION */}
        <div className="p-4 px-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 font-medium">
            Menampilkan {filteredUsers.length === 0 ? 0 : startIndex + 1} sampai{" "}
            {Math.min(startIndex + ITEMS_PER_PAGE, filteredUsers.length)} dari{" "}
            {filteredUsers.length} hasil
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

      {/* ADD USER MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                Tambah Pengguna Baru
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddUserSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  placeholder="Masukkan nama pengguna"
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Alamat Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="contoh@domain.com"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Status Akun
                </label>
                <select
                  value={newUser.status}
                  onChange={(e) =>
                    setNewUser({ ...newUser, status: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Tidak Aktif">Tidak Aktif</option>
                </select>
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
                  Simpan Pengguna
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUserManagement;
