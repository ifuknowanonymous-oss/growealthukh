"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";

// Prevent static generation - uses client-side hooks
export const dynamic = 'force-dynamic';

type Deposit = {
  id: string;
  userId: string;
  user?: {
    name: string | null;
    email: string;
    country: string | null;
    mobileNumber: string | null;
  };
  amount: number;
  cryptoType?: string;
  paymentMethod?: string;
  walletAddress: string;
  status: string;
  createdAt: string;
  transactionHash?: string;
  adminNotes?: string;
};

export default function AdminDeposits() {
  const router = useRouter();
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeposit, setSelectedDeposit] = useState<Deposit | null>(null);
  const [transactionHash, setTransactionHash] = useState("");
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

    fetchDeposits();
  }, []);

  const fetchDeposits = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch("/api/admin/deposits", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 403 || res.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setDeposits(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      toast.error("Failed to fetch deposits");
    } finally {
      setLoading(false);
    }
  };

  const approveDeposit = async () => {
    if (!selectedDeposit) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    setProcessingId(selectedDeposit.id);
    try {
      const res = await fetch("/api/admin/deposits/approve", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          depositId: selectedDeposit.id,
          status: "approved",
        }),
      });

      let data: { message?: string } = {};
      try {
        data = await res.json();
      } catch {
        data = { message: "Failed to approve deposit." };
      }
      if (!res.ok) {
        toast.error(data.message || "Failed to approve deposit");
        return;
      }

      toast.success("Deposit approved (10% referral bonus awarded if applicable)");
      setSelectedDeposit(null);
      setTransactionHash("");
      setAdminNotes("");
      fetchDeposits();
    } catch (error) {
      toast.error("Network error or server unavailable. Please try again.");
    } finally {
      setProcessingId(null);
    }
  };

  const rejectDeposit = async () => {
    if (!selectedDeposit) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    setProcessingId(selectedDeposit.id);
    try {
      const res = await fetch("/api/admin/deposits/approve", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          depositId: selectedDeposit.id,
          status: "rejected",
        }),
      });

      let data: { message?: string } = {};
      try {
        data = await res.json();
      } catch {
        data = { message: "Failed to reject deposit." };
      }
      if (!res.ok) {
        toast.error(data.message || "Failed to reject deposit");
        return;
      }

      toast.success("Deposit rejected");
      setSelectedDeposit(null);
      setTransactionHash("");
      setAdminNotes("");
      fetchDeposits();
    } catch (error) {
      toast.error("Network error or server unavailable. Please try again.");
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
      case "completed":
        return "text-blue-400 bg-blue-400/10";
      case "rejected":
        return "text-red-400 bg-red-400/10";
      default:
        return "text-gray-400 bg-gray-400/10";
    }
  };

  const filteredDeposits = deposits.filter((d) =>
    filter === "all" ? true : d.status === filter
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
          <div>
            <Link href="/admin/dashboard" className="text-cyan-400 hover:underline text-sm mb-2">
              ← Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-white">Manage Deposits</h1>
          </div>
        </div>
      </header>

      {/* Modal */}
      {selectedDeposit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto">
          <div className="bg-[#0B0F19] rounded-xl border border-white/10 max-w-md w-full p-4 sm:p-6 my-auto shadow-xl">
            <h3 className="text-xl font-semibold mb-4">Review Deposit Request</h3>

            <div className="space-y-3 mb-6 bg-white/5 p-4 rounded-lg">
              <p>
                <span className="text-gray-400">User:</span>{" "}
                <span className="font-semibold">{selectedDeposit.user?.name ?? "—"}</span>
              </p>
              <p>
                <span className="text-gray-400">Email:</span>{" "}
                <span className="font-semibold break-all">{selectedDeposit.user?.email ?? "—"}</span>
              </p>
              <p>
                <span className="text-gray-400">Country:</span>{" "}
                <span className="font-semibold">{selectedDeposit.user?.country ?? "—"}</span>
              </p>
              <p>
                <span className="text-gray-400">Mobile:</span>{" "}
                <span className="font-semibold">{selectedDeposit.user?.mobileNumber ?? "—"}</span>
              </p>
              <p>
                <span className="text-gray-400">Payment Method:</span>{" "}
                <span className="font-semibold">
                  {selectedDeposit.paymentMethod || selectedDeposit.cryptoType}
                </span>
              </p>
              <p>
                <span className="text-gray-400">Amount:</span>{" "}
                <span className="font-semibold text-green-400">
                  ${selectedDeposit.amount}
                </span>
              </p>
              <p>
                <span className="text-gray-400">Wallet:</span>{" "}
                <span className="font-semibold text-xs break-all">
                  {selectedDeposit.walletAddress}
                </span>
              </p>
            </div>

            {selectedDeposit.status === "pending" && (
              <>
                <div className="mb-4">
                  <label className="text-gray-400 text-sm">Transaction Hash</label>
                  <input
                    type="text"
                    value={transactionHash}
                    onChange={(e) => setTransactionHash(e.target.value)}
                    placeholder="Transaction hash"
                    className="w-full mt-2 rounded-lg bg-white/5 px-4 py-2 outline-none text-sm border border-white/10"
                  />
                </div>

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
                    onClick={approveDeposit}
                    disabled={processingId === selectedDeposit.id}
                    className="flex-1 rounded-lg bg-green-500 py-3 font-semibold text-white disabled:opacity-50 hover:bg-green-600 transition touch-manipulation"
                  >
                    Approve
                  </button>
                  <button
                    onClick={rejectDeposit}
                    disabled={processingId === selectedDeposit.id}
                    className="flex-1 rounded-lg bg-red-500 py-3 font-semibold text-white disabled:opacity-50 hover:bg-red-600 transition touch-manipulation"
                  >
                    Reject
                  </button>
                </div>
              </>
            )}

            <button
              onClick={() => {
                setSelectedDeposit(null);
                setTransactionHash("");
                setAdminNotes("");
              }}
              className="w-full mt-3 rounded-lg bg-white/10 py-3 font-semibold hover:bg-white/20 transition touch-manipulation"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-6 flex flex-wrap gap-2">
          {(["all", "pending", "approved", "rejected"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 sm:px-4 py-2 rounded-lg font-semibold transition text-sm sm:text-base ${
                filter === f
                  ? "bg-cyan-400 text-black"
                  : "bg-white/10 text-gray-300 hover:bg-white/20"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {filteredDeposits.length === 0 ? (
          <p className="text-gray-400">No deposits found</p>
        ) : (
          <div className="space-y-3">
            {filteredDeposits.map((deposit) => (
              <div
                key={deposit.id}
                className="bg-[#0B0F19] p-4 rounded-lg border border-white/10 cursor-pointer hover:border-white/20 transition"
                onClick={() => setSelectedDeposit(deposit)}
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{deposit.user?.name ?? "—"}</p>
                    <p className="text-sm text-gray-400 truncate">{deposit.user?.email ?? "—"}</p>
                    <p className="text-sm mt-2">
                      <span className="text-gray-400">
                        {deposit.paymentMethod || deposit.cryptoType}
                      </span> -
                      <span className="text-green-400 font-semibold"> ${deposit.amount}</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(deposit.createdAt).toLocaleDateString()} at{" "}
                      {new Date(deposit.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm ${getStatusColor(deposit.status)}`}>
                    {deposit.status.charAt(0).toUpperCase() + deposit.status.slice(1)}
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
