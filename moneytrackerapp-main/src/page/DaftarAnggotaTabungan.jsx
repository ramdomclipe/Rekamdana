import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import api from "../api/api";

const DaftarAnggotaTabungan = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tabunganId = searchParams.get("id");

  const [loading, setLoading] = useState(true);
  const [detailData, setDetailData] = useState(null);
  const [userData, setUserData] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // --- STATE MODAL KELOLA ANGGOTA ---
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  // --- STATE MODAL UNDANG ANGGOTA ---
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    email: "",
    role: "Anggota",
  });

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const toggleProfileMenu = () => setIsProfileMenuOpen((prev) => !prev);
  const handleProfileClick = () => navigate("/profile");
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsProfileMenuOpen(false);
    navigate("/");
  };

  // --- STATE MODAL TRANSAKSI ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [transactionForm, setTransactionForm] = useState({
    nominal: "",
    tanggal: "",
    sumberDana: "",
    catatan: "",
  });

  const fetchDetailTabungan = async (id) => {
    try {
      const response = await api.get(`/tabungan-bersama/${id}`);
      setDetailData(response.data);
    } catch (error) {
      console.error("Error fetching detail tabungan:", error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        if (token) {
          const payload = JSON.parse(atob(token.split(".")[1]));
          const userId = payload.userId || payload.user_id || payload.id;
          const userRes = await api.get(`/users/${userId}`);
          setUserData(userRes.data.user || userRes.data);
        }

        if (tabunganId) {
          await fetchDetailTabungan(tabunganId);
        }
      } catch (err) {
        console.error("Gagal memuat data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [tabunganId]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("id-ID").format(amount || 0);

  // --- HANDLER MODAL KELOLA ANGGOTA ---
  const handleOpenManageModal = (member) => {
    setSelectedMember({ ...member, newRole: member.role });
    setIsManageModalOpen(true);
  };

  const handleCloseManageModal = () => {
    setIsManageModalOpen(false);
    setSelectedMember(null);
  };

  const handleRoleChange = (role) =>
    setSelectedMember({ ...selectedMember, newRole: role });

  const handleSaveManage = async () => {
    try {
      await api.put(
        `/tabungan-bersama/${tabunganId}/member/${selectedMember.email}`,
        {
          newRole: selectedMember.newRole,
        },
      );
      alert(
        `Peran ${selectedMember.name} berhasil diubah menjadi ${selectedMember.newRole}`,
      );
      setIsManageModalOpen(false);
      await fetchDetailTabungan(tabunganId);
    } catch (error) {
      console.error("Gagal mengubah peran:", error);
      alert("Terjadi kesalahan saat menyimpan perubahan peran.");
    }
  };

  const handleRemoveMember = async () => {
    if (
      window.confirm(
        `Apakah Anda yakin ingin mengeluarkan ${selectedMember.name} dari tabungan ini?`,
      )
    ) {
      try {
        await api.delete(
          `/tabungan-bersama/${tabunganId}/member/${selectedMember.email}`,
        );
        alert(`${selectedMember.name} telah dikeluarkan.`);
        setIsManageModalOpen(false);
        await fetchDetailTabungan(tabunganId);
      } catch (error) {
        console.error("Gagal menghapus anggota:", error);
        alert("Terjadi kesalahan saat menghapus akses anggota.");
      }
    }
  };

  // --- HANDLER MODAL UNDANG ---
  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        email_anggota: inviteForm.email,
        role: inviteForm.role,
        pengundang: userData?.username || "Seseorang",
      };
      const res = await api.post(
        `/tabungan-bersama/${tabunganId}/invite`,
        payload,
      );
      alert(
        res.data.message || `Anggota ${inviteForm.email} berhasil ditambahkan!`,
      );
      setIsInviteModalOpen(false);
      setInviteForm({ email: "", role: "Anggota" });
      await fetchDetailTabungan(tabunganId);
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        "Gagal mengirim undangan. Pastikan email terdaftar.";
      alert(msg);
    }
  };

  // --- HANDLER MODAL TRANSAKSI ---
  const handleInputChange = (e) =>
    setTransactionForm({ ...transactionForm, [e.target.name]: e.target.value });

  const handleSubmitTransaksi = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        nominal: Number(transactionForm.nominal),
        tanggal: transactionForm.tanggal,
        sumberDana: transactionForm.sumberDana,
        catatan: transactionForm.catatan,
        user_id: userData?.id,
      };
      await api.post(`/tabungan-bersama/${tabunganId}/transaksi`, payload);
      await fetchDetailTabungan(tabunganId);
      setIsModalOpen(false);
      setTransactionForm({
        nominal: "",
        tanggal: "",
        sumberDana: "",
        catatan: "",
      });
      alert("Transaksi berhasil dicatat!");
    } catch (error) {
      console.error("Gagal mencatat transaksi:", error);
      alert("Gagal mencatat transaksi.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50 items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!detailData) {
    return (
      <div className="flex min-h-screen bg-gray-50 items-center justify-center">
        <p className="text-gray-500">Data tidak ditemukan.</p>
      </div>
    );
  }

  const allMembers = (detailData.anggota || []).map((m) => ({
    id: m.id || m.user_id,
    name: m.name || m.email_anggota?.split("@")[0] || "Anggota",
    email: m.email_anggota,
    role: m.role ? m.role.charAt(0).toUpperCase() + m.role.slice(1) : "Member",
    kontribusi: Number(m.kontribusi || 0),
    tanggal: m.joined_at || detailData.created_at || new Date().toISOString(),
    image: m.image || null,
  }));

  const highestContributor =
    [...allMembers].sort((a, b) => b.kontribusi - a.kontribusi)[0] ||
    allMembers[0];

  const filteredMembers = allMembers.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] relative">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {/* Header Section */}
        <div className="bg-white border-b border-gray-100 p-6 sticky top-0 z-20 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <svg
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                Daftar Anggota - {detailData.nama}
              </h1>
              <p className="text-gray-500 text-sm">
                Kelola peran dan pantau kontribusi setiap anggota
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* TOMBOL TRANSAKSI BARU */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center shadow-sm"
            >
              <span className="mr-2">+</span> Transaksi Baru
            </button>

            {/* Profil User dengan Menu Dropdown */}
            <div className="relative">
              <button
                onClick={toggleProfileMenu}
                className="flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-full p-1 hover:bg-gray-100 transition-colors duration-200"
              >
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-sm overflow-hidden">
                    {userData?.image ? (
                      <img
                        src={userData.image}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <svg
                        className="w-6 h-6 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                    )}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-900">
                    {userData?.username || "User"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {userData?.status_mahasiswa || "Pengguna"}
                  </p>
                </div>
                <svg
                  className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${isProfileMenuOpen ? "transform rotate-180" : ""
                    }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* Dropdown Menu Profil */}
              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                  <div className="p-4 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center overflow-hidden">
                        {userData?.image ? (
                          <img
                            src={userData.image}
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <svg
                            className="w-6 h-6 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {userData?.username || "User"}
                        </p>
                        <p className="text-sm text-gray-500">
                          {userData?.email || "email@example.com"}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={() => {
                        handleProfileClick();
                        setIsProfileMenuOpen(false);
                      }}
                      className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                    >
                      <svg
                        className="w-5 h-5 mr-3 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      Profil Saya
                    </button>
                    <button
                      onClick={() => {
                        navigate("/pengaturan");
                        setIsProfileMenuOpen(false);
                      }}
                      className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                    >
                      <svg
                        className="w-5 h-5 mr-3 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      Pengaturan
                    </button>
                    <div className="border-t border-gray-100 my-2"></div>
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    >
                      <svg
                        className="w-5 h-5 mr-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        />
                      </svg>
                      Keluar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-8 max-w-6xl mx-auto space-y-6">
          {/* Top Bar: Stats & Search */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center space-x-4 min-w-[250px]">
              {/* TOMBOL TAMBAH ANGGOTA (Ikon Plus) */}
              <div
                onClick={() => setIsInviteModalOpen(true)}
                className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold cursor-pointer hover:bg-blue-100 transition-colors"
              >
                +
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">
                  Total Anggota
                </p>
                <p className="text-lg font-bold text-gray-800">
                  {allMembers.length} Anggota Aktif
                </p>
              </div>
            </div>

            <div className="relative w-full md:w-96">
              <span className="absolute left-4 top-3.5 text-gray-400">
                <svg
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Cari nama atau email anggota..."
                className="w-full pl-12 p-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Table Card */}
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white border-b border-gray-100">
                    <th className="py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">
                      Anggota
                    </th>
                    <th className="py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">
                      Peran
                    </th>
                    <th className="py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">
                      Total Kontribusi
                    </th>
                    <th className="py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider">
                      Tanggal Bergabung
                    </th>
                    <th className="py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredMembers.map((member) => (
                    <tr
                      key={member.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white overflow-hidden ${member.role === "Owner" ? "bg-gray-800" : "bg-gray-300"}`}
                          >
                            {member.image ? (
                              <img
                                src={member.image}
                                alt={member.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              member.name.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900">
                              {member.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${member.role === "Owner"
                            ? "bg-gray-900 text-white"
                            : member.role === "Admin"
                              ? "bg-blue-100 text-blue-600"
                              : "bg-gray-100 text-gray-600"
                            }`}
                        >
                          {member.role}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-bold text-gray-800">
                        Rp {formatCurrency(member.kontribusi)}
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-500">
                        {new Date(member.tanggal).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleOpenManageModal(member)}
                          className="border border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors"
                        >
                          Kelola
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-gray-100 text-center">
              <button className="text-sm text-blue-600 font-bold hover:underline">
                Tampilkan Lebih Banyak
              </button>
            </div>
          </div>

          {/* Bottom Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center space-x-4 shadow-sm">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                <svg
                  width="24"
                  height="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium mb-1">
                  Kontribusi Tertinggi Bulan Ini
                </p>
                <p className="text-base font-bold text-gray-900">
                  {highestContributor?.name || "-"}{" "}
                  <span className="text-gray-500 font-normal">
                    (Rp {formatCurrency(highestContributor?.kontribusi || 0)})
                  </span>
                </p>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center space-x-4 shadow-sm">
              <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center">
                <svg
                  width="24"
                  height="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium mb-1">
                  Tingkat Keaktifan Menabung
                </p>
                <p className="text-base font-bold text-green-600">98% Aktif</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ========================================= */}
      {/* MODAL POP-UP KELOLA ANGGOTA               */}
      {/* ========================================= */}
      {isManageModalOpen && selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-[400px] overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">
                Kelola Anggota
              </h3>
              <button
                onClick={handleCloseManageModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg
                  width="24"
                  height="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex items-center space-x-4 p-4 bg-gray-50 border border-gray-100 rounded-2xl">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg overflow-hidden">
                    {selectedMember.image ? (
                      <img
                        src={selectedMember.image}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      selectedMember.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">
                    {selectedMember.name}
                  </h4>
                  <p className="text-sm text-gray-500">
                    {selectedMember.email}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  Peran Anggota
                </p>
                {selectedMember.role === "Owner" ? (
                  <p className="text-sm text-gray-500 italic px-2">
                    Peran Owner tidak dapat diubah.
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div
                      onClick={() => handleRoleChange("Admin")}
                      className={`p-4 border rounded-2xl cursor-pointer transition-all ${selectedMember.newRole === "Admin" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-300"}`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <div className="flex items-center">
                          <span
                            className={`font-bold text-base ${selectedMember.newRole === "Admin" ? "text-blue-800" : "text-gray-800"}`}
                          >
                            Admin
                          </span>
                          {selectedMember.newRole === "Admin" && (
                            <span className="ml-2 bg-blue-200 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              PILIHAN
                            </span>
                          )}
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedMember.newRole === "Admin" ? "border-blue-600 bg-blue-600" : "border-gray-300"}`}
                        >
                          {selectedMember.newRole === "Admin" && (
                            <svg
                              width="12"
                              height="12"
                              fill="white"
                              viewBox="0 0 24 24"
                            >
                              <path d="M20.285 2l-11.285 11.567-5.286-5.011-3.714 3.716 9 8.728 15-15.285z" />
                            </svg>
                          )}
                        </div>
                      </div>
                      <p
                        className={`text-sm pr-6 ${selectedMember.newRole === "Admin" ? "text-blue-600" : "text-gray-500"}`}
                      >
                        Dapat mengelola anggota dan target tabungan.
                      </p>
                    </div>

                    <div
                      onClick={() => handleRoleChange("Anggota")}
                      className={`p-4 border rounded-2xl cursor-pointer transition-all ${selectedMember.newRole === "Anggota" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-300"}`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span
                          className={`font-bold text-base ${selectedMember.newRole === "Anggota" ? "text-blue-800" : "text-gray-800"}`}
                        >
                          Anggota
                        </span>
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedMember.newRole === "Anggota" ? "border-blue-600 bg-blue-600" : "border-gray-300"}`}
                        >
                          {selectedMember.newRole === "Anggota" && (
                            <svg
                              width="12"
                              height="12"
                              fill="white"
                              viewBox="0 0 24 24"
                            >
                              <path d="M20.285 2l-11.285 11.567-5.286-5.011-3.714 3.716 9 8.728 15-15.285z" />
                            </svg>
                          )}
                        </div>
                      </div>
                      <p
                        className={`text-sm pr-6 ${selectedMember.newRole === "Anggota" ? "text-blue-600" : "text-gray-500"}`}
                      >
                        Hanya dapat melihat saldo dan menambahkan setoran.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {selectedMember.role !== "Owner" && (
                <div
                  onClick={handleRemoveMember}
                  className="mt-6 p-4 bg-red-50 hover:bg-red-100 rounded-2xl border border-red-100 cursor-pointer transition-colors flex items-center space-x-4"
                >
                  <div className="w-10 h-10 bg-red-100 text-red-600 rounded-xl flex items-center justify-center">
                    <svg
                      width="20"
                      height="20"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-red-600">Hapus Akses</h4>
                    <p className="text-xs text-red-500">
                      Keluarkan {selectedMember.name.split(" ")[0]} dari grup
                      tabungan ini
                    </p>
                  </div>
                </div>
              )}

              <div className="pt-4 flex space-x-4">
                <button
                  onClick={handleCloseManageModal}
                  className="flex-1 py-3 bg-white border border-gray-200 rounded-xl text-gray-700 font-bold hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveManage}
                  disabled={selectedMember.role === "Owner"}
                  className={`flex-1 py-3 rounded-xl font-bold transition-colors ${selectedMember.role === "Owner" ? "bg-blue-300 text-white cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 text-white"}`}
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* 3. MODAL POP-UP UNDANG ANGGOTA            */}
      {/* ========================================= */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-[420px] overflow-hidden">
            <div className="p-6 border-b border-gray-50">
              <div className="flex justify-between items-start mb-4">
                <button
                  onClick={() => setIsInviteModalOpen(false)}
                  className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-100 transition-colors"
                >
                  <svg
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M10 19l-7-7m0 0l7-7m-7 7h18"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => setIsInviteModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 mt-2"
                >
                  <svg
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                Undang Anggota Baru
              </h2>
              <p className="text-sm text-gray-500 leading-relaxed">
                Masukkan email atau username teman yang ingin kamu ajak menabung
                bersama.
              </p>
            </div>

            <form onSubmit={handleInviteSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Email atau Username
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-gray-400">
                    <svg
                      width="18"
                      height="18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                  </span>
                  <input
                    type="email"
                    value={inviteForm.email}
                    onChange={(e) =>
                      setInviteForm({ ...inviteForm, email: e.target.value })
                    }
                    placeholder="contoh@email.com"
                    className="w-full pl-10 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Pilih Peran Anggota
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    onClick={() =>
                      setInviteForm({ ...inviteForm, role: "Anggota" })
                    }
                    className={`border p-3 rounded-xl cursor-pointer transition-all ${inviteForm.role === "Anggota" ? "border-blue-500 bg-blue-50" : "border-gray-200"}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span
                        className={`font-bold text-sm ${inviteForm.role === "Anggota" ? "text-blue-800" : "text-gray-700"}`}
                      >
                        Anggota
                      </span>
                      <div
                        className={`w-4 h-4 rounded-full border-2 ${inviteForm.role === "Anggota" ? "border-blue-500 bg-white" : "border-gray-300"}`}
                      >
                        {inviteForm.role === "Anggota" && (
                          <div className="w-2 h-2 m-0.5 bg-blue-500 rounded-full"></div>
                        )}
                      </div>
                    </div>
                    <p
                      className={`text-xs ${inviteForm.role === "Anggota" ? "text-blue-500" : "text-gray-400"}`}
                    >
                      Bisa melihat & setor dana
                    </p>
                  </div>

                  <div
                    onClick={() =>
                      setInviteForm({ ...inviteForm, role: "Admin" })
                    }
                    className={`border p-3 rounded-xl cursor-pointer transition-all ${inviteForm.role === "Admin" ? "border-blue-500 bg-blue-50" : "border-gray-200"}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span
                        className={`font-bold text-sm ${inviteForm.role === "Admin" ? "text-blue-800" : "text-gray-700"}`}
                      >
                        Admin
                      </span>
                      <div
                        className={`w-4 h-4 rounded-full border-2 ${inviteForm.role === "Admin" ? "border-blue-500 bg-white" : "border-gray-300"}`}
                      >
                        {inviteForm.role === "Admin" && (
                          <div className="w-2 h-2 m-0.5 bg-blue-500 rounded-full"></div>
                        )}
                      </div>
                    </div>
                    <p
                      className={`text-xs ${inviteForm.role === "Admin" ? "text-blue-500" : "text-gray-400"}`}
                    >
                      kelola anggota & target
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Atau gunakan link undangan
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    readOnly
                    value={`${window.location.origin}/detail-tabungan?id=${tabunganId}`}
                    className="flex-1 p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs text-gray-500 outline-none truncate"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `${window.location.origin}/detail-tabungan?id=${tabunganId}`,
                      );
                      alert("Link undangan berhasil disalin ke clipboard!");
                    }}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                  >
                    Salin
                  </button>
                </div>
              </div>

              <div className="pt-2 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="flex-1 bg-white border border-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors"
                >
                  Buat Undangan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* MODAL POP-UP TAMBAH SALDO (TRANSAKSI)     */}
      {/* ========================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                  <svg
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">
                    Tambah Saldo tabungan
                  </h3>
                  <p className="text-xs text-gray-500">Catat saldo anda</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg
                  width="24"
                  height="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmitTransaksi} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nominal
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-500 font-medium">
                    Rp
                  </span>
                  <input
                    type="number"
                    name="nominal"
                    value={transactionForm.nominal}
                    onChange={handleInputChange}
                    placeholder="0"
                    className="w-full pl-9 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Setoran
                </label>
                <input
                  type="date"
                  name="tanggal"
                  value={transactionForm.tanggal}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border border-gray-300 rounded-lg outline-none text-gray-700"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sumber Dana
                </label>
                <select
                  name="sumberDana"
                  value={transactionForm.sumberDana}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border border-gray-300 rounded-lg outline-none text-gray-700"
                  required
                >
                  <option value="" disabled>
                    Pilih Sumber Dana
                  </option>
                  <option value="dompet">Saldo Dompet</option>
                  <option value="bank">Rekening Bank</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Catatan
                </label>
                <textarea
                  name="catatan"
                  value={transactionForm.catatan}
                  onChange={handleInputChange}
                  placeholder="Tulis catatan di sini..."
                  className="w-full p-2.5 border border-gray-300 rounded-lg outline-none resize-none h-24"
                ></textarea>
              </div>
              <div className="pt-4 flex flex-col space-y-3">
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors flex justify-center items-center"
                >
                  <span className="mr-2">+</span> Catat Transaksi
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full text-gray-500 hover:text-gray-700 font-medium py-2 transition-colors"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DaftarAnggotaTabungan;
