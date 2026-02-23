"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";

// Prevent static generation - uses client-side hooks
export const dynamic = 'force-dynamic';

type Withdrawal = {
  id: string;
  userId: {
    id: string;
    name: string;
    email: string;
    country: string;
    mobileNumber: string;
  };
  amount: number;
  walletAddress: string;
  status: string;
  createdAt: string;
  adminNotes?: string;
};

export default function AdminWithdrawals() {
  const router = useRouter();
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<Withdrawal | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const isAdmin = localStorage.getItem("isAdmin");

    if (!token || !isAdmin) {
      router.push("/admin/login");
      return;
    }

    fetchWithdrawals();
  }, []);

  const fetchWithdrawals = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch("/api/admin/withdrawals", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 403 || res.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setWithdrawals(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      toast.error("Failed to fetch withdrawals");
    } finally {
      setLoading(false);
    }
  };

  const approveWithdrawal = async () => {
    if (!selectedWithdrawal) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    setProcessingId(selectedWithdrawal.id);
    try {
      const res = await fetch("/api/admin/withdrawal/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          withdrawalId: selectedWithdrawal.id,
          status: "approved",
          adminNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to approve withdrawal");
        return;
      }

      toast.success("Withdrawal approved");
      setSelectedWithdrawal(null);
      setAdminNotes("");
      fetchWithdrawals();
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setProcessingId(null);
    }
  };

  const rejectWithdrawal = async () => {
    if (!selectedWithdrawal) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    setProcessingId(selectedWithdrawal.id);
    try {
      const res = await fetch("/api/admin/withdrawal/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          withdrawalId: selectedWithdrawal.id,
          status: "rejected",
          adminNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to reject withdrawal");
        return;
      }

      toast.success("Withdrawal rejected");
      setSelectedWithdrawal(null);
      setAdminNotes("");
      fetchWithdrawals();
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "text-yellow-400 bg-yellow-400/10";
      case "approved":
        return "text-green-400 bg-green-400/10";
      case "rejected":
        return "text-red-400 bg-red-400/10";
      default:
        return "text-gray-400 bg-gray-400/10";
    }
  };

  const filteredWithdrawals = withdrawals.filter((w) =>
    filter === "all" ? true : w.status === filter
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
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <Link href="/admin/dashboard" className="text-cyan-400 hover:underline text-sm mb-2">
              ← Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-white">Manage Withdrawals</h1>
          </div>
        </div>
      </header>

      {/* Modal */}
      {selectedWithdrawal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0B0F19] rounded-xl border border-white/10 max-w-md w-full p-6">
            <h3 className="text-xl font-semibold mb-4">Review Withdrawal Request</h3>

            <div className="space-y-3 mb-6 bg-white/5 p-4 rounded-lg">
              <p>
                <span className="text-gray-400">User:</span>{" "}
                <span className="font-semibold">{selectedWithdrawal.userId.name}</span>
              </p>
              <p>
                <span className="text-gray-400">Email:</span>{" "}
                <span className="font-semibold">{selectedWithdrawal.userId.email}</span>
              </p>
              <p>
                <span className="text-gray-400">Country:</span>{" "}
                <span className="font-semibold">{selectedWithdrawal.userId.country}</span>
              </p>
              <p>
                <span className="text-gray-400">Mobile:</span>{" "}
                <span className="font-semibold">{selectedWithdrawal.userId.mobileNumber}</span>
              </p>
              <p>
                <span className="text-gray-400">Amount:</span>{" "}
                <span className="font-semibold text-red-400">
                  ${selectedWithdrawal.amount}
                </span>
              </p>
              <p>
                <span className="text-gray-400">Wallet:</span>{" "}
                <span className="font-semibold text-xs break-all">
                  {selectedWithdrawal.walletAddress}
                </span>
              </p>
            </div>

            {selectedWithdrawal.status === "pending" && (
              <>
                <div className="mb-4">
                  <label className="text-gray-400 text-sm">Admin Notes</label>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Add notes..."
                    className="w-full mt-2 rounded-lg bg-white/5 px-4 py-2 outline-none text-sm border border-white/10"
                    rows={3}
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={approveWithdrawal}
                    disabled={processingId === selectedWithdrawal.id}
                    className="flex-1 rounded-lg bg-green-500 py-2 font-semibold text-white disabled:opacity-50 hover:bg-green-600 transition"
                  >
                    Approve
                  </button>
                  <button
                    onClick={rejectWithdrawal}
                    disabled={processingId === selectedWithdrawal.id}
                    className="flex-1 rounded-lg bg-red-500 py-2 font-semibold text-white disabled:opacity-50 hover:bg-red-600 transition"
                  >
                    Reject
                  </button>
                </div>
              </>
            )}

            <button
              onClick={() => {
                setSelectedWithdrawal(null);
                setAdminNotes("");
              }}
              className="w-full mt-3 rounded-lg bg-white/10 py-2 font-semibold hover:bg-white/20 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-6 flex gap-2">
          {(["all", "pending", "approved", "rejected"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filter === f
                  ? "bg-cyan-400 text-black"
                  : "bg-white/10 text-gray-300 hover:bg-white/20"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {filteredWithdrawals.length === 0 ? (
          <p className="text-gray-400">No withdrawals found</p>
        ) : (
          <div className="space-y-3">
            {filteredWithdrawals.map((withdrawal) => (
              <div
                key={withdrawal.id}
                className="bg-[#0B0F19] p-4 rounded-lg border border-white/10 cursor-pointer hover:border-white/20 transition"
                onClick={() => setSelectedWithdrawal(withdrawal)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-semibold">{withdrawal.userId.name}</p>
                    <p className="text-sm text-gray-400">{withdrawal.userId.email}</p>
                    <p className="text-sm mt-2">
                      <span className="text-red-400 font-semibold">${withdrawal.amount}</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(withdrawal.createdAt).toLocaleDateString()} at{" "}
                      {new Date(withdrawal.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm ${getStatusColor(withdrawal.status)}`}>
                    {withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
