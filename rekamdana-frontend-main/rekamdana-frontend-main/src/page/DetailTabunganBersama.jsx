import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import api from "../api/api";

const DetailTabunganBersama = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tabunganId = searchParams.get("id");

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailData, setDetailData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [transactionForm, setTransactionForm] = useState({
    nominal: "",
    tanggal: "",
    sumberDana: "",
    catatan: "",
  });

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    nama: "",
    targetTotal: "",
    tanggal: "",
    deskripsi: "",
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

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    email: "",
    role: "Anggota",
  });

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await fetchUserProfile();
        if (tabunganId) {
          await fetchDetailTabungan(tabunganId);
        } else {
          setErrorMessage("ID Tabungan tidak ditemukan di URL.");
        }
      } catch (err) {
        console.error("Gagal memuat data:", err);
        setErrorMessage("Terjadi kesalahan saat memuat data dari server.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabunganId]);

  useEffect(() => {
    if (detailData) {
      setEditForm({
        nama: detailData.nama || detailData.name || "",
        targetTotal: detailData.target_total || detailData.target_amount || "",
        tanggal: detailData.tanggal_tercapai
          ? new Date(detailData.tanggal_tercapai).toISOString().split("T")[0]
          : "",
        deskripsi: detailData.description || detailData.deskripsi || "",
      });
    }
  }, [detailData]);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/");
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload.userId || payload.user_id || payload.id;
      const response = await api.get(`/users/${userId}`);
      setUserData(response.data.user || response.data);
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  };

  const fetchDetailTabungan = async (id) => {
    try {
      const response = await api.get(`/tabungan-bersama/${id}`);
      setDetailData(response.data);
    } catch (error) {
      console.error("Error fetching detail tabungan:", error);
      setErrorMessage("Data tabungan tidak ditemukan di database.");
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("id-ID").format(amount || 0);

  const hitungProgress = (terkumpul, target) => {
    if (!target || target === 0) return 0;
    return Math.min(Math.round((terkumpul / target) * 100), 100);
  };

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
    } catch (error) {
      console.error("Gagal mencatat transaksi:", error);
      alert("Gagal mencatat transaksi.");
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        nama: editForm.nama,
        target_total: Number(editForm.targetTotal),
        tanggal_tercapai: editForm.tanggal || null,
        description: editForm.deskripsi || "",
        deskripsi: editForm.deskripsi || "",
      };
      await api.put(`/tabungan-bersama/${tabunganId}`, payload);
      alert("Tabungan berhasil diperbarui!");
      setIsEditModalOpen(false);
      await fetchDetailTabungan(tabunganId);
    } catch (error) {
      console.error("Gagal memperbarui tabungan:", error);
      const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Gagal memperbarui tabungan. Silakan coba lagi.";
      alert(msg);
    }
  };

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

  // eslint-disable-next-line no-unused-vars
  const handleJoinTabungan = async () => {
    try {
      if (!userData?.id) {
        alert("Silakan login terlebih dahulu untuk bergabung.");
        return;
      }
      const res = await api.post(`/tabungan-bersama/${tabunganId}/join`, {
        user_id: userData.id,
      });
      alert(res.data.message || "Berhasil bergabung ke grup tabungan!");
      await fetchDetailTabungan(tabunganId);
    } catch (error) {
      const msg =
        error.response?.data?.message || "Gagal bergabung ke tabungan.";
      alert(msg);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50 items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (errorMessage || !detailData) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 p-8 flex items-center justify-center">
          <p className="text-red-500 font-medium">{errorMessage}</p>
        </main>
      </div>
    );
  }

  const progress = hitungProgress(
    detailData.terkumpul,
    detailData.target_total,
  );
  const totalAnggota = detailData.anggota?.length || 1;
  const rataRataSetoran = detailData.terkumpul / totalAnggota;

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] relative">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 max-w-5xl mx-auto">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate("/tabungan-bersama")}
              className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-100 transition-colors"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                Detail Tabungan
              </h1>
              <p className="text-gray-500 text-sm">
                Pantau perkembangan target menabung bersama
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-[#3B82F6] hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm shadow-sm flex items-center"
            >
              <span className="mr-2">+</span> Catat transaksi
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
                  className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                    isProfileMenuOpen ? "transform rotate-180" : ""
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

        {/* Layout Konten Utama - Disusun Vertikal (Full Width Stack) */}
        <div className="max-w-5xl mx-auto space-y-6">
          {/* 1. Kartu Biru Utama */}
          <div className="bg-[#3B82F6] rounded-[20px] p-8 text-white shadow-md relative overflow-hidden">
            <div className="flex justify-between items-start mb-6 relative z-10">
              <span className="bg-white bg-opacity-20 text-[10px] font-bold px-3 py-1.5 rounded-md uppercase tracking-wider">
                {detailData.kategori}
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    if (detailData) {
                      setEditForm({
                        nama: detailData.nama || detailData.name || "",
                        targetTotal: detailData.target_total || detailData.target_amount || "",
                        tanggal: detailData.tanggal_tercapai
                          ? new Date(detailData.tanggal_tercapai).toISOString().split("T")[0]
                          : "",
                        deskripsi: detailData.description || detailData.deskripsi || "",
                      });
                    }
                    setIsEditModalOpen(true);
                  }}
                  className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                >
                  Edit
                </button>
                <button className="bg-white bg-opacity-20 hover:bg-opacity-30 p-1.5 rounded-lg cursor-pointer transition-colors flex items-center justify-center">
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
                      d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div className="mb-8 relative z-10">
              <h2 className="text-4xl font-bold mb-2">
                Rp <br />
                {formatCurrency(detailData.terkumpul)}
              </h2>
              <p className="text-blue-100 text-sm">
                Terkumpul dari target Rp{" "}
                {formatCurrency(detailData.target_total)}
              </p>
            </div>

            <div className="mb-2 flex justify-between text-sm relative z-10">
              <span className="text-blue-100">Progress</span>
              <span className="font-bold">{progress}%</span>
            </div>
            <div className="w-full bg-blue-400 bg-opacity-40 rounded-full h-2 mb-3 relative z-10">
              <div
                className="bg-white h-2 rounded-full shadow-sm"
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            <div className="flex justify-between text-xs text-blue-100 relative z-10">
              <span>
                Mulai:{" "}
                {detailData.created_at
                  ? new Date(detailData.created_at).toLocaleDateString(
                      "id-ID",
                      { day: "numeric", month: "short", year: "numeric" },
                    )
                  : "1 Jan 2024"}
              </span>
              <span>
                Estimasi Selesai:{" "}
                {detailData.tanggal_tercapai
                  ? new Date(detailData.tanggal_tercapai).toLocaleDateString(
                      "id-ID",
                      { day: "numeric", month: "short", year: "numeric" },
                    )
                  : "-"}
              </span>
            </div>
          </div>

          {/* 2. Daftar Anggota Tabungan */}
          <div className="bg-white border border-gray-200 rounded-[20px] shadow-sm flex flex-col">
            <div className="p-6 flex-1">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-gray-800 text-base">
                  Daftar Anggota Tabungan
                </h3>
                <button
                  onClick={() => setIsInviteModalOpen(true)}
                  className="bg-[#EFF6FF] text-[#3B82F6] px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-100 transition-colors flex items-center"
                >
                  <span className="mr-1">+</span> Undang Anggota
                </button>
              </div>

              <div className="flex flex-wrap gap-4">
                {/* Kartu Owner */}
                <div className="flex items-center space-x-3 p-3 border border-gray-100 rounded-xl min-w-[200px] flex-1 max-w-[250px] bg-white">
                  <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold overflow-hidden">
                    {userData?.image ? (
                      <img
                        src={userData.image}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      detailData.owner_name?.charAt(0).toUpperCase() ||
                      userData?.username?.charAt(0).toUpperCase() ||
                      "A"
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800 truncate max-w-[140px]">
                      {detailData.owner_name || userData?.username || "Anda"}
                    </p>
                    <p className="text-[11px] text-gray-400">Admin Utama</p>
                  </div>
                </div>

                {/* Kartu Member Lain (Kecuali Owner) */}
                {detailData.anggota &&
                  detailData.anggota
                    .filter((m) => m.role !== "owner")
                    .map((member, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-3 p-3 border border-gray-100 rounded-xl min-w-[200px] flex-1 max-w-[250px] bg-white"
                      >
                        <div className="w-10 h-10 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center font-bold">
                          {(member.name || member.email_anggota)
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-sm font-bold text-gray-800 truncate max-w-[140px]">
                            {member.name || member.email_anggota.split("@")[0]}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            {member.role === "admin" ? "Admin" : "Anggota"}
                          </p>
                        </div>
                      </div>
                    ))}
              </div>
            </div>

            <div className="p-4 bg-gray-50 text-center border-t border-gray-100 rounded-b-[20px]">
              <button
                onClick={() => navigate(`/daftar-anggota?id=${tabunganId}`)}
                className="text-sm text-[#3B82F6] font-semibold hover:underline"
              >
                Lihat Selengkapnya
              </button>
            </div>
          </div>

          {/* 3. Riwayat Transaksi Tabungan */}
          <div className="bg-white border border-gray-200 rounded-[20px] shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-base">
                Riwayat Transaksi Tabungan
              </h3>
              <div className="flex bg-gray-50 p-1 rounded-lg border border-gray-100">
                <button className="px-3 py-1 bg-white shadow-sm rounded-md text-xs font-semibold text-gray-700">
                  Bulan Ini
                </button>
                <button className="px-3 py-1 text-blue-600 text-xs font-semibold hover:bg-gray-100 rounded-md transition-colors">
                  Semua
                </button>
              </div>
            </div>

            <div className="p-6 space-y-0">
              {detailData.riwayat && detailData.riwayat.length > 0 ? (
                detailData.riwayat.map((trx) => (
                  <div
                    key={trx.id}
                    className="flex justify-between items-center py-4 border-b border-gray-50 last:border-0"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-[#ECFDF5] text-[#10B981] rounded-full flex items-center justify-center">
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
                            d="M19 14l-7 7m0 0l-7-7m7 7V3"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 text-sm">
                          Setoran ({trx.nama_penyetor || "Member"})
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(trx.created_at).toLocaleDateString(
                            "id-ID",
                            { day: "2-digit", month: "short", year: "numeric" },
                          )}{" "}
                          • {trx.sumber_dana || "Tabungan"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#10B981] text-sm">
                        +Rp {formatCurrency(trx.nominal)}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        Berhasil
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">
                  Belum ada riwayat transaksi.
                </p>
              )}
            </div>

            <div className="p-4 bg-gray-50 text-center border-t border-gray-100">
              <button className="text-sm text-[#3B82F6] font-semibold hover:underline">
                Tampilkan Lebih Banyak
              </button>
            </div>
          </div>

          {/* 4. KARTU STATISTIK BAWAH */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div className="bg-white border border-gray-200 rounded-[20px] p-6 flex items-center space-x-4 shadow-sm">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                <svg
                  width="22"
                  height="22"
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
                  Rata-rata Setoran Per Anggota
                </p>
                <p className="text-lg font-bold text-gray-900">
                  Rp {formatCurrency(rataRataSetoran)}/bln
                </p>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-[20px] p-6 flex items-center space-x-4 shadow-sm">
              <div className="w-12 h-12 bg-green-50 text-[#10B981] rounded-full flex items-center justify-center">
                <svg
                  width="22"
                  height="22"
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
                  Konsistensi Menabung
                </p>
                <p className="text-lg font-bold text-gray-900">Sangat Baik</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ========================================= */}
      {/* 1. MODAL POP-UP TAMBAH SALDO (TRANSAKSI) */}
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

      {/* ========================================= */}
      {/* 2. MODAL POP-UP EDIT TARGET TABUNGAN      */}
      {/* ========================================= */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center">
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
                    Edit Target Tabungan
                  </h3>
                  <p className="text-xs text-gray-500">
                    Sesuaikan rencana menabung Anda
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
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

            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Tabungan
                </label>
                <input
                  type="text"
                  value={editForm.nama}
                  onChange={(e) =>
                    setEditForm({ ...editForm, nama: e.target.value })
                  }
                  className="w-full p-2.5 border border-gray-300 rounded-lg outline-none text-gray-800 font-medium"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Nominal
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-500 font-medium">
                    Rp
                  </span>
                  <input
                    type="number"
                    value={editForm.targetTotal}
                    onChange={(e) =>
                      setEditForm({ ...editForm, targetTotal: e.target.value })
                    }
                    className="w-full pl-9 p-2.5 border border-gray-300 rounded-lg outline-none font-bold text-gray-800"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Tanggal Selesai
                </label>
                <input
                  type="date"
                  value={editForm.tanggal}
                  onChange={(e) =>
                    setEditForm({ ...editForm, tanggal: e.target.value })
                  }
                  className="w-full p-2.5 border border-gray-300 rounded-lg outline-none text-gray-700"
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Deskripsi
                  </label>
                  <span className="text-xs text-gray-400 italic">Opsional</span>
                </div>
                <textarea
                  value={editForm.deskripsi}
                  onChange={(e) =>
                    setEditForm({ ...editForm, deskripsi: e.target.value })
                  }
                  placeholder="Tulis deskripsi..."
                  className="w-full p-2.5 border border-gray-300 rounded-lg outline-none resize-none h-20 text-gray-700 text-sm"
                ></textarea>
              </div>
              <div className="pt-2 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 bg-white border border-gray-200 text-gray-700 font-medium py-2.5 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors"
                >
                  Simpan
                </button>
              </div>
            </form>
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
    </div>
  );
};

export default DetailTabunganBersama;
