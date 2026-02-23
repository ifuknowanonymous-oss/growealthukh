"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

type Deposit = {
  id: string;
  userId: {
    id: string;
    name: string;
    email: string;
    country: string;
    mobileNumber: string;
  };
  amount: number;
  cryptoType: string;
  walletAddress: string;
  status: string;
  createdAt: string;
  transactionHash?: string;
  adminNotes?: string;
};

export default function AdminDepositsPage() {
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeposit, setSelectedDeposit] = useState<Deposit | null>(null);
  const [transactionHash, setTransactionHash] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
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
      const res = await fetch("/api/admin/deposit/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          depositId: selectedDeposit.id,
          status: "approved",
          adminNotes,
          transactionHash,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to approve deposit");
        return;
      }

      toast.success("Deposit approved and balance updated");
      setSelectedDeposit(null);
      setTransactionHash("");
      setAdminNotes("");
      fetchDeposits();
    } catch (error) {
      toast.error("Something went wrong");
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
      const res = await fetch("/api/admin/deposit/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          depositId: selectedDeposit.id,
          status: "rejected",
          adminNotes,
        }),
      });

      const data = await res.json();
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
      case "completed":
        return "text-blue-400 bg-blue-400/10";
      case "rejected":
        return "text-red-400 bg-red-400/10";
      default:
        return "text-gray-400 bg-gray-400/10";
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-2">Manage Deposits</h2>
      <p className="text-gray-400 mb-8">Review and approve/reject user deposits</p>

      {selectedDeposit ? (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0B0F19] rounded-xl border border-white/10 max-w-md w-full p-6">
            <h3 className="text-xl font-semibold mb-4">
              Review Deposit Request
            </h3>

            <div className="space-y-3 mb-6 bg-white/5 p-4 rounded-lg">
              <p>
                <span className="text-gray-400">User:</span>{" "}
                <span className="font-semibold">{selectedDeposit.userId.name}</span>
              </p>
              <p>
                <span className="text-gray-400">Email:</span>{" "}
                <span className="font-semibold">{selectedDeposit.userId.email}</span>
              </p>
              <p>
                <span className="text-gray-400">Country:</span>{" "}
                <span className="font-semibold">{selectedDeposit.userId.country}</span>
              </p>
              <p>
                <span className="text-gray-400">Mobile:</span>{" "}
                <span className="font-semibold">{selectedDeposit.userId.mobileNumber}</span>
              </p>
              <p>
                <span className="text-gray-400">Crypto Type:</span>{" "}
                <span className="font-semibold">{selectedDeposit.cryptoType}</span>
              </p>
              <p>
                <span className="text-gray-400">Amount:</span>{" "}
                <span className="font-semibold text-green-400">
                  ${selectedDeposit.amount}
                </span>
              </p>
              <p>
                <span className="text-gray-400">Wallet Address:</span>{" "}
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
                    placeholder="Transaction hash (for approved deposits)"
                    className="w-full mt-2 rounded-lg bg-white/5 px-4 py-2 outline-none text-sm"
                  />
                </div>

                <div className="mb-4">
                  <label className="text-gray-400 text-sm">Admin Notes</label>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Add notes..."
                    className="w-full mt-2 rounded-lg bg-white/5 px-4 py-2 outline-none text-sm"
                    rows={3}
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={approveDeposit}
                    disabled={processingId === selectedDeposit.id}
                    className="flex-1 rounded-lg bg-green-500 py-2 font-semibold text-white disabled:opacity-50 hover:bg-green-600 transition"
                  >
                    Approve
                  </button>
                  <button
                    onClick={rejectDeposit}
                    disabled={processingId === selectedDeposit.id}
                    className="flex-1 rounded-lg bg-red-500 py-2 font-semibold text-white disabled:opacity-50 hover:bg-red-600 transition"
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
              className="w-full mt-3 rounded-lg bg-white/10 py-2 font-semibold hover:bg-white/20 transition"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}

      {deposits.length === 0 ? (
        <p className="text-gray-400">No deposits found</p>
      ) : (
        <div className="space-y-3">
          {deposits.map((deposit) => (
            <div
              key={deposit.id}
              className="bg-[#0B0F19] p-4 rounded-lg border border-white/10 cursor-pointer hover:border-white/20 transition"
              onClick={() => setSelectedDeposit(deposit)}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-semibold">{deposit.userId.name}</p>
                  <p className="text-sm text-gray-400">{deposit.userId.email}</p>
                  <p className="text-sm mt-2">
                    <span className="text-gray-400">{deposit.cryptoType}</span> -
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
    </div>
  );
}
