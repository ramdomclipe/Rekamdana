import React, { useState, useEffect } from "react";
import { Users, UserCheck, FileText } from "lucide-react";
import api from "../../api/api";

const AdminStatsCards = () => {
  const [data, setData] = useState({
    users: { total_users: 0, total_regular_users: 0 },
    savings_groups: { total_groups: 0 },
    savings_transactions: { total_transactions: 0 },
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/admin/dashboard");
        setData(res.data);
      } catch (err) {
        console.error("Gagal mengambil statistik dashboard", err);
      }
    };
    fetchStats();
  }, []);
  const stats = [
    {
      id: 1,
      title: "Total Pengguna",
      value: data.users.total_users.toLocaleString("id-ID"),
      icon: Users,
      bgIcon: "bg-blue-50 text-blue-600",
      trendText: "Total akun terdaftar",
      trendIsUp: true,
    },
    {
      id: 2,
      title: "Pengguna Reguler",
      value: data.users.total_regular_users.toLocaleString("id-ID"),
      icon: UserCheck,
      bgIcon: "bg-emerald-50 text-emerald-600",
      trendText: "Pengguna non-admin",
      trendIsUp: true,
    },
    {
      id: 3,
      title: "Grup Tabungan",
      value: data.savings_groups.total_groups.toLocaleString("id-ID"),
      icon: Users,
      bgIcon: "bg-amber-50 text-amber-600",
      trendText: "Total grup dibuat",
      trendIsUp: true,
    },
    {
      id: 4,
      title: "Total Transaksi",
      value:
        data.savings_transactions.total_transactions.toLocaleString("id-ID"),
      icon: FileText,
      bgIcon: "bg-slate-100 text-slate-600",
      trendText: "Seluruh transaksi grup",
      trendIsUp: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {stats.map((item) => {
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
  );
};

export default AdminStatsCards;
