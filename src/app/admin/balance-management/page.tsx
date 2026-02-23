"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import { Icon } from "@iconify/react";

// Prevent static generation - uses client-side hooks
export const dynamic = 'force-dynamic';

interface User {
  id: string;
  name: string;
  email: string;
  balance: number;
  totalProfit: number;
  activePlans: number;
  isBlocked: boolean;
}

interface Investment {
  id: string;
  planName: string;
  amount: number;
  dailyProfit: number;
  duration: number;
  daysCompleted: number;
  profitEarned: number;
  status: string;
  isActive: boolean;
}

interface UserDetails extends User {
  investments: Investment[];
}

export default function BalanceManagement() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchEmail, setSearchEmail] = useState("");
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [balanceAction, setBalanceAction] = useState<"add" | "subtract">("add");
  const [balanceAmount, setBalanceAmount] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const isAdmin = localStorage.getItem("isAdmin");

    if (!token || !isAdmin) {
      router.push("/admin/login");
      return;
    }

    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : (data?.users ?? []));
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserDetails = async (userId: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(
        `/api/admin/balance-management?userId=${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        const data = await res.json();
        setSelectedUser(data);
      }
    } catch (error) {
      console.error("Error fetching user details:", error);
      toast.error("Failed to fetch user details");
    }
  };

  const handleUserSelect = (user: User) => {
    fetchUserDetails(user.id);
  };

  const handleUpdateBalance = async () => {
    if (!selectedUser || !balanceAmount) {
      toast.error("Please enter an amount");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch("/api/admin/balance-management", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: selectedUser.id,
          action: balanceAction,
          amount: parseFloat(balanceAmount),
          reason: `Admin ${balanceAction}ed balance`,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(data.message);
        setShowBalanceModal(false);
        setBalanceAmount("");
        fetchUserDetails(selectedUser.id);
        fetchUsers();
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      console.error("Error updating balance:", error);
      toast.error("Failed to update balance");
    }
  };

  const handleDeactivatePlan = async (investmentId: string) => {
    if (!selectedUser || !confirm("Are you sure you want to pause this plan?")) {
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
          userId: selectedUser.id,
          investmentId,
          action: "pause",
          reason: "Paused by admin",
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(data.message);
        fetchUserDetails(selectedUser.id);
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      console.error("Error deactivating plan:", error);
      toast.error("Failed to deactivate plan");
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      user.email.toLowerCase().includes(searchEmail.toLowerCase()) ||
      user.name.toLowerCase().includes(searchEmail.toLowerCase())
  );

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
              <h1 className="text-2xl font-bold text-white">Balance Management</h1>
              <p className="text-gray-400 text-sm">Manage user balances and investment plans</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Users List */}
          <div className="lg:col-span-1">
            <div className="bg-[#0B0F19] rounded-xl border border-white/10 p-6">
              <h2 className="text-xl font-bold text-white mb-4">Users</h2>
              <input
                type="text"
                placeholder="Search by email or name..."
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-[#1a1f3a] text-white placeholder-gray-400 border border-white/10 focus:border-cyan-400 outline-none mb-4"
              />

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredUsers.length === 0 ? (
                  <p className="text-gray-400 text-sm">No users found</p>
                ) : (
                  filteredUsers.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => handleUserSelect(user)}
                      className={`w-full text-left p-3 rounded-lg transition ${
                        selectedUser?.id === user.id
                          ? "bg-cyan-400/20 border border-cyan-400"
                          : "bg-[#1a1f3a] border border-white/10 hover:border-cyan-400"
                      }`}
                    >
                      <p className="font-semibold text-white text-sm">{user.name}</p>
                      <p className="text-gray-400 text-xs">{user.email}</p>
                      <p className="text-cyan-400 text-xs mt-1">${user.balance}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* User Details */}
          <div className="lg:col-span-2">
            {selectedUser ? (
              <div className="space-y-6">
                {/* User Info */}
                <div className="bg-[#0B0F19] rounded-xl border border-white/10 p-6">
                  <h2 className="text-xl font-bold text-white mb-4">User Details</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-400 text-sm">Name</p>
                      <p className="text-white font-semibold">{selectedUser.name}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Email</p>
                      <p className="text-white font-semibold">{selectedUser.email}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Current Balance</p>
                      <p className="text-cyan-400 font-semibold text-lg">${selectedUser.balance}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Total Profit</p>
                      <p className="text-green-400 font-semibold text-lg">${selectedUser.totalProfit}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Active Plans</p>
                      <p className="text-yellow-400 font-semibold text-lg">{selectedUser.activePlans}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Status</p>
                      <p className={selectedUser.isBlocked ? "text-red-400 font-semibold" : "text-green-400 font-semibold"}>
                        {selectedUser.isBlocked ? "Blocked" : "Active"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Balance Management */}
                <div className="bg-[#0B0F19] rounded-xl border border-white/10 p-6">
                  <h2 className="text-xl font-bold text-white mb-4">Balance Management</h2>
                  <button
                    onClick={() => setShowBalanceModal(true)}
                    className="w-full px-4 py-2 bg-cyan-400 text-[#0B0F19] rounded-lg font-semibold hover:bg-cyan-500 transition"
                  >
                    Add or Subtract Balance
                  </button>

                  {showBalanceModal && (
                    <div className="mt-4 p-4 bg-[#1a1f3a] rounded-lg border border-cyan-400">
                      <div className="space-y-4">
                        <div>
                          <label className="text-gray-400 text-sm">Action</label>
                          <select
                            value={balanceAction}
                            onChange={(e) => setBalanceAction(e.target.value as "add" | "subtract")}
                            className="w-full mt-1 px-4 py-2 rounded-lg bg-[#0B0F19] text-white border border-white/10 focus:border-cyan-400 outline-none"
                          >
                            <option value="add">Add Balance</option>
                            <option value="subtract">Subtract Balance</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-gray-400 text-sm">Amount ($)</label>
                          <input
                            type="number"
                            value={balanceAmount}
                            onChange={(e) => setBalanceAmount(e.target.value)}
                            placeholder="Enter amount"
                            className="w-full mt-1 px-4 py-2 rounded-lg bg-[#0B0F19] text-white placeholder-gray-400 border border-white/10 focus:border-cyan-400 outline-none"
                          />
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={handleUpdateBalance}
                            className="flex-1 px-4 py-2 bg-cyan-400 text-[#0B0F19] rounded-lg font-semibold hover:bg-cyan-500 transition"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => {
                              setShowBalanceModal(false);
                              setBalanceAmount("");
                            }}
                            className="flex-1 px-4 py-2 bg-red-500/20 text-red-400 rounded-lg font-semibold hover:bg-red-500 hover:text-white transition"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Investment Plans */}
                {selectedUser.investments.length > 0 && (
                  <div className="bg-[#0B0F19] rounded-xl border border-white/10 p-6">
                    <h2 className="text-xl font-bold text-white mb-4">Investment Plans</h2>
                    <div className="space-y-4">
                      {selectedUser.investments.map((inv) => (
                        <div key={inv.id} className="p-4 bg-[#1a1f3a] rounded-lg border border-white/10">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="font-semibold text-white">{inv.planName}</p>
                              <p className="text-gray-400 text-sm">Investment: ${inv.amount}</p>
                            </div>
                            <span
                              className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                inv.status === "active"
                                  ? "bg-green-400/20 text-green-400"
                                  : inv.status === "paused"
                                  ? "bg-yellow-400/20 text-yellow-400"
                                  : "bg-gray-400/20 text-gray-400"
                              }`}
                            >
                              {inv.status}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                            <div>
                              <p className="text-gray-400">Daily Profit</p>
                              <p className="text-cyan-400 font-semibold">${inv.dailyProfit}</p>
                            </div>
                            <div>
                              <p className="text-gray-400">Days Completed</p>
                              <p className="text-white font-semibold">{inv.daysCompleted}/{inv.duration}</p>
                            </div>
                            <div>
                              <p className="text-gray-400">Profit Earned</p>
                              <p className="text-green-400 font-semibold">${inv.profitEarned}</p>
                            </div>
                          </div>
                          {inv.isActive && inv.status === "active" && (
                            <button
                              onClick={() => handleDeactivatePlan(inv.id)}
                              className="w-full px-3 py-2 bg-red-500/20 text-red-400 rounded-lg text-sm font-semibold hover:bg-red-500 hover:text-white transition"
                            >
                              Pause Plan
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-[#0B0F19] rounded-xl border border-white/10 p-12 text-center">
                <p className="text-gray-400">Select a user to view and manage their details</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
