"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";

// Prevent static generation - this page uses client-side hooks
export const dynamic = 'force-dynamic';

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  blockedUsers: number;
  totalDeposits: number;
  totalWithdrawals: number;
  pendingDeposits: number;
  pendingWithdrawals: number;
  totalBalance: number;
  totalInvestments: number;
  approvedDeposits: number;
  totalDepositAmount: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeUsers: 0,
    blockedUsers: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    pendingDeposits: 0,
    pendingWithdrawals: 0,
    totalBalance: 0,
    totalInvestments: 0,
    approvedDeposits: 0,
    totalDepositAmount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [triggeringProfits, setTriggeringProfits] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const isAdmin = localStorage.getItem("isAdmin");

    if (!token || !isAdmin) {
      router.push("/admin/login");
      return;
    }

    fetchStats();
  }, []);

  const fetchStats = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch("/api/admin/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 403 || res.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("isAdmin");
    toast.success("Logged out successfully");
    router.push("/admin/login");
  };

  const handleTriggerProfits = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setTriggeringProfits(true);
    try {
      const res = await fetch("/api/admin/trigger-profits", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "Profits distributed successfully!");
        fetchStats(); // Refresh stats
      } else {
        toast.error(data.error || "Failed to trigger profits");
      }
    } catch (error) {
      console.error("Error triggering profits:", error);
      toast.error("Error triggering profits");
    } finally {
      setTriggeringProfits(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e27]">
      {/* Header */}
      <header className="bg-[#0B0F19] border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-4 flex justify-between items-center gap-2 sm:gap-4">
          <div>
            <h1 className="text-lg sm:text-2xl font-bold text-white">GroWealth Admin</h1>
            <p className="text-gray-400 text-xs sm:text-sm hidden sm:block">Dashboard</p>
          </div>
          <div className="flex gap-2 sm:gap-3 flex-wrap justify-end">
            <button
              onClick={handleTriggerProfits}
              disabled={triggeringProfits}
              className="px-2 sm:px-4 py-2 text-xs sm:text-sm rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500 hover:text-white transition disabled:opacity-50 whitespace-nowrap"
            >
              {triggeringProfits ? "Distributing..." : "Trigger Profits"}
            </button>
            <button
              onClick={handleLogout}
              className="px-2 sm:px-4 py-2 text-xs sm:text-sm rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition whitespace-nowrap"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-12">
        {/* Primary Stats Grid */}
        <h2 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6">Platform Statistics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-8 sm:mb-12">
          <div className="bg-[#0B0F19] p-4 sm:p-6 rounded-xl border border-white/10">
            <p className="text-gray-400 text-xs sm:text-sm">Total Users</p>
            <h3 className="text-2xl sm:text-3xl font-bold text-white mt-2">
              {stats.totalUsers}
            </h3>
            <p className="text-xs text-green-400 mt-2">
              {stats.activeUsers} Active
            </p>
          </div>

          <div className="bg-[#0B0F19] p-6 rounded-xl border border-white/10">
            <p className="text-gray-400 text-sm">Total Deposits</p>
            <h3 className="text-3xl font-bold text-green-400 mt-2">
              ${stats.totalDepositAmount}
            </h3>
            <p className="text-xs text-gray-400 mt-2">
              {stats.totalDeposits} Transactions
            </p>
          </div>

          <div className="bg-[#0B0F19] p-6 rounded-xl border border-white/10">
            <p className="text-gray-400 text-sm">Total Investments</p>
            <h3 className="text-3xl font-bold text-cyan-400 mt-2">
              ${stats.totalInvestments}
            </h3>
            <p className="text-xs text-gray-400 mt-2">
              All invested amounts
            </p>
          </div>

          <div className="bg-[#0B0F19] p-6 rounded-xl border border-white/10">
            <p className="text-gray-400 text-sm">Total User Balance</p>
            <h3 className="text-3xl font-bold text-white mt-2">
              ${stats.totalBalance}
            </h3>
            <p className="text-xs text-gray-400 mt-2">
              Wallet balance sum
            </p>
          </div>

          <div className="bg-[#0B0F19] p-6 rounded-xl border border-white/10">
            <p className="text-gray-400 text-sm">Available Balance</p>
            <h3 className="text-3xl font-bold text-green-400 mt-2">
              ${Math.max(0, stats.totalBalance - stats.totalInvestments)}
            </h3>
            <p className="text-xs text-gray-400 mt-2">
              Balance minus investments
            </p>
          </div>
        </div>

        {/* Transaction Stats */}
        <h2 className="text-xl font-bold text-white mb-6">Transaction Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          <div className="bg-[#0B0F19] p-6 rounded-xl border border-white/10">
            <p className="text-yellow-400 text-sm">Pending Deposits</p>
            <h3 className="text-3xl font-bold text-yellow-400 mt-2">
              {stats.pendingDeposits}
            </h3>
          </div>

          <div className="bg-[#0B0F19] p-6 rounded-xl border border-white/10">
            <p className="text-yellow-400 text-sm">Pending Withdrawals</p>
            <h3 className="text-3xl font-bold text-yellow-400 mt-2">
              {stats.pendingWithdrawals}
            </h3>
          </div>

          <div className="bg-[#0B0F19] p-6 rounded-xl border border-white/10">
            <p className="text-gray-400 text-sm">Total Withdrawals</p>
            <h3 className="text-3xl font-bold text-white mt-2">
              {stats.totalWithdrawals}
            </h3>
          </div>
        </div>

        {/* Quick Actions */}
        <h2 className="text-xl font-bold text-white mb-6">Quick Actions</h2>
        <section>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/admin/deposits"
              className="bg-[#0B0F19] border border-white/10 p-6 rounded-xl hover:border-cyan-400 transition cursor-pointer"
            >
              <div className="text-4xl mb-3">💰</div>
              <h3 className="font-semibold text-white mb-2">Manage Deposits</h3>
              <p className="text-gray-400 text-sm">
                Review and approve deposit requests
              </p>
            </Link>

            <Link
              href="/admin/withdrawals"
              className="bg-[#0B0F19] border border-white/10 p-6 rounded-xl hover:border-cyan-400 transition cursor-pointer"
            >
              <div className="text-4xl mb-3">🔄</div>
              <h3 className="font-semibold text-white mb-2">Manage Withdrawals</h3>
              <p className="text-gray-400 text-sm">
                Review and approve withdrawal requests
              </p>
            </Link>

            <Link
              href="/admin/users"
              className="bg-[#0B0F19] border border-white/10 p-6 rounded-xl hover:border-cyan-400 transition cursor-pointer"
            >
              <div className="text-4xl mb-3">👥</div>
              <h3 className="font-semibold text-white mb-2">Manage Users</h3>
              <p className="text-gray-400 text-sm">
                View all users and their details
              </p>
            </Link>

            <Link
              href="/admin/plans"
              className="bg-[#0B0F19] border border-white/10 p-6 rounded-xl hover:border-cyan-400 transition cursor-pointer"
            >
              <div className="text-4xl mb-3">📈</div>
              <h3 className="font-semibold text-white mb-2">Manage Plans</h3>
              <p className="text-gray-400 text-sm">
                Create and modify investment plans
              </p>
            </Link>

            <Link
              href="/admin/payment-methods"
              className="bg-[#0B0F19] border border-white/10 p-6 rounded-xl hover:border-green-400 transition cursor-pointer"
            >
              <div className="text-4xl mb-3">💳</div>
              <h3 className="font-semibold text-white mb-2">Manage Payment Methods</h3>
              <p className="text-gray-400 text-sm">
                Configure USDT, BTC, PayPal, and more
              </p>
            </Link>

            <Link
              href="/admin/referrals"
              className="bg-[#0B0F19] border border-white/10 p-6 rounded-xl hover:border-yellow-400 transition cursor-pointer"
            >
              <div className="text-4xl mb-3">🔗</div>
              <h3 className="font-semibold text-white mb-2">Referral Management</h3>
              <p className="text-gray-400 text-sm">
                View all referral relationships and earnings
              </p>
            </Link>

            <Link
              href="/admin/settings"
              className="bg-[#0B0F19] border border-white/10 p-6 rounded-xl hover:border-cyan-400 transition cursor-pointer"
            >
              <div className="text-4xl mb-3">⚙️</div>
              <h3 className="font-semibold text-white mb-2">Settings</h3>
              <p className="text-gray-400 text-sm">
                Manage admin users and settings
              </p>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
