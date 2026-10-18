import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../../api/api";
import AdminSidebar from "../components/AdminSidebar";
import AdminHeader from "../components/AdminHeader";
import AdminStatsCards from "../components/AdminStatsCards";
import AdminGrowthChart from "../components/AdminGrowthChart";
import AdminDistributionChart from "../components/AdminDistributionChart";
import AdminRecentActivities from "../components/AdminRecentActivities";
import AdminUserManagement from "../components/AdminUserManagement";
import AdminUserDetail from "../components/AdminUserDetail";
import AdminGroupManagement from "../components/AdminGroupManagement";
import AdminSystemSettings from "../components/AdminSystemSettings";
import AdminProfile from "../components/AdminProfile";

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") || "dashboard",
  );
  const [timeRange, setTimeRange] = useState("1 Bulan Terakhir");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Sync tab jika URL berubah (misal tombol back/forward di browser)
  useEffect(() => {
    const tabFromUrl = searchParams.get("tab") || "dashboard";
    if (tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Users state shared across AdminUserManagement & AdminUserDetail
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get("/admin/users");
        const realUsers = res.data.users.map((u) => ({
          id: u.id,
          name: u.username || "User",
          email: u.email,
          status:
            u.status_mahasiswa === "Non-Aktif" ||
            u.status_mahasiswa === "Tidak Aktif"
              ? "Tidak Aktif"
              : "Aktif",
          joinDate: new Date(u.created_at).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          avatar:
            u.image ||
            "https://ui-avatars.com/api/?name=" +
              encodeURIComponent(u.username || "U") +
              "&background=random",
          phone: u.phone_number || "-",
          address: u.domisili || "-",
          birthDate: "-",
          totalSavings: "Rp " + Number(u.balance || 0).toLocaleString("id-ID"),
          groupsCount: Number(u.groups_count) || 0,
          groups: [],
          activities: [],
          growthData: [],
          rawCreatedAt: u.created_at,
          role: u.role,
        }));
        setUsers(realUsers);
      } catch (err) {
        console.error("Gagal mengambil data users:", err);
      }
    };
    if (activeTab === "users" || activeTab === "dashboard") {
      fetchUsers();
    }
  }, [activeTab]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  const handleTabChange = (tabId) => {
    setSelectedUser(null);
    setActiveTab(tabId);
    if (tabId === "dashboard") {
      setSearchParams({});
    } else {
      setSearchParams({ tab: tabId });
    }
  };

  // Status toggle handler
  const handleToggleStatus = async (id) => {
    try {
      const userToToggle = users.find((u) => u.id === id);
      if (!userToToggle) return;
      const isCurrentlyActive = userToToggle.status === "Aktif";
      const newUiStatus = isCurrentlyActive ? "Tidak Aktif" : "Aktif";
      const newDbStatus = isCurrentlyActive ? "Non-Aktif" : "Aktif";

      await api.put(`/admin/users/${id}`, { status_mahasiswa: newDbStatus });

      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, status: newUiStatus } : u)),
      );

      if (selectedUser?.id === id) {
        setSelectedUser((prev) => ({ ...prev, status: newUiStatus }));
      }
    } catch (err) {
      alert(
        "Gagal mengubah status: " +
          (err.response?.data?.message || err.message),
      );
    }
  };

  // User update handler (from edit profile modal)
  const handleUpdateUser = async (updatedUser) => {
    try {
      const dbStatus =
        updatedUser.status === "Tidak Aktif" ||
        updatedUser.status === "Non-Aktif"
          ? "Non-Aktif"
          : "Aktif";
      const uiStatus = dbStatus === "Non-Aktif" ? "Tidak Aktif" : "Aktif";
      const payload = {
        username: updatedUser.name,
        email: updatedUser.email,
        phone_number: updatedUser.phone,
        domisili: updatedUser.address,
        status_mahasiswa: dbStatus,
      };
      await api.put(`/admin/users/${updatedUser.id}`, payload);

      const cleanUser = { ...updatedUser, status: uiStatus };
      setUsers((prev) =>
        prev.map((u) => (u.id === updatedUser.id ? cleanUser : u)),
      );
      setSelectedUser(cleanUser);
      alert("Berhasil memperbarui data pengguna!");
    } catch (err) {
      alert(
        "Gagal memperbarui data: " +
          (err.response?.data?.message || err.message),
      );
    }
  };

  // User delete handler
  const handleDeleteUser = async (id) => {
    try {
      if (
        !window.confirm(
          "Apakah Anda yakin ingin menghapus pengguna ini secara permanen?",
        )
      )
        return;
      await api.delete(`/admin/users/${id}`);

      setUsers((prev) => prev.filter((u) => u.id !== id));
      setSelectedUser(null);
      alert("Berhasil menghapus pengguna!");
    } catch (err) {
      alert(
        "Gagal menghapus pengguna: " +
          (err.response?.data?.message || err.message),
      );
    }
  };

  // User reset password handler
  const handleResetPassword = async (id, newPassword) => {
    try {
      const res = await api.put(`/admin/users/${id}/reset-password`, {
        newPassword,
      });
      alert(
        `Berhasil mereset password pengguna!\nPassword baru: ${res.data.newPassword}`,
      );
    } catch (err) {
      alert(
        "Gagal mereset password: " +
          (err.response?.data?.message || err.message),
      );
    }
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-sans antialiased overflow-hidden">
      {/* Admin Modular Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        onLogout={handleLogout}
      />

      {/* Main Content View */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Admin Modular Header (hidden if viewing user detail page to match exact screenshot design) */}
        {!(activeTab === "users" && selectedUser) && (
          <AdminHeader
            activeTab={activeTab}
            setIsMobileMenuOpen={setIsMobileMenuOpen}
            onProfileClick={() => handleTabChange("profile")}
            onNavigateTab={handleTabChange}
          />
        )}

        {/* Content Tabs */}
        <main className="p-6 space-y-6 max-w-7xl mx-auto w-full">
          {activeTab === "dashboard" && (
            <>
              {/* Stats Cards Row */}
              <AdminStatsCards />

              {/* Charts Grid Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <AdminGrowthChart
                  timeRange={timeRange}
                  setTimeRange={setTimeRange}
                  users={users}
                />
                <AdminDistributionChart users={users} />
              </div>

              {/* Recent System Activities Row */}
              <AdminRecentActivities />
            </>
          )}

          {activeTab === "users" &&
            (selectedUser ? (
              <AdminUserDetail
                user={selectedUser}
                onBack={() => setSelectedUser(null)}
                onUpdateUser={handleUpdateUser}
                onDeleteUser={handleDeleteUser}
                onToggleStatus={handleToggleStatus}
                onResetPassword={handleResetPassword}
                onNavigateToGroups={() => handleTabChange("groups")}
              />
            ) : (
              <AdminUserManagement
                users={users}
                setUsers={setUsers}
                onSelectUser={async (u) => {
                  try {
                    const res = await api.get(`/admin/users/${u.id}`);
                    const detailedUser = res.data.user;
                    setSelectedUser({
                      ...u,
                      groups: detailedUser.groups || [],
                      activities: detailedUser.activities || [],
                      groupsCount: (detailedUser.groups || []).length,
                    });
                  } catch (err) {
                    console.error("Gagal memuat detail pengguna:", err);
                    setSelectedUser(u); // fallback
                  }
                }}
                onToggleStatus={handleToggleStatus}
              />
            ))}

          {activeTab === "groups" && <AdminGroupManagement />}

          {activeTab === "settings" && <AdminSystemSettings />}

          {activeTab === "profile" && <AdminProfile />}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
