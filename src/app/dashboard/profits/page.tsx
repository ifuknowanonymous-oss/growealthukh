"use client";

import { useEffect, useState } from "react";

type Profit = {
  id: string;
  date: string;
  planName: string;
  amount: number;
  status: string;
};

export default function ProfitHistoryPage() {
  const [profits, setProfits] = useState<Profit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch("/api/profits", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setProfits(Array.isArray(data) ? data : []);
      })
      .catch(() => setProfits([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-2">Profit History</h2>
      <p className="text-gray-400 mb-8">
        Track your daily & weekly earnings
      </p>

      {loading ? (
        <div className="text-gray-400">Loading...</div>
      ) : (
        <div className="bg-[#0B0F19] rounded-xl border border-white/10 overflow-hidden">
          {profits.length === 0 ? (
            <div className="p-6 sm:p-8 text-center text-gray-400 text-sm sm:text-base">
              No profit history yet. Invest in a plan to start earning.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[280px]">
                <thead className="bg-black/40">
                  <tr>
                    <th className="text-left px-3 sm:px-6 py-3 sm:py-4 text-gray-400 text-sm">Date</th>
                    <th className="text-left px-3 sm:px-6 py-3 sm:py-4 text-gray-400 text-sm">Plan</th>
                    <th className="text-left px-3 sm:px-6 py-3 sm:py-4 text-gray-400 text-sm">Profit</th>
                    <th className="text-left px-3 sm:px-6 py-3 sm:py-4 text-gray-400 text-sm">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {profits.map((item) => (
                    <tr key={item.id} className="border-t border-white/10 hover:bg-white/5">
                      <td className="px-3 sm:px-6 py-3 sm:py-4 text-sm">{new Date(item.date).toLocaleDateString()}</td>
                      <td className="px-3 sm:px-6 py-3 sm:py-4 text-sm">{item.planName}</td>
                      <td className="px-3 sm:px-6 py-3 sm:py-4 text-sm text-green-400">+${Number(item.amount).toFixed(2)}</td>
                      <td className="px-3 sm:px-6 py-3 sm:py-4">
                        <span className="bg-green-500/20 text-green-400 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm">{item.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
