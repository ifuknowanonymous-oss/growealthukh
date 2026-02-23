"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PlanTimer from "@/components/Common/PlanTimer";
import { Plan } from "@/lib/plans";

type Investment = {
  id: string;
  planName: string;
  amount: number;
  dailyProfit: number;
  duration: number;
  status: string;
  createdAt: string;
  lastProfitDate?: string | null;
  frequency?: "daily" | "weekly";
  profitEarned?: number;
};

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [investments, setInvestments] = useState<Investment[]>([]);

  // dashboard overview has no estimator (moved to Invest page)

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/";
      return;
    }

    (async () => {
      const [userRes, invRes] = await Promise.all([
        fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/investments", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (userRes.ok) setUser(await userRes.json());
      else window.location.href = "/";
      if (invRes.ok) setInvestments(await invRes.json());
    })();
  }, []);

  if (!user) return <div className="text-gray-400 text-center py-8">Loading...</div>;

  const totalInvested = investments.reduce((sum, i) => sum + (i.amount || 0), 0);
  // Use actual profit distributed (from backend), not estimated. First profit is paid only after the plan's first period.
  const totalProfitDistributed = user.totalProfit ?? investments.reduce((sum, i) => sum + (i.profitEarned ?? 0), 0);
  const availableBalance = user.balance ?? 0;

  return (
    <div>
      <h2 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6">Welcome to GroWealth 👋</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6 mb-8 sm:mb-10">
        <div className="bg-[#0B0F19] p-4 sm:p-6 rounded-xl border border-white/10">
          <p className="text-gray-400 text-xs sm:text-sm">Total Invested</p>
          <h3 className="text-xl sm:text-2xl font-bold mt-2">
            ${totalInvested.toLocaleString()}
          </h3>
        </div>
        <div className="bg-[#0B0F19] p-4 sm:p-6 rounded-xl border border-white/10">
          <p className="text-gray-400 text-xs sm:text-sm">Total Profit (earned)</p>
          <h3 className="text-xl sm:text-2xl font-bold mt-2 text-green-400">
            ${Number(totalProfitDistributed).toFixed(2)}
          </h3>
          <p className="text-xs text-gray-500 mt-1">Paid after each plan period</p>
        </div>
        <div className="bg-[#0B0F19] p-4 sm:p-6 rounded-xl border border-white/10">
          <p className="text-gray-400 text-xs sm:text-sm">Available Balance</p>
          <h3 className="text-xl sm:text-2xl font-bold mt-2">
            ${availableBalance.toLocaleString()}
          </h3>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <h3 className="text-lg sm:text-xl font-semibold">Active Plans</h3>
        <Link
          href="/dashboard/invest"
          className="w-full sm:w-auto bg-primary text-black px-4 py-2 rounded-lg font-medium hover:opacity-90 text-center text-sm sm:text-base"
        >
          Invest Now
        </Link>
      </div>

      {investments.length === 0 ? (
        <div className="bg-[#0B0F19] p-6 sm:p-8 rounded-xl border border-white/10 text-center text-gray-400">
          <p className="mb-4 text-sm sm:text-base">You have no active investments yet.</p>
          <Link
            href="/dashboard/invest"
            className="text-primary font-medium hover:underline text-sm sm:text-base"
          >
            Start your first investment →
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-6">
          {investments.map((inv) => (
            <div
              key={inv.id}
              className="bg-[#0B0F19] p-4 sm:p-6 rounded-xl border border-white/10"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <h4 className="text-base sm:text-lg font-semibold truncate">{inv.planName}</h4>
                  <p className="text-gray-400 text-xs sm:text-sm mt-1">
                    ${inv.amount?.toLocaleString()} • {inv.frequency === "weekly" ? `${inv.duration}w` : `${inv.duration}d`} • {inv.dailyProfit}% {inv.frequency === "weekly" ? "wk" : "day"}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-col items-start sm:items-end gap-2 w-full sm:w-auto">
                  <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs sm:text-sm whitespace-nowrap">
                    {inv.status || "active"}
                  </span>
                  <div className="text-xs sm:text-sm">
                    <PlanTimer lastProfitDate={inv.lastProfitDate} frequency={inv.frequency} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
