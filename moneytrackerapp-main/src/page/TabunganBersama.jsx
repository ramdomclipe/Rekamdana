import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import api from "../api/api";
import DaftarTabungan from "./DaftarTabungan";

const TabunganBersama = () => {
  const navigate = useNavigate();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // --- State Manajemen Tampilan (Default: empty) ---
  const [view, setView] = useState("empty");

  // --- STATE UNTUK DATA DINAMIS TABUNGAN ---
  const [daftarTabungan, setDaftarTabungan] = useState([]);
  const [totalSaldoTabungan, setTotalSaldoTabungan] = useState(0);

  // --- State Form Tabungan Bersama ---
  const [currentStep, setCurrentStep] = useState(1);
  const [inviteEmail, setInviteEmail] = useState("");
  const [formData, setFormData] = useState({
    nama: "",
    kategori: "",
    targetTotal: "",
    tanggal: "",
    frekuensi: "Mingguan",
    anggota: [],
    agreed: false,
  });

  const categories = [
    {
      id: "liburan",
      name: "Liburan",
      color: "text-blue-500",
      bg: "bg-blue-100",
      icon: "✈️",
    },
    {
      id: "darurat",
      name: "Dana Darurat",
      color: "text-green-500",
      bg: "bg-green-100",
      icon: "💵",
    },
    {
      id: "pendidikan",
      name: "Pendidikan",
      color: "text-orange-500",
      bg: "bg-orange-100",
      icon: "🎓",
    },
    {
      id: "lainnya",
      name: "Lainnya",
      color: "text-gray-500",
      bg: "bg-gray-100",
      icon: "...",
    },
  ];

  useEffect(() => {
    fetchUserProfile();
    fetchTabunganData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/");
        return;
      }

      const payload = JSON.parse(atob(token.split(".")[1]));

      const userId = payload.userId || payload.user_id || payload.id;

      const response = await api.get(`/users/${userId}`);

      setUserData(response.data.user || response.data);
    } catch (error) {
      console.error("Error fetching user profile:", error);
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // AMBIL DATA TABUNGAN DARI BACKEND BARU
  // ========================================

  const fetchTabunganData = async () => {
    try {
      const response = await api.get("/savings/groups");

      const groups = response.data.groups || [];

      // Ambil summary masing-masing grup supaya
      // komponen DaftarTabungan tetap bisa
      // menampilkan saldo dan progress.
      const normalizedGroups = await Promise.all(
        groups.map(async (group) => {
          let summary = null;

          try {
            const summaryResponse = await api.get(
              `/savings/groups/${group.id}/summary`,
            );

            summary = summaryResponse.data.summary || null;
          } catch (summaryError) {
            console.error(
              `Gagal mengambil summary grup ${group.id}:`,
              summaryError,
            );
          }

          return {
            id: group.id,
            nama: group.name,
            kategori: group.kategori,
            target_total:
              summary?.target_amount ?? Number(group.target_amount) ?? 0,
            terkumpul: summary?.current_balance ?? 0,
            tanggal_tercapai: group.tanggal_tercapai,
            frekuensi: group.frekuensi,
            status: group.status === "active" ? "Aktif" : group.status,
            created_at: group.created_at,
            members: [],
            extraMembers:
              summary?.member_count > 0
                ? Math.max(Number(summary.member_count) - 3, 0)
                : 0,
          };
        }),
      );

      setDaftarTabungan(normalizedGroups);

      const totalSaldo = normalizedGroups.reduce(
        (total, item) => total + Number(item.terkumpul || 0),
        0,
      );

      setTotalSaldoTabungan(totalSaldo);

      if (normalizedGroups.length === 0) {
        setView("empty");
      } else {
        setView("list");
      }
    } catch (error) {
      console.error("Error mengambil data tabungan dari backend:", error);

      setDaftarTabungan([]);
      setTotalSaldoTabungan(0);
      setView("empty");
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID").format(amount || 0);
  };

  // --- Fungsi Handlers ---

  const toggleProfileMenu = () => setIsProfileMenuOpen((prev) => !prev);

  const handleProfileClick = () => navigate("/profile");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsProfileMenuOpen(false);
    navigate("/");
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      if (daftarTabungan.length > 0) {
        setView("list");
      } else {
        setView("empty");
      }
    }
  };

  const handleInvite = () => {
    if (inviteEmail) {
      setFormData({
        ...formData,
        anggota: [...formData.anggota, inviteEmail],
      });

      setInviteEmail("");
    }
  };

  const removeInvite = (emailToRemove) =>
    setFormData({
      ...formData,
      anggota: formData.anggota.filter((email) => email !== emailToRemove),
    });

  // ========================================
  // SIMPAN DATA KE BACKEND BARU
  // ========================================

  const handleSimpan = async () => {
    try {
      if (!userData || !userData.id) {
        alert("Data pengguna belum dimuat. Silakan tunggu sebentar.");
        return;
      }

      // Backend mengambil owner dari JWT.
      // Jadi owner_id tidak perlu dikirim dari FE.

      const payload = {
        name: formData.nama || "Tabungan Baru",

        kategori: formData.kategori || "lainnya",

        target_amount: Number(formData.targetTotal) || 0,

        tanggal_tercapai: formData.tanggal || null,

        frekuensi: formData.frekuensi || "Mingguan",
      };

      // CREATE menggunakan endpoint backend baru
      const response = await api.post("/savings/groups", payload);

      const createdGroup = response.data.group;

      console.log("Tabungan berhasil dibuat:", createdGroup);

      // Ambil ulang data terbaru
      await fetchTabunganData();

      // Reset form
      setCurrentStep(1);

      setFormData({
        nama: "",
        kategori: "",
        targetTotal: "",
        tanggal: "",
        frekuensi: "Mingguan",
        anggota: [],
        agreed: false,
      });

      // Tampilkan daftar
      setView("list");

      alert("Berhasil! Tabungan berhasil disimpan ke database.");
    } catch (error) {
      console.error("Gagal menyimpan data ke backend:", error);

      const message =
        error.response?.data?.message ||
        "Gagal menyimpan data ke database. Cek koneksi backend.";

      alert(message);
    }
  };

  // ========================================
  // EMPTY STATE
  // ========================================

  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center p-8 bg-white rounded-2xl shadow-sm border border-gray-100 w-full max-w-2xl mx-auto mt-10">
      <div className="w-48 h-48 mb-6 flex items-center justify-center bg-gray-50 rounded-full">
        <span className="text-6xl">🍯</span>
      </div>

      <h2 className="text-2xl font-bold text-gray-800 mb-2">
        Belum Ada Tabungan Bersama
      </h2>

      <p className="text-gray-500 text-center mb-8 max-w-md">
        Mulai menabung untuk tujuan bersama. Undang temanmu dan pantau
        progresnya bersama-sama.
      </p>

      <button
        onClick={() => setView("form")}
        className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center"
      >
        <span className="mr-2">+</span>
        Buat Tabungan Bersama
      </button>
    </div>
  );

  // ========================================
  // STEP INDICATOR
  // ========================================

  const renderStepIndicator = () => {
    const steps = [
      "Detail Tabungan",
      "Target & Waktu",
      "Undang Anggota",
      "Konfirmasi",
    ];

    return (
      <div className="flex items-center justify-between w-full max-w-3xl mx-auto mb-10 px-4">
        {steps.map((step, index) => {
          const stepNum = index + 1;

          const isActive = stepNum === currentStep;

          const isCompleted = stepNum < currentStep;

          return (
            <div
              key={stepNum}
              className="flex flex-col items-center relative z-10 w-1/4"
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mb-2 transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : isCompleted
                      ? "bg-green-500 text-white"
                      : "bg-gray-200 text-gray-500"
                }`}
              >
                {isCompleted ? "✓" : stepNum}
              </div>

              <span
                className={`text-xs font-medium ${
                  isActive || isCompleted ? "text-gray-800" : "text-gray-400"
                }`}
              >
                {step}
              </span>

              {index < steps.length - 1 && (
                <div
                  className={`absolute top-4 left-[60%] w-full h-[2px] -z-10 ${
                    isCompleted ? "bg-blue-600" : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // ========================================
  // FORM CONTENT
  // ========================================

  const renderFormContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nama Tabungan
              </label>

              <input
                type="text"
                placeholder="Contoh: Liburan Bali 2027"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={formData.nama}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    nama: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pilih Kategori
              </label>

              <div className="grid grid-cols-2 gap-4">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() =>
                      setFormData({
                        ...formData,
                        kategori: cat.id,
                      })
                    }
                    className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all ${
                      formData.kategori === cat.id
                        ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                        : "border-gray-200 hover:border-blue-300"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg ${cat.bg} ${cat.color} flex items-center justify-center text-xl mr-3`}
                    >
                      {cat.icon}
                    </div>

                    <span className="font-medium text-gray-800 flex-1">
                      {cat.name}
                    </span>

                    {formData.kategori === cat.id && (
                      <span className="text-blue-500">✓</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Saldo Total
              </label>

              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500 font-medium">
                  Rp
                </span>

                <input
                  type="number"
                  placeholder="10000000"
                  className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.targetTotal}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      targetTotal: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Tanggal Tercapai
              </label>

              <input
                type="date"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={formData.tanggal}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tanggal: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Frekuensi Menabung
              </label>

              <div className="flex space-x-3">
                {["Harian", "Mingguan", "Bulanan"].map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        frekuensi: freq,
                      })
                    }
                    className={`flex-1 py-3 border rounded-lg font-medium transition-colors ${
                      formData.frekuensi === freq
                        ? "border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                Undang via Email
              </label>

              <div className="flex space-x-2">
                <input
                  type="email"
                  placeholder="Contoh: budi@email.com"
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />

                <button
                  type="button"
                  onClick={handleInvite}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700"
                >
                  Kirim Undangan
                </button>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-800 mb-3">
                Anggota ({formData.anggota.length + 1}
                /5)
              </label>

              <div className="border border-gray-200 rounded-xl divide-y divide-gray-100">
                <div className="p-4 flex items-center justify-between bg-gray-50 rounded-t-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      👤
                    </div>

                    <div>
                      <p className="font-medium text-gray-800">Anda</p>
                      <p className="text-xs text-gray-500">Pemilik Tabungan</p>
                    </div>
                  </div>

                  <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-3 py-1 rounded-full">
                    Pemilik
                  </span>
                </div>

                {formData.anggota.map((email, idx) => (
                  <div
                    key={`${email}-${idx}`}
                    className="p-4 flex items-center justify-between bg-white"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-bold">
                        {email.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <p className="font-medium text-gray-800">{email}</p>

                        <p className="text-xs text-yellow-600">
                          Menunggu Persetujuan
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeInvite(email)}
                      className="text-xs font-medium text-red-500 hover:text-red-700"
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="font-bold text-gray-800 text-lg mb-4">
              Tinjau Detail Tabungan
            </h3>

            <div className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm">
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-gray-50">
                  <span className="text-gray-600 text-sm">Nama Tabungan</span>

                  <span className="font-bold text-gray-800">
                    {formData.nama || "-"}
                  </span>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-gray-50">
                  <span className="text-gray-600 text-sm">Target Total</span>

                  <span className="font-bold text-gray-800">
                    Rp {formatCurrency(formData.targetTotal)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-3 mt-6 bg-blue-50 p-4 rounded-lg">
              <input
                type="checkbox"
                id="tnc"
                className="mt-1 w-4 h-4 text-blue-600 rounded border-gray-300"
                checked={formData.agreed}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    agreed: e.target.checked,
                  })
                }
              />

              <label
                htmlFor="tnc"
                className="text-sm text-gray-700 leading-relaxed"
              >
                Saya menyetujui syarat dan ketentuan pembuatan tabungan bersama.
              </label>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50 items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Tabungan Bersama
            </h1>

            <p className="text-gray-600">
              Kelola tabungan bersama teman dan keluarga
            </p>
          </div>

          <div className="flex items-center space-x-4">
            {view !== "form" && (
              <button
                onClick={() => setView("form")}
                className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-lg font-medium flex items-center transition-colors duration-200"
              >
                <span className="mr-2">+</span>
                Buat Tabungan
              </button>
            )}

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

        {/* Konten Dinamis */}
        {view === "list" && (
          <DaftarTabungan
            daftarTabungan={daftarTabungan}
            totalSaldoTabungan={totalSaldoTabungan}
          />
        )}

        {view === "empty" && renderEmptyState()}

        {view === "form" && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 w-full max-w-4xl mx-auto overflow-hidden mt-4">
            <div className="flex items-center p-6 border-b border-gray-100">
              <button
                onClick={handlePrev}
                className="p-2 hover:bg-gray-100 rounded-full mr-4 transition-colors"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>

              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Buat Tabungan Bersama Baru
                </h2>

                <p className="text-sm text-gray-500">Langkah {currentStep}</p>
              </div>
            </div>

            <div className="p-8">
              {renderStepIndicator()}

              <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm max-w-2xl mx-auto">
                {renderFormContent()}

                <div className="mt-10 pt-6 border-t border-gray-100 flex space-x-4">
                  <button
                    onClick={handlePrev}
                    className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                  >
                    Batal
                  </button>

                  <button
                    onClick={currentStep === 4 ? handleSimpan : handleNext}
                    className={`flex-1 py-3 rounded-lg font-medium text-white transition-colors ${
                      currentStep === 4 && !formData.agreed
                        ? "bg-blue-300"
                        : "bg-blue-600"
                    }`}
                    disabled={currentStep === 4 && !formData.agreed}
                  >
                    {currentStep === 4 ? "Simpan" : "Lanjut"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default TabunganBersama;
