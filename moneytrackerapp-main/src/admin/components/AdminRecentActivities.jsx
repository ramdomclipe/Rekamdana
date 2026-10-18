import React, { useState } from "react";
import { PlusCircle, UserPlus, MoreVertical } from "lucide-react";

const AdminRecentActivities = () => {
  const [activeActionMenu, setActiveActionMenu] = useState(null);

  const [recentActivities, setRecentActivities] = useState([]);

  React.useEffect(() => {
    const fetchActivities = async () => {
      try {
        const { default: api } = await import("../../api/api");

        // Fetch groups and users in parallel
        const [groupsRes, usersRes] = await Promise.all([
          api
            .get("/admin/savings/groups")
            .catch(() => ({ data: { groups: [] } })),
          api.get("/admin/users").catch(() => ({ data: { users: [] } })),
        ]);

        const groups = groupsRes.data.groups || [];
        const users = usersRes.data.users || [];

        // Map groups to activities
        const groupActivities = groups.map((g) => ({
          id: `group-${g.id}`,
          type: "create_group",
          title: "Membuat Kelompok Baru",
          icon: PlusCircle,
          iconBg: "bg-blue-100 text-blue-600",
          user: g.creator_username || "Sistem",
          group: g.name,
          time: new Date(g.created_at).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          timestamp: new Date(g.created_at).getTime(),
          status: "BERHASIL",
        }));

        // Map users to activities
        const userActivities = users.map((u) => ({
          id: `user-${u.id}`,
          type: "join",
          title: "Pendaftaran Pengguna",
          icon: UserPlus,
          iconBg: "bg-amber-100 text-amber-600",
          user: u.username || "Sistem",
          group: "Registrasi Baru",
          time: new Date(u.created_at).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          timestamp: new Date(u.created_at).getTime(),
          status: "BERHASIL",
        }));

        // Combine, sort by newest, and take top 5
        const combined = [...groupActivities, ...userActivities]
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 5);

        setRecentActivities(combined);
      } catch (err) {
        console.error("Gagal mengambil aktivitas terbaru", err);
      }
    };
    fetchActivities();
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-900">
          Aktivitas Sistem Terbaru
        </h3>
        <button className="text-xs font-bold text-[#3B82F6] hover:text-blue-700 transition-colors">
          Lihat Semua Log
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
              <th className="py-3.5 px-6">AKTIVITAS</th>
              <th className="py-3.5 px-6">USER / GRUP</th>
              <th className="py-3.5 px-6">WAKTU</th>
              <th className="py-3.5 px-6">STATUS</th>
              <th className="py-3.5 px-6 text-right">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {recentActivities.map((act) => {
              const Icon = act.icon;
              return (
                <tr
                  key={act.id}
                  className="hover:bg-slate-50/60 transition-colors"
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center ${act.iconBg}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-slate-900">
                        {act.title}
                      </span>
                    </div>
                  </td>

                  <td className="py-4 px-6">
                    <div>
                      <p className="font-bold text-slate-900">{act.user}</p>
                      <p className="text-xs text-slate-500 font-medium">
                        Grup: {act.group}
                      </p>
                    </div>
                  </td>

                  <td className="py-4 px-6 text-slate-500 text-xs font-medium">
                    {act.time}
                  </td>

                  <td className="py-4 px-6">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-600 tracking-wider">
                      {act.status}
                    </span>
                  </td>

                  <td className="py-4 px-6 text-right relative">
                    <button
                      onClick={() =>
                        setActiveActionMenu(
                          activeActionMenu === act.id ? null : act.id,
                        )
                      }
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {activeActionMenu === act.id && (
                      <div className="absolute right-6 top-12 w-40 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-20 text-left text-xs font-medium">
                        <button
                          onClick={() => setActiveActionMenu(null)}
                          className="w-full px-4 py-2 text-slate-700 hover:bg-slate-50 text-left"
                        >
                          Lihat Detail
                        </button>
                        <button
                          onClick={() => setActiveActionMenu(null)}
                          className="w-full px-4 py-2 text-slate-700 hover:bg-slate-50 text-left"
                        >
                          Export Audit Log
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminRecentActivities;
