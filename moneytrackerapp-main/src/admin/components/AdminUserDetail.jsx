import React, { useState } from "react";
import {
  ArrowLeft,
  SquarePen,
  ChevronRight,
  UserX,
  UserCheck,
  KeyRound,
  Trash2,
  Car,
  Palmtree,
  GraduationCap,
  Heart,
  Plus,
  Minus,
  LogIn,
  Lock,
  UserPlus,
  X,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const AdminUserDetail = ({
  user,
  onBack,
  onUpdateUser,
  onDeleteUser,
  onToggleStatus,
  onResetPassword,
  onNavigateToGroups,
}) => {
  // Local state for modals & feedback notifications
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [newPasswordValue, setNewPasswordValue] = useState("");
  const [toastMessage, setToastMessage] = useState(null);
  const [showAllActivities, setShowAllActivities] = useState(false);

  // User's joined groups state
  const [userGroups, setUserGroups] = useState(user?.groups || []);
  React.useEffect(() => {
    setUserGroups(user?.groups || []);
  }, [user]);

  // Edit form state
  const [editFormData, setEditFormData] = useState({
    name: user?.name || "Budi Santoso",
    email: user?.email || "budi.santoso@email.com",
    phone: user?.phone || "+62 812-3456-7890",
    address:
      user?.address ||
      "Jl. Melati No. 45, Kebayoran Baru, Jakarta Selatan, 12150",
    birthDate: user?.birthDate || "12 Mei 1990",
    joinDate: user?.joinDate || "15 Jan 2023",
  });

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Helper to format currency
  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(number);
  };

  // Handle delete group from user detail
  const handleDeleteGroup = async (groupId, groupName) => {
    if (
      !window.confirm(
        `Apakah Anda yakin ingin menghapus kelompok tabungan "${groupName}" secara permanen?`,
      )
    ) {
      return;
    }
    try {
      const { default: api } = await import("../../api/api");
      await api.delete(`/admin/savings/groups/${groupId}`);
      setUserGroups((prev) => prev.filter((g) => g.id !== groupId));
      showToast(`Grup tabungan "${groupName}" berhasil dihapus!`);
    } catch (err) {
      alert(
        "Gagal menghapus tabungan: " +
          (err.response?.data?.message || err.message),
      );
    }
  };

  // Joined groups data
  const groupsData =
    userGroups && userGroups.length > 0
      ? userGroups.map((g) => ({
          id: g.id,
          name: g.name,
          role: g.role === "admin" ? "Admin Grup" : "Anggota",
          contribution: formatRupiah(Number(g.contribution || 0)),
          status: g.status ? g.status.toUpperCase() : "AKTIF",
          iconType: "car",
        }))
      : [];

  // Activities data (Transactions)
  const activitiesData =
    user?.activities && user.activities.length > 0
      ? user.activities.map((a) => {
          const isSavings = a.source_type === "savings" || a.group_name;
          const isDeposit = a.type === "deposit";
          const isWithdrawal = a.type === "withdrawal";
          const isIncome = a.type === "income";
          const isExpense = a.type === "expense";

          let typeIcon = "plus";
          if (isWithdrawal || isExpense) typeIcon = "minus";

          let title = "Aktivitas";
          let desc = "";

          if (isSavings) {
            title = isDeposit
              ? "Menambah Saldo Tabungan"
              : "Menarik Saldo Tabungan";
            desc = `${user.name} melakukan ${isDeposit ? "penyetoran" : "penarikan"} saldo sebesar ${formatRupiah(Number(a.amount || 0))} ${a.source_name || a.group_name ? `di grup ${a.source_name || a.group_name}` : ""}.`;
          } else {
            title = isIncome ? "Pemasukan Pribadi" : "Pengeluaran Pribadi";
            desc = `${user.name} mencatat ${isIncome ? "pemasukan" : "pengeluaran"} sebesar ${formatRupiah(Number(a.amount || 0))} untuk ${a.source_name || a.name || "transaksi"}.`;
          }

          return {
            id: `${a.source_type || "act"}-${a.id}`,
            type: typeIcon,
            title,
            desc,
            time: new Date(a.created_at).toLocaleString("id-ID", {
              dateStyle: "medium",
              timeStyle: "short",
            }),
          };
        })
      : [];

  // Calculate Savings growth chart data from user's activities (deposits) for the last 6 months
  const chartData = React.useMemo(() => {
    if (!user?.activities) return [];

    const deposits = user.activities.filter(
      (a) => a.type === "deposit" && a.status === "approved",
    );
    const data = [];
    const today = new Date();

    // Reverse loop for the last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthName = d.toLocaleString("id-ID", { month: "short" });

      // Calculate cumulative amount up to the END of this month
      const endOfMonth = new Date(
        today.getFullYear(),
        today.getMonth() - i + 1,
        0,
        23,
        59,
        59,
      );

      const accumulatedAmount = deposits
        .filter((a) => new Date(a.created_at) <= endOfMonth)
        .reduce((sum, a) => sum + Number(a.amount || 0), 0);

      data.push({ month: monthName, amount: accumulatedAmount });
    }
    return data;
  }, [user?.activities]);

  // Handle Edit Submit
  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (onUpdateUser) {
      onUpdateUser({
        ...user,
        ...editFormData,
      });
    }
    setIsEditModalOpen(false);
    showToast("Profil pengguna berhasil diperbarui!");
  };

  // Handle Reset Password
  const handleResetPassword = () => {
    if (!newPasswordValue.trim()) {
      alert("Silakan masukkan password baru!");
      return;
    }
    setIsResetConfirmOpen(false);
    if (onResetPassword) {
      onResetPassword(user.id, newPasswordValue);
    } else {
      showToast("Instruksi reset password berhasil dikirim ke email pengguna!");
    }
    setNewPasswordValue("");
  };

  // Handle Download Activity Log
  const handleDownloadLog = () => {
    const logText = activitiesData
      .map((item) => `[${item.time}] ${item.title} - ${item.desc}`)
      .join("\n");
    const blob = new Blob([logText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `aktivitas-${user.name.toLowerCase().replace(/\s+/g, "-")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Log aktivitas berhasil diunduh!");
  };

  // Handle Print Report
  const handlePrint = () => {
    window.print();
  };

  // Render group icon based on iconType
  const renderGroupIcon = (type) => {
    switch (type) {
      case "car":
        return (
          <div className="w-8 h-8 rounded-xl bg-blue-100/90 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Car className="w-4 h-4" />
          </div>
        );
      case "palmtree":
        return (
          <div className="w-8 h-8 rounded-xl bg-amber-100/90 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Palmtree className="w-4 h-4" />
          </div>
        );
      case "graduation":
        return (
          <div className="w-8 h-8 rounded-xl bg-emerald-100/90 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-4 h-4" />
          </div>
        );
      case "heart":
      default:
        return (
          <div className="w-8 h-8 rounded-xl bg-rose-100/90 text-rose-600 flex items-center justify-center flex-shrink-0">
            <Heart className="w-4 h-4" />
          </div>
        );
    }
  };

  // Render activity icon based on type
  const renderActivityIcon = (type) => {
    switch (type) {
      case "plus":
        return (
          <div className="w-8 h-8 rounded-full bg-blue-100 text-[#2563EB] flex items-center justify-center flex-shrink-0">
            <Plus className="w-4 h-4" />
          </div>
        );
      case "minus":
        return (
          <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0">
            <Minus className="w-4 h-4" />
          </div>
        );
      case "login":
        return (
          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <LogIn className="w-4 h-4" />
          </div>
        );
      case "lock":
        return (
          <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Lock className="w-4 h-4" />
          </div>
        );
      case "user":
      default:
        return (
          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0">
            <UserPlus className="w-4 h-4" />
          </div>
        );
    }
  };

  // Custom chart tooltip
  const CustomChartTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs">
          <p className="font-semibold text-slate-300">Bulan: {label}</p>
          <p className="text-blue-400 font-bold mt-1">
            Rp {payload[0].value.toLocaleString("id-ID")}
          </p>
        </div>
      );
    }
    return null;
  };

  const isActive = user?.status === "Aktif";

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs font-medium animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER BAR (Breadcrumb + Title + Action Buttons) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Back button + Breadcrumb + User Name */}
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white border border-slate-200/90 hover:bg-slate-50 flex items-center justify-center text-slate-700 shadow-sm transition-all cursor-pointer hover:border-slate-300 active:scale-95"
            title="Kembali ke Kelola Pengguna"
          >
            <ArrowLeft className="w-5 h-5 text-slate-700" />
          </button>

          <div>
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={onBack}
                className="text-slate-400 hover:text-slate-700 transition-colors font-medium cursor-pointer"
              >
                Kelola Pengguna
              </button>
              <span className="text-slate-300">/</span>
              <span className="text-[#2563EB] font-medium">Profil Detail</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 leading-tight mt-0.5">
              {user?.name || "Budi Santoso"}
            </h1>
          </div>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200/90 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <SquarePen className="w-4 h-4 text-slate-600" />
            <span>Edit Profil</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm shadow-blue-500/20 transition-all cursor-pointer active:scale-95"
          >
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* TWO COLUMN GRID LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: User Card, Informasi Detail, Manajemen Akun (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card 1: User Profile Header Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden text-center">
            {/* Blue Banner */}
            <div className="h-28 bg-[#2563EB] w-full" />

            {/* Overlapping Avatar */}
            <div className="-mt-12 flex justify-center relative">
              <div className="relative">
                <img
                  src={
                    user?.avatar ||
                    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80"
                  }
                  alt={user?.name || "User Avatar"}
                  className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-md bg-white"
                />
                <span
                  className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${
                    isActive ? "bg-emerald-500" : "bg-slate-400"
                  }`}
                  title={isActive ? "Online / Aktif" : "Tidak Aktif"}
                />
              </div>
            </div>

            {/* Name, Email, Status */}
            <div className="px-6 pt-3 pb-5">
              <h3 className="font-bold text-slate-900 text-lg">
                {user?.name || "Budi Santoso"}
              </h3>
              <p className="text-xs text-slate-400 font-normal mt-0.5">
                {user?.email || "budi.santoso@email.com"}
              </p>

              <div className="mt-3">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                    isActive
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {isActive ? "ACTIVE" : "INACTIVE"}
                </span>
              </div>
            </div>

            {/* Total Saldo & Grup Diikuti Stats */}
            <div className="border-t border-slate-100 py-4 px-4 grid grid-cols-2 divide-x divide-slate-100 bg-slate-50/30">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  TOTAL SALDO
                </p>
                <p className="text-sm font-bold text-[#2563EB] mt-1">
                  {user?.totalSavings || "Rp 12.450.000"}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  GRUP DIIKUTI
                </p>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  {user?.groupsCount || groupsData.length}
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Informasi Detail */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                i
              </div>
              <h4 className="font-bold text-slate-900 text-sm">
                Informasi Detail
              </h4>
            </div>

            <div className="space-y-3.5 pt-1">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  NOMOR TELEPON
                </p>
                <p className="text-xs font-semibold text-slate-800 mt-1">
                  {user?.phone || "+62 812-3456-7890"}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  ALAMAT
                </p>
                <p className="text-xs font-semibold text-slate-800 mt-1 leading-relaxed">
                  {user?.address ||
                    "Jl. Melati No. 45, Kebayoran Baru, Jakarta Selatan, 12150"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    TANGGAL LAHIR
                  </p>
                  <p className="text-xs font-semibold text-slate-800 mt-1">
                    {user?.birthDate || "12 Mei 1990"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    BERGABUNG
                  </p>
                  <p className="text-xs font-semibold text-slate-800 mt-1">
                    {user?.joinDate || "15 Jan 2023"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Manajemen Akun */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm mb-4">
              Manajemen Akun
            </h4>

            {/* Toggle Nonaktifkan/Aktifkan Akun */}
            <button
              onClick={() => {
                if (onToggleStatus) onToggleStatus(user.id);
                showToast(
                  isActive
                    ? "Akun pengguna telah dinonaktifkan"
                    : "Akun pengguna telah diaktifkan kembali",
                );
              }}
              className="w-full flex items-center justify-between p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/70 text-amber-800 hover:bg-amber-100/70 transition-colors text-xs font-semibold group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                {isActive ? (
                  <UserX className="w-4 h-4 text-amber-700" />
                ) : (
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                )}
                <span>{isActive ? "Nonaktifkan Akun" : "Aktifkan Akun"}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-amber-500 group-hover:translate-x-0.5 transition-transform" />
            </button>

            {/* Reset Password Button */}
            <button
              onClick={() => setIsResetConfirmOpen(true)}
              className="w-full flex items-center justify-between p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/70 text-[#2563EB] hover:bg-blue-100/70 transition-colors text-xs font-semibold group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <KeyRound className="w-4 h-4 text-[#2563EB]" />
                <span>Reset Password</span>
              </div>
              <ChevronRight className="w-4 h-4 text-blue-500 group-hover:translate-x-0.5 transition-transform" />
            </button>

            {/* Hapus Akun Button */}
            <button
              onClick={() => setIsDeleteConfirmOpen(true)}
              className="w-full flex items-center justify-between p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/70 text-rose-700 hover:bg-rose-100/70 transition-colors text-xs font-semibold group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Trash2 className="w-4 h-4 text-rose-600" />
                <span>Hapus Akun</span>
              </div>
              <ChevronRight className="w-4 h-4 text-rose-500 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Grup Tabungan, Aktivitas Terkini, Pertumbuhan Tabungan (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Grup Tabungan Diikuti */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-slate-900 text-sm">
                Grup Tabungan Diikuti
              </h4>
              <button
                onClick={onNavigateToGroups}
                className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                Lihat Semua Grup
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-3">
                    <th className="py-2.5 pr-4 font-bold">NAMA GRUP</th>
                    <th className="py-2.5 px-4 font-bold">PERAN</th>
                    <th className="py-2.5 px-4 font-bold">KONTRIBUSI TOTAL</th>
                    <th className="py-2.5 px-4 font-bold">STATUS</th>
                    <th className="py-2.5 pl-4 text-right font-bold">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {groupsData.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-8 text-center text-slate-500 font-medium italic"
                      >
                        Pengguna ini belum bergabung dengan grup tabungan
                        apapun.
                      </td>
                    </tr>
                  ) : (
                    groupsData.map((grp) => (
                      <tr
                        key={grp.id}
                        className="hover:bg-slate-50/60 transition-colors"
                      >
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3">
                            {renderGroupIcon(grp.iconType)}
                            <span className="font-bold text-slate-800">
                              {grp.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 font-medium">
                          {grp.role}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-800">
                          {grp.contribution}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              grp.status === "AKTIF"
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {grp.status}
                          </span>
                        </td>
                        <td className="py-3.5 pl-4 text-right">
                          <button
                            onClick={() => handleDeleteGroup(grp.id, grp.name)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Grup Tabungan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Card 2: Aktivitas Terkini */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h4 className="font-bold text-slate-900 text-sm">
                Aktivitas Terkini
              </h4>
              <button
                onClick={handleDownloadLog}
                className="text-xs font-medium text-slate-400 hover:text-slate-600 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>Unduh Log</span>
              </button>
            </div>

            <div className="space-y-4">
              {activitiesData.length === 0 ? (
                <div className="py-6 text-center text-slate-500 font-medium italic text-xs">
                  Belum ada aktivitas tercatat untuk pengguna ini.
                </div>
              ) : (
                (showAllActivities
                  ? activitiesData
                  : activitiesData.slice(0, 5)
                ).map((act) => (
                  <div key={act.id} className="flex items-start gap-3.5">
                    {renderActivityIcon(act.type)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h5 className="font-bold text-slate-900 text-xs">
                          {act.title}
                        </h5>
                        <span className="text-[11px] text-slate-400 whitespace-nowrap">
                          {act.time}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        {act.desc}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {activitiesData.length > 5 && (
              <button
                onClick={() => setShowAllActivities(!showAllActivities)}
                className="w-full py-2.5 bg-blue-50/70 hover:bg-blue-100/70 text-[#2563EB] rounded-xl text-xs font-semibold text-center transition-colors cursor-pointer mt-5"
              >
                {showAllActivities
                  ? "Sembunyikan Sebagian Aktivitas"
                  : "Lihat Semua Aktivitas"}
              </button>
            )}
          </div>

          {/* Card 3: Pertumbuhan Tabungan (6 Bulan Terakhir) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h4 className="font-bold text-slate-900 text-sm mb-5">
              Pertumbuhan Tabungan (6 Bulan Terakhir)
            </h4>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="colorUserSavings"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#2563EB"
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor="#2563EB"
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#F1F5F9"
                    vertical={true}
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    domain={[0, "auto"]}
                    allowDecimals={false}
                    tickFormatter={(val) =>
                      val === 0
                        ? "Rp 0"
                        : val >= 1000000
                          ? `Rp ${val / 1000000}M`
                          : `Rp ${val / 1000}K`
                    }
                  />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorUserSavings)"
                    dot={{
                      fill: "#2563EB",
                      r: 4,
                      strokeWidth: 2,
                      stroke: "#FFFFFF",
                    }}
                    activeDot={{
                      fill: "#2563EB",
                      r: 6,
                      strokeWidth: 2,
                      stroke: "#FFFFFF",
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* EDIT PROFIL MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                Edit Profil Pengguna
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.name}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, name: e.target.value })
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
                  value={editFormData.email}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, email: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nomor Telepon
                </label>
                <input
                  type="text"
                  value={editFormData.phone}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, phone: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Alamat Lengkap
                </label>
                <textarea
                  rows="2"
                  value={editFormData.address}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      address: e.target.value,
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tanggal Lahir
                  </label>
                  <input
                    type="text"
                    value={editFormData.birthDate}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        birthDate: e.target.value,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tanggal Bergabung
                  </label>
                  <input
                    type="text"
                    value={editFormData.joinDate}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        joinDate: e.target.value,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESET PASSWORD CONFIRM MODAL */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl border border-slate-100 p-6 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-blue-100 text-[#2563EB] mx-auto flex items-center justify-center mb-4">
              <KeyRound className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-1">
              Reset Password Pengguna
            </h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Silakan masukkan password baru untuk pengguna{" "}
              <strong className="text-slate-700">{user?.email}</strong>.
            </p>
            <div className="mb-6 text-left">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password Baru
              </label>
              <input
                type="text"
                value={newPasswordValue}
                onChange={(e) => setNewPasswordValue(e.target.value)}
                placeholder="Masukkan password baru..."
                className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setIsResetConfirmOpen(false)}
                className="w-full py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Batal
              </button>
              <button
                onClick={handleResetPassword}
                className="w-full py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20"
              >
                Kirim Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE USER CONFIRM MODAL */}
      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl border border-slate-100 p-6 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-1">
              Hapus Akun Pengguna?
            </h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Tindakan ini tidak dapat dibatalkan. Seluruh data pengguna{" "}
              <strong className="text-slate-800">{user?.name}</strong> akan
              dihapus dari sistem.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="w-full py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  setIsDeleteConfirmOpen(false);
                  if (onDeleteUser) onDeleteUser(user.id);
                  if (onBack) onBack();
                }}
                className="w-full py-2.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-md shadow-rose-500/20"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUserDetail;
