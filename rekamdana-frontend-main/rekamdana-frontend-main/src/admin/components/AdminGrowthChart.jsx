import React from "react";
import { ChevronDown } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const AdminGrowthChart = ({ timeRange, setTimeRange, users = [] }) => {
  // Generate real growth data from users for the last 7 days
  const getDynamicGrowthData = () => {
    const data = [];
    const today = new Date();

    // Sort users by creation date ascending
    const sortedUsers = [...users].sort(
      (a, b) => new Date(a.rawCreatedAt) - new Date(b.rawCreatedAt),
    );

    // Generate last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      d.setHours(23, 59, 59, 999); // End of that day

      const dayName = d.toLocaleDateString("id-ID", { weekday: "short" }); // Sen, Sel, etc.

      // Count total users up to this day
      const cumulativeUsers = sortedUsers.filter(
        (u) => new Date(u.rawCreatedAt) <= d,
      ).length;

      data.push({
        day: dayName,
        users: cumulativeUsers,
      });
    }

    return data;
  };

  const growthData = getDynamicGrowthData();

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl text-xs">
          <p className="font-semibold">{label}</p>
          <p className="text-blue-300 font-bold mt-1">
            {payload[0].value.toLocaleString("id-ID")} Pengguna
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-bold text-slate-900">
          Pertumbuhan Pengguna
        </h3>

        <div className="relative">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium py-1.5 px-3 pr-8 rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="1 Bulan Terakhir">1 Bulan Terakhir</option>
            <option value="3 Bulan Terakhir">3 Bulan Terakhir</option>
            <option value="1 Tahun Terakhir">1 Tahun Terakhir</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={growthData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#F1F5F9"
            />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 12 }}
              domain={[0, "auto"]}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="users"
              stroke="#3B82F6"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorUsers)"
              dot={{
                fill: "#3B82F6",
                r: 4,
                strokeWidth: 2,
                stroke: "#FFFFFF",
              }}
              activeDot={{
                r: 6,
                fill: "#3B82F6",
                stroke: "#FFFFFF",
                strokeWidth: 3,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AdminGrowthChart;
