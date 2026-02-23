"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";

// Prevent static generation - uses client-side hooks
export const dynamic = 'force-dynamic';

type User = {
  id: string;
  name: string;
  email: string;
  country: string;
  mobileNumber: string;
  balance: number;
  isAdmin: boolean;
  isBlocked: boolean;
  totalInvestments: number;
  createdAt: string;
};

export default function AdminUsers() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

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

    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 403 || res.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setUsers(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleUserAction = async (userId: string, action: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setActionLoading(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, action }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Action completed successfully");
        await fetchUsers();
      } else {
        toast.error(data.message || "Action failed");
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setActionLoading(null);
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalBalance = users.reduce((sum, user) => sum + user.balance, 0);
  const totalInvestments = users.reduce((sum, user) => sum + user.totalInvestments, 0);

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
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <Link href="/admin/dashboard" className="text-cyan-400 hover:underline text-sm mb-2 inline-block">
              ← Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-white">Manage Users</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-[#0B0F19] p-4 rounded-xl border border-white/10">
            <p className="text-gray-400 text-sm">Total Users</p>
            <p className="text-2xl font-bold text-white mt-2">{users.length}</p>
          </div>
          <div className="bg-[#0B0F19] p-4 rounded-xl border border-white/10">
            <p className="text-gray-400 text-sm">Total Balance</p>
            <p className="text-2xl font-bold text-green-400 mt-2">${totalBalance}</p>
          </div>
          <div className="bg-[#0B0F19] p-4 rounded-xl border border-white/10">
            <p className="text-gray-400 text-sm">Total Investments</p>
            <p className="text-2xl font-bold text-cyan-400 mt-2">${totalInvestments}</p>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg bg-[#0B0F19] border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-white"
          />
        </div>

        {filteredUsers.length === 0 ? (
          <p className="text-gray-400">No users found</p>
        ) : (
          <div className="overflow-x-auto -mx-2 sm:mx-0">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-3 sm:px-4 text-gray-400 font-semibold">Name</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold">Email</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold">Country</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold">Balance</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold">Investments</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold">Status</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition">
                    <td className="py-3 px-4 text-white font-semibold">{user.name}</td>
                    <td className="py-3 px-4 text-gray-400">{user.email}</td>
                    <td className="py-3 px-4 text-gray-400">{user.country}</td>
                    <td className="py-3 px-4 text-green-400 font-semibold">${user.balance}</td>
                    <td className="py-3 px-4 text-cyan-400">${user.totalInvestments}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        {user.isAdmin && (
                          <span className="px-2 py-1 rounded-full text-xs bg-cyan-400/20 text-cyan-400">
                            Admin
                          </span>
                        )}
                        {user.isBlocked && (
                          <span className="px-2 py-1 rounded-full text-xs bg-red-400/20 text-red-400">
                            Blocked
                          </span>
                        )}
                        {!user.isBlocked && !user.isAdmin && (
                          <span className="px-2 py-1 rounded-full text-xs bg-green-400/20 text-green-400">
                            Active
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        {user.isBlocked ? (
                          <button
                            onClick={() => handleUserAction(user.id, "unblock")}
                            disabled={actionLoading === user.id}
                            className="min-h-[40px] px-3 py-2 text-xs sm:text-sm rounded bg-green-500/20 text-green-400 hover:bg-green-500/30 disabled:opacity-50 touch-manipulation"
                          >
                            {actionLoading === user.id ? "..." : "Unblock"}
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUserAction(user.id, "block")}
                            disabled={actionLoading === user.id}
                            className="min-h-[40px] px-3 py-2 text-xs sm:text-sm rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 disabled:opacity-50 touch-manipulation"
                          >
                            {actionLoading === user.id ? "..." : "Block"}
                          </button>
                        )}
                        {!user.isAdmin && (
                          <button
                            onClick={() => handleUserAction(user.id, "makeAdmin")}
                            disabled={actionLoading === user.id}
                            className="min-h-[40px] px-3 py-2 text-xs sm:text-sm rounded bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 disabled:opacity-50 touch-manipulation"
                          >
                            Make Admin
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
