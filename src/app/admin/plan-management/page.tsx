"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import { Icon } from "@iconify/react";
import PlanTimer from "@/components/Common/PlanTimer";

// Prevent static generation - uses client-side hooks
export const dynamic = 'force-dynamic';

interface Investment {
  id: string;
  userId: string;
  userName: string;
  planName: string;
  amount: number;
  dailyProfit: number;
  duration: number;
  daysCompleted: number;
  weeksCompleted?: number;
  profitEarned: number;
  status: string;
  isActive: boolean;
  startDate: string;
  lastProfitDate?: string | null;
  frequency?: "daily" | "weekly";
}

interface PlanStats {
  totalPlans: number;
  activePlans: number;
  pausedPlans: number;
  completedPlans: number;
  totalProfitDistributed: number;
}

export default function PlanManagement() {
  const router = useRouter();
  const [plans, setPlans] = useState<Investment[]>([]);
  const [stats, setStats] = useState<PlanStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchUser, setSearchUser] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const isAdmin = localStorage.getItem("isAdmin");

    if (!token || !isAdmin) {
      router.push("/admin/login");
      return;
    }

    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch("/api/admin/plan-management", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setPlans(data.plans);
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Error fetching plans:", error);
      toast.error("Failed to fetch plans");
    } finally {
      setLoading(false);
    }
  };

  const handlePlanAction = async (
    userId: string,
    investmentId: string,
    action: "pause" | "resume" | "cancel"
  ) => {
    if (!confirm(`Are you sure you want to ${action} this plan?`)) {
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch("/api/admin/plan-management", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId,
          investmentId,
          action,
          reason: `${action} by admin`,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(data.message);
        fetchPlans();
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      console.error("Error updating plan:", error);
      toast.error("Failed to update plan");
    }
  };

  const filteredPlans = plans.filter((plan) => {
    const matchesSearch =
      plan.userName.toLowerCase().includes(searchUser.toLowerCase()) ||
      plan.planName.toLowerCase().includes(searchUser.toLowerCase());
    const matchesStatus = filterStatus === "all" || plan.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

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
      <header className="bg-[#0B0F19] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/admin/dashboard" className="text-gray-400 hover:text-white">
              <Icon icon="tabler:arrow-left" className="text-24" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-white">Plan Management</h1>
              <p className="text-gray-400 text-sm">Manage user investment plans</p>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Section */}
      {stats && (
        <div className="bg-[#0B0F19] border-b border-white/10">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-[#1a1f3a] rounded-lg p-4 border border-white/10">
                <p className="text-gray-400 text-sm">Total Plans</p>
                <p className="text-2xl font-bold text-white">{stats.totalPlans}</p>
              </div>
              <div className="bg-[#1a1f3a] rounded-lg p-4 border border-white/10">
                <p className="text-gray-400 text-sm">Active</p>
                <p className="text-2xl font-bold text-green-400">{stats.activePlans}</p>
              </div>
              <div className="bg-[#1a1f3a] rounded-lg p-4 border border-white/10">
                <p className="text-gray-400 text-sm">Paused</p>
                <p className="text-2xl font-bold text-yellow-400">{stats.pausedPlans}</p>
              </div>
              <div className="bg-[#1a1f3a] rounded-lg p-4 border border-white/10">
                <p className="text-gray-400 text-sm">Completed</p>
                <p className="text-2xl font-bold text-blue-400">{stats.completedPlans}</p>
              </div>
              <div className="bg-[#1a1f3a] rounded-lg p-4 border border-white/10">
                <p className="text-gray-400 text-sm">Total Profit</p>
                <p className="text-2xl font-bold text-cyan-400">${stats.totalProfitDistributed}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Filters */}
        <div className="mb-8 flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Search by user name or plan..."
            value={searchUser}
            onChange={(e) => setSearchUser(e.target.value)}
            className="flex-1 px-4 py-2 rounded-lg bg-[#0B0F19] text-white placeholder-gray-400 border border-white/10 focus:border-cyan-400 outline-none"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 rounded-lg bg-[#0B0F19] text-white border border-white/10 focus:border-cyan-400 outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Plans Table */}
        <div className="bg-[#0B0F19] rounded-xl border border-white/10 overflow-hidden">
          {filteredPlans.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-400">No plans found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10 bg-[#1a1f3a]">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">User</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">Plan</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">Amount</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">Duration</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">Profit Earned</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPlans.map((plan) => (
                    <tr key={plan.id} className="border-b border-white/10 hover:bg-[#1a1f3a]/50 transition">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-white">{plan.userName}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-white">{plan.planName}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-cyan-400 font-semibold">${plan.amount}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-white">
                          {plan.frequency === "weekly" ? (
                            <>{plan.weeksCompleted || 0}/{plan.duration} weeks</>
                          ) : (
                            <>{plan.daysCompleted}/{plan.duration} days</>
                          )}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <PlanTimer
                          lastProfitDate={plan.lastProfitDate}
                          frequency={plan.frequency}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-green-400 font-semibold">${plan.profitEarned}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`text-xs font-semibold px-3 py-1 rounded-full ${
                            plan.status === "active"
                              ? "bg-green-400/20 text-green-400"
                              : plan.status === "paused"
                              ? "bg-yellow-400/20 text-yellow-400"
                              : plan.status === "completed"
                              ? "bg-blue-400/20 text-blue-400"
                              : "bg-gray-400/20 text-gray-400"
                          }`}
                        >
                          {plan.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {plan.status === "active" && (
                            <button
                              onClick={() =>
                                handlePlanAction(plan.userId, plan.id, "pause")
                              }
                              className="px-3 py-1 bg-yellow-400/20 text-yellow-400 rounded text-sm font-semibold hover:bg-yellow-400 hover:text-[#0B0F19] transition"
                            >
                              Pause
                            </button>
                          )}
                          {plan.status === "paused" && (
                            <button
                              onClick={() =>
                                handlePlanAction(plan.userId, plan.id, "resume")
                              }
                              className="px-3 py-1 bg-green-400/20 text-green-400 rounded text-sm font-semibold hover:bg-green-400 hover:text-[#0B0F19] transition"
                            >
                              Resume
                            </button>
                          )}
                          <button
                            onClick={() =>
                              handlePlanAction(plan.userId, plan.id, "cancel")
                            }
                            className="px-3 py-1 bg-red-500/20 text-red-400 rounded text-sm font-semibold hover:bg-red-500 hover:text-white transition"
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
