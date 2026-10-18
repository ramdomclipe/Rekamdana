import React, { useState } from "react";
import {
  X,
  Users,
  FileText,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Info,
  Wallet,
  CheckCircle2,
  Trash2,
} from "lucide-react";

const AdminGroupDetailModal = ({ group, isOpen, onClose, onDeleteGroup }) => {
  const [activeTab, setActiveTab] = useState("members"); // 'members' | 'history'
  const [currentMemberPage, setCurrentMemberPage] = useState(1);
  const [activeMemberAction, setActiveMemberAction] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // States for real data
  const [realMembers, setRealMembers] = useState([]);
  const [realHistory, setRealHistory] = useState([]);
  // eslint-disable-next-line no-unused-vars
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (isOpen && group?.id) {
      const fetchData = async () => {
        setLoading(true);
        try {
          const { default: api } = await import("../../api/api");
          const [membersRes, historyRes] = await Promise.all([
            api.get(`/admin/savings/groups/${group.id}/members`),
            api.get(`/admin/savings/groups/${group.id}/transactions`),
          ]);
          setRealMembers(membersRes.data.members || []);
          setRealHistory(historyRes.data.transactions || []);
        } catch (err) {
          console.error("Gagal mengambil data detail grup", err);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [isOpen, group]);

  if (!isOpen || !group) return null;

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Format currency
  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(number);
  };

  // Calculate real currentAmount
  const currentAmount =
    realHistory
      .filter((t) => t.status === "approved" && t.type === "deposit")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0) -
    realHistory
      .filter((t) => t.status === "approved" && t.type === "withdrawal")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const targetAmount = group.targetAmount ?? 50000000;
  const progressPercent =
    targetAmount > 0 ? Math.round((currentAmount / targetAmount) * 100) : 0;

  // Map real members
  const members = realMembers.map((m) => {
    // Hitung total setoran (deposit) member ini dari realHistory
    const memberDeposit =
      realHistory
        .filter(
          (t) =>
            t.user_id === m.user_id &&
            t.status === "approved" &&
            t.type === "deposit",
        )
        .reduce((sum, t) => sum + Number(t.amount || 0), 0) -
      realHistory
        .filter(
          (t) =>
            t.user_id === m.user_id &&
            t.status === "approved" &&
            t.type === "withdrawal",
        )
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    return {
      id: m.id,
      name: m.username || "Pengguna",
      email: m.email || "-",
      role: m.role === "admin" ? "ADMIN" : "ANGGOTA",
      deposit: formatRupiah(memberDeposit),
      joinDate: new Date(m.joined_at).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      avatar:
        m.image ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(m.username || "P")}&background=random`,
    };
  });

  // Map real history
  const historyList = realHistory.map((t) => ({
    id: t.id,
    date: new Date(t.created_at).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    memberName: t.username || "Sistem",
    amount: formatRupiah(Number(t.amount || 0)),
    method: t.type === "deposit" ? "Setoran" : "Penarikan",
    status:
      t.status === "approved"
        ? "Berhasil"
        : t.status === "rejected"
          ? "Gagal"
          : "Pending",
  }));

  // Handle Export Data
  const handleExportData = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "Nama,Email,Peran,Total Setoran,Tanggal Bergabung\n" +
      members
        .map(
          (m) =>
            `"${m.name}","${m.email}","${m.role}","${m.deposit}","${m.joinDate}"`,
        )
        .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `data-grup-${group.name.toLowerCase().replace(/\s+/g, "-")}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Data kelompok berhasil diekspor!");
  };

  // Handle Remove Member from Group
  const handleRemoveMember = async (member) => {
    try {
      setActiveMemberAction(null);
      if (
        !window.confirm(
          `Apakah Anda yakin ingin mengeluarkan ${member.name} dari grup tabungan ini?`,
        )
      ) {
        return;
      }
      const { default: api } = await import("../../api/api");
      await api.delete(`/admin/savings/members/${member.id}`);
      setRealMembers((prev) => prev.filter((m) => m.id !== member.id));
      showToast(`${member.name} berhasil dikeluarkan dari grup!`);
    } catch (err) {
      alert(
        "Gagal mengeluarkan anggota: " +
          (err.response?.data?.message || err.message),
      );
    }
  };

  const isGroupActive = group.status === "Aktif";

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modal Dialog Box */}
      <div
        className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <div className="p-6 sm:p-8 pb-5 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-2xl font-bold text-slate-900 leading-tight">
                {group.name}
              </h2>
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${
                  isGroupActive
                    ? "bg-emerald-100 text-emerald-600"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {group.status ? group.status.toUpperCase() : "AKTIF"}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 font-normal">
              Dibuat pada {group.createdDate || "12 Nov 2023"} • ID Kelompok:{" "}
              <span className="font-medium text-slate-600">
                {group.code || "#SAV-8821"}
              </span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition-colors cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* MODAL CONTENT BODY */}
        <div className="px-6 sm:px-8 space-y-6">
          {/* PROGRES TABUNGAN BOX */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <div className="text-slate-600">
                Progres Tabungan{" "}
                <span className="font-bold text-[#2563EB] ml-1">
                  {progressPercent}%
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-900">
                  {formatRupiah(currentAmount)}
                </span>{" "}
                <span className="text-slate-400 font-normal">
                  / {formatRupiah(targetAmount)}
                </span>
              </div>
            </div>

            {/* Progress Bar Track & Fill */}
            <div className="w-full bg-slate-100 h-2.5 sm:h-3 rounded-full overflow-hidden mt-3">
              <div
                className="bg-[#2563EB] h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${Math.min(progressPercent, 100)}%` }}
              />
            </div>
          </div>

          {/* TABS NAVIGATION */}
          <div>
            <div className="flex items-center gap-8 border-b border-slate-200/80">
              <button
                onClick={() => setActiveTab("members")}
                className={`flex items-center gap-2 pb-3.5 text-xs sm:text-sm font-semibold transition-all relative cursor-pointer ${
                  activeTab === "members"
                    ? "text-[#2563EB]"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Daftar Anggota</span>
                {activeTab === "members" && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB] rounded-full" />
                )}
              </button>

              <button
                onClick={() => setActiveTab("history")}
                className={`flex items-center gap-2 pb-3.5 text-xs sm:text-sm font-semibold transition-all relative cursor-pointer ${
                  activeTab === "history"
                    ? "text-[#2563EB]"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Riwayat Tabungan</span>
                {activeTab === "history" && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB] rounded-full" />
                )}
              </button>
            </div>
          </div>

          {/* TAB 1: DAFTAR ANGGOTA TABLE */}
          {activeTab === "members" && (
            <div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                      <th className="py-3 px-4 pl-0 font-bold">NAMA ANGGOTA</th>
                      <th className="py-3 px-4 font-bold">PERAN</th>
                      <th className="py-3 px-4 font-bold">TOTAL SETORAN</th>
                      <th className="py-3 px-4 font-bold">TANGGAL BERGABUNG</th>
                      <th className="py-3 px-4 pr-0 text-right font-bold">
                        AKSI
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {members.map((member) => (
                      <tr
                        key={member.id}
                        className="hover:bg-slate-50/60 transition-colors"
                      >
                        {/* Nama & Email */}
                        <td className="py-3.5 px-4 pl-0">
                          <div className="flex items-center gap-3">
                            <img
                              src={member.avatar}
                              alt={member.name}
                              className="w-9 h-9 rounded-full object-cover ring-2 ring-slate-100"
                            />
                            <div>
                              <p className="font-bold text-slate-900 text-sm leading-tight">
                                {member.name}
                              </p>
                              <p className="text-slate-400 text-xs font-normal mt-0.5">
                                {member.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Peran Pill */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                              member.role === "ADMIN"
                                ? "bg-blue-100 text-[#2563EB]"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {member.role}
                          </span>
                        </td>

                        {/* Total Setoran */}
                        <td className="py-3.5 px-4 font-bold text-slate-900 text-sm">
                          {member.deposit}
                        </td>

                        {/* Tanggal Bergabung */}
                        <td className="py-3.5 px-4 text-slate-500 font-normal">
                          {member.joinDate}
                        </td>

                        {/* Aksi More Vertical */}
                        <td className="py-3.5 px-4 pr-0 text-right relative">
                          <button
                            onClick={() =>
                              setActiveMemberAction(
                                activeMemberAction === member.id
                                  ? null
                                  : member.id,
                              )
                            }
                            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {activeMemberAction === member.id && (
                            <div className="absolute right-0 top-10 w-40 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-20 text-left text-xs font-medium">
                              <button
                                onClick={() => {
                                  setActiveMemberAction(null);
                                  showToast(`Melihat profil ${member.name}`);
                                }}
                                className="w-full px-3.5 py-2 text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                              >
                                <span>Lihat Profil</span>
                              </button>
                              <button
                                onClick={() => handleRemoveMember(member)}
                                className="w-full px-3.5 py-2 text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                              >
                                <span>Keluarkan</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Members Table Pagination */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 mt-2">
                <p className="text-xs text-slate-500 font-medium">
                  Menampilkan {members.length} Anggota
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentMemberPage === 1}
                    onClick={() =>
                      setCurrentMemberPage((prev) => Math.max(prev - 1, 1))
                    }
                    className="p-1.5 border border-slate-200 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setCurrentMemberPage(1)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                      currentMemberPage === 1
                        ? "bg-[#2563EB] text-white"
                        : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    1
                  </button>

                  <button
                    onClick={() => setCurrentMemberPage(2)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                      currentMemberPage === 2
                        ? "bg-[#2563EB] text-white"
                        : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    2
                  </button>

                  <button
                    onClick={() => setCurrentMemberPage(2)}
                    className="p-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: RIWAYAT TABUNGAN TABLE */}
          {activeTab === "history" && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                    <th className="py-3 px-4 pl-0 font-bold">TANGGAL</th>
                    <th className="py-3 px-4 font-bold">NAMA ANGGOTA</th>
                    <th className="py-3 px-4 font-bold">NOMINAL</th>
                    <th className="py-3 px-4 font-bold">METODE</th>
                    <th className="py-3 px-4 pr-0 text-right font-bold">
                      STATUS
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {historyList.map((hist) => (
                    <tr
                      key={hist.id}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 pl-0 text-slate-500 font-medium">
                        {hist.date}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        {hist.memberName}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#2563EB]">
                        {hist.amount}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {hist.method}
                      </td>
                      <td className="py-3.5 px-4 pr-0 text-right">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600">
                          {hist.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* MODAL BOTTOM FOOTER */}
        <div className="p-6 sm:p-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Info className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span>Data diperbarui 5 menit yang lalu</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            {onDeleteGroup && (
              <button
                onClick={() => {
                  onDeleteGroup(group);
                }}
                className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold rounded-xl flex items-center gap-2 border border-rose-200 transition-all cursor-pointer active:scale-95"
                title="Hapus kelompok tabungan ini"
              >
                <Trash2 className="w-4 h-4" />
                <span>Hapus Tabungan</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-white border border-slate-200/90 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl shadow-sm transition-all cursor-pointer"
            >
              Tutup
            </button>
            <button
              onClick={handleExportData}
              className="px-5 py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer active:scale-95"
            >
              <Wallet className="w-4 h-4" />
              <span>Export Data</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminGroupDetailModal;
