import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

const AdminDistributionChart = ({ users = [] }) => {
  // Hitung jumlah Admin vs Anggota
  const adminCount = users.filter(
    (u) => u.role === "admin" || u.role === "ADMIN",
  ).length;
  const anggotaCount = users.filter(
    (u) => u.role !== "admin" && u.role !== "ADMIN",
  ).length;

  const total = adminCount + anggotaCount;
  const adminPercent = total > 0 ? Math.round((adminCount / total) * 100) : 0;
  const anggotaPercent = total > 0 ? 100 - adminPercent : 0;

  const distributionData = [
    { name: "Admin", value: adminPercent, color: "#3B82F6" },
    { name: "Anggota", value: anggotaPercent, color: "#10B981" },
  ];

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
      <h3 className="text-base font-bold text-slate-900 mb-2">
        Distribusi Peran Pengguna
      </h3>

      <div className="h-56 w-full flex items-center justify-center relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={distributionData}
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={88}
              paddingAngle={3}
              dataKey="value"
            >
              {distributionData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  stroke="transparent"
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(val, name) => [`${val}%`, name]}
              contentStyle={{
                backgroundColor: "#0F172A",
                borderRadius: "8px",
                border: "none",
                color: "#FFF",
                fontSize: "12px",
              }}
              itemStyle={{ color: "#FFF" }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Label inside Donut */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xl font-extrabold text-slate-900">100%</span>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
            Peran
          </span>
        </div>
      </div>

      {/* Legend below donut */}
      <div className="flex items-center justify-center gap-6 pt-4 border-t border-slate-100">
        {distributionData.map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs font-medium text-slate-600">
              {item.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDistributionChart;
