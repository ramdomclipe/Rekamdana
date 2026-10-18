import React from "react";
import { useNavigate } from "react-router-dom";

const DaftarTabungan = ({ daftarTabungan, totalSaldoTabungan }) => {
  const navigate = useNavigate();

  // --- Utility Formatting ---
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID").format(amount || 0);
  };

  const hitungProgress = (terkumpul, target) => {
    if (!target || target === 0) return 0;
    const persentase = (terkumpul / target) * 100;
    return Math.min(Math.round(persentase), 100);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="bg-[#3B82F6] rounded-xl p-8 text-white shadow-md flex justify-between items-center relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-blue-100 text-sm font-medium mb-1">
            Total Saldo Tabungan Bersama
          </p>
          <h2 className="text-4xl font-bold tracking-tight">
            Rp {formatCurrency(totalSaldoTabungan)}
          </h2>
        </div>
        <div className="relative z-10 w-14 h-14 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
          <svg
            className="w-8 h-8 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
            />
          </svg>
        </div>
        <div className="absolute right-0 top-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-20 -mt-20"></div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-4">
          Daftar Tabungan
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {daftarTabungan.map((item) => {
            // PERBAIKAN: Menggunakan target_total sesuai dengan database
            const targetAmount = Number(item.target_total) || 0;
            const progress = hitungProgress(item.terkumpul, targetAmount);

            return (
              <div
                key={item.id}
                onClick={() => navigate(`/detail-tabungan?id=${item.id}`)}
                className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-10 h-10 ${item.iconBg || "bg-blue-100"} ${item.iconColor || "text-blue-500"} rounded-lg flex items-center justify-center text-xl`}
                    >
                      {item.icon || "💰"}
                    </div>
                    <h4 className="font-bold text-gray-800">{item.nama}</h4>
                  </div>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      item.status === "Aktif"
                        ? "bg-green-100 text-green-600"
                        : "bg-green-50 text-green-500"
                    }`}
                  >
                    {item.status || "Aktif"}
                  </span>
                </div>

                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-gray-500 font-medium">Progress</span>
                  <span className="text-blue-600 font-bold">{progress}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5 mb-5">
                  <div
                    className="bg-blue-500 h-2.5 rounded-full"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>

                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs text-gray-400 mb-1 font-medium">
                      Terkumpul
                    </p>
                    <p className="font-bold text-gray-800 text-sm">
                      Rp {formatCurrency(item.terkumpul)}
                      <span className="text-gray-400 font-normal">
                        {" "}
                        / Rp {formatCurrency(targetAmount)}
                      </span>
                    </p>
                  </div>
                  <div className="flex -space-x-2">
                    {item.members &&
                      item.members.map((imgUrl, idx) => (
                        <img
                          key={idx}
                          className="w-7 h-7 rounded-full border-2 border-white object-cover"
                          src={imgUrl}
                          alt="Member"
                        />
                      ))}
                    {item.extraMembers > 0 && (
                      <div className="w-7 h-7 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[10px] text-gray-600 font-bold">
                        +{item.extraMembers}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DaftarTabungan;
