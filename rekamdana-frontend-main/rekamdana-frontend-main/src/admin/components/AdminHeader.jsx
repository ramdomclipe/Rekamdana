import React, { useState, useEffect, useRef } from "react";
import {
  Bell,
  Menu,
  PlusCircle,
  UserPlus,
  CheckCheck,
  ArrowRight,
  Clock,
} from "lucide-react";
import api from "../../api/api";

const AdminHeader = ({
  activeTab,
  setIsMobileMenuOpen,
  onProfileClick,
  onNavigateTab,
}) => {
  const [loggedInUser, setLoggedInUser] = useState({});
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [activities, setActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const [lastReadTime, setLastReadTime] = useState(0);

  const notificationRef = useRef(null);

  // Sync user profile from localStorage & event listener
  useEffect(() => {
    const loadUser = () => {
      setLoggedInUser(JSON.parse(localStorage.getItem("user") || "{}"));
    };

    loadUser(); // Initial load
    window.addEventListener("storage", loadUser);

    return () => {
      window.removeEventListener("storage", loadUser);
    };
  }, []);

  // Format relative time (misal "5 mnt lalu", "Kemarin", "07 Okt 2026")
  const formatRelativeTime = (timestamp) => {
    if (!timestamp) return "-";
    const now = Date.now();
    const diffInSeconds = Math.floor((now - timestamp) / 1000);

    if (diffInSeconds < 60) return "Baru saja";
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes} mnt lalu`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} jam lalu`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} hari lalu`;

    return new Date(timestamp).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Fetch recent activities for notification dropdown
  const fetchActivities = async () => {
    try {
      setLoadingActivities(true);
      const [groupsRes, usersRes] = await Promise.all([
        api.get("/admin/savings/groups").catch(() => ({ data: { groups: [] } })),
        api.get("/admin/users").catch(() => ({ data: { users: [] } })),
      ]);

      const groups = groupsRes.data.groups || [];
      const users = usersRes.data.users || [];

      // Map group creations
      const groupActivities = groups.map((g) => ({
        id: `group-${g.id}`,
        type: "create_group",
        title: "Membuat Kelompok Baru",
        user: g.creator_username || "Sistem",
        group: `Grup: ${g.name}`,
        timestamp: new Date(g.created_at).getTime(),
        iconBg: "bg-blue-100 text-blue-600",
      }));

      // Map user registrations
      const userActivities = users.map((u) => ({
        id: `user-${u.id}`,
        type: "join",
        title: "Pendaftaran Pengguna",
        user: u.username || "Sistem",
        group: "Grup: Registrasi Baru",
        timestamp: new Date(u.created_at).getTime(),
        iconBg: "bg-amber-100 text-amber-600",
      }));

      const combined = [...groupActivities, ...userActivities]
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 8);

      setActivities(combined);

      // Cek status unread dari localStorage
      const savedLastRead = Number(
        localStorage.getItem("admin_notifications_last_read") || 0,
      );
      setLastReadTime(savedLastRead);

      if (combined.length > 0) {
        const latestTimestamp = combined[0].timestamp;
        if (!savedLastRead || latestTimestamp > savedLastRead) {
          setHasUnread(true);
        } else {
          setHasUnread(false);
        }
      }
    } catch (err) {
      console.error("Gagal mengambil aktivitas notifikasi:", err);
    } finally {
      setLoadingActivities(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleToggleNotification = () => {
    if (!isNotificationOpen) {
      // Membuka dropdown -> hapus titik merah & update waktu terakhir dibaca
      setIsNotificationOpen(true);
      setHasUnread(false);
      const now = Date.now();
      setLastReadTime(now);
      localStorage.setItem("admin_notifications_last_read", now.toString());
    } else {
      setIsNotificationOpen(false);
    }
  };

  const handleMarkAllAsRead = (e) => {
    e.stopPropagation();
    setHasUnread(false);
    const now = Date.now();
    setLastReadTime(now);
    localStorage.setItem("admin_notifications_last_read", now.toString());
  };

  const getTabTitle = (tab) => {
    switch (tab) {
      case "dashboard":
        return "Admin Dashboard";
      case "users":
        return "Kelola Pengguna";
      case "groups":
        return "Grup Tabungan";
      case "settings":
        return "Pengaturan Sistem";
      case "profile":
        return "Profil Saya";
      default:
        return "Admin Dashboard";
    }
  };

  const getTabDescription = (tab) => {
    switch (tab) {
      case "dashboard":
        return "Ringkasan statistik dan aktivitas terbaru aplikasi.";
      case "users":
        return "Kelola data, status, dan akses pengguna aplikasi.";
      case "groups":
        return "Pantau dan kelola grup tabungan pengguna.";
      case "settings":
        return "Atur konfigurasi dan preferensi sistem aplikasi.";
      case "profile":
        return "Lihat dan perbarui informasi profil administrator.";
      default:
        return "Ringkasan statistik dan aktivitas terbaru aplikasi.";
    }
  };

  const avatarUrl =
    loggedInUser.image ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(loggedInUser.username || "Admin")}&background=random`;
  const roleDisplay = loggedInUser.role === "admin" ? "System Admin" : "User";

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-6 py-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <button
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <Menu className="w-6 h-6" />
        </button>

        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-slate-900 leading-tight">
            {getTabTitle(activeTab)}
          </h2>
          <p className="text-xs lg:text-sm text-slate-500 mt-0.5">
            {getTabDescription(activeTab)}
          </p>
        </div>
      </div>

      {/* Right Header Controls */}
      <div className="flex items-center gap-4">
        {/* Notification Bell with Dropdown */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={handleToggleNotification}
            className={`relative p-2.5 rounded-full transition-all cursor-pointer ${
              isNotificationOpen
                ? "bg-blue-50 text-[#3B82F6] ring-2 ring-blue-500/20"
                : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            }`}
            title="Aktivitas Sistem"
          >
            <Bell className="w-5 h-5" />
            {hasUnread && (
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
            )}
          </button>

          {/* Dropdown Popover */}
          {isNotificationOpen && (
            <div className="absolute right-0 top-full mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200/80 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              {/* Header */}
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-sm">
                    Aktivitas Sistem
                  </h3>
                  <span className="text-[11px] font-semibold bg-blue-100 text-[#3B82F6] px-2 py-0.5 rounded-full">
                    {activities.length} Terbaru
                  </span>
                </div>
                <button
                  onClick={handleMarkAllAsRead}
                  className="text-xs text-slate-400 hover:text-blue-600 transition-colors flex items-center gap-1 font-medium cursor-pointer"
                  title="Tandai semua sudah dibaca"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Tandai dibaca
                </button>
              </div>

              {/* List of Activities */}
              <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
                {loadingActivities ? (
                  <div className="p-8 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <span>Memuat aktivitas sistem...</span>
                  </div>
                ) : activities.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs">
                    Belum ada aktivitas terbaru.
                  </div>
                ) : (
                  activities.map((item) => {
                    const isNew =
                      lastReadTime && item.timestamp > lastReadTime;
                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          setIsNotificationOpen(false);
                          if (onNavigateTab) {
                            if (item.type === "join") onNavigateTab("users");
                            else if (item.type === "create_group")
                              onNavigateTab("groups");
                          }
                        }}
                        className={`p-4 flex items-start gap-3.5 hover:bg-slate-50 transition-colors cursor-pointer ${
                          isNew ? "bg-blue-50/30" : ""
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${item.iconBg}`}
                        >
                          {item.type === "create_group" ? (
                            <PlusCircle className="w-4 h-4" />
                          ) : (
                            <UserPlus className="w-4 h-4" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {item.title}
                            </p>
                            <span className="text-[10px] text-slate-400 flex items-center gap-1 whitespace-nowrap">
                              <Clock className="w-3 h-3" />
                              {formatRelativeTime(item.timestamp)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 truncate">
                            <span className="font-semibold text-slate-800">
                              {item.user}
                            </span>{" "}
                            • {item.group}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              <div className="p-3 bg-slate-50/80 border-t border-slate-100 text-center">
                <button
                  onClick={() => {
                    setIsNotificationOpen(false);
                    if (onNavigateTab) onNavigateTab("dashboard");
                  }}
                  className="text-xs font-semibold text-[#3B82F6] hover:text-blue-700 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  Lihat Semua di Dashboard
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar Badge */}
        <div
          onClick={() => onProfileClick && onProfileClick()}
          className="flex items-center gap-3 pl-2 border-l border-slate-200 cursor-pointer hover:bg-slate-50 p-1.5 rounded-xl transition-colors"
        >
          <img
            src={avatarUrl}
            alt="Admin Avatar"
            className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500/20"
          />
          <div className="hidden sm:block text-left">
            <p className="text-sm font-bold text-slate-900 leading-tight">
              {loggedInUser.username || "Admin Utama"}
            </p>
            <p className="text-xs text-slate-400 font-medium">{roleDisplay}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
