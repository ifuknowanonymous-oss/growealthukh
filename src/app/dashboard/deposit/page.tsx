"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

// Hardcoded deposit method for now (DB payment methods can be re-enabled later)
const DEPOSIT_METHOD = {
  name: "USDT",
  displayName: "USDT - Tron Network (TRC20)",
  gateway: "Tron Network (TRC20)",
  accountNumber: "TF3jnZD7vmixqufyBtWHzVpnHK3VhXk71q",
  minAmount: 50,
  maxAmount: 100000,
  remarks: "Deposit USDT via Tron network. Processing time: ~5-15 minutes. Do not send from exchange directly.",
};

type Deposit = {
  id: string;
  amount: number;
  paymentMethod: string;
  walletAddress: string;
  status: string;
  createdAt: string;
  transactionHash?: string;
  adminNotes?: string;
};

export default function DepositPage() {
  const [balance, setBalance] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [deposits, setDeposits] = useState<Deposit[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((me) => {
        if (me) setBalance(me.balance ?? 0);
      })
      .catch(() => setBalance(0));

    fetchDeposits();
  }, []);

  const fetchDeposits = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await fetch("/api/deposits", { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setDeposits(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const submitDeposit = async () => {
    if (!amount || !walletAddress) {
      toast.error("Please fill amount and your wallet address");
      return;
    }

    const amountNum = Number(amount);

    if (amountNum < DEPOSIT_METHOD.minAmount) {
      toast.error(`Minimum deposit amount is $${DEPOSIT_METHOD.minAmount}`);
      return;
    }

    if (amountNum > DEPOSIT_METHOD.maxAmount) {
      toast.error(`Maximum deposit amount is $${DEPOSIT_METHOD.maxAmount}`);
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("You must be logged in");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/deposit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: amountNum,
          paymentMethod: DEPOSIT_METHOD.displayName,
          walletAddress,
        }),
      });
      let data: { message?: string; [k: string]: unknown } = {};
      try {
        data = await res.json();
      } catch {
        data = { message: res.status === 503 ? "Service temporarily unavailable." : "Deposit request failed." };
      }
      if (!res.ok) {
        toast.error(data.message || "Deposit request failed");
        return;
      }
      toast.success("Deposit request submitted - Awaiting admin approval");
      setAmount("");
      setWalletAddress("");
      setDeposits((prev) => [data, ...prev]);
    } catch (e) {
      console.error(e);
      toast.error("Network error or server unavailable. Please try again.");
    } finally {
      setLoading(false);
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

  return (
    <div className="min-w-0">
      <h2 className="text-xl sm:text-2xl font-semibold mb-2">Deposit Funds</h2>
      <p className="text-gray-400 mb-6 sm:mb-8 text-sm sm:text-base">Deposit crypto to your investment account (requires admin approval)</p>

      <div className="bg-black p-4 sm:p-6 rounded-xl border border-white/10 mb-6 sm:mb-8">
        <p className="text-gray-400 text-sm">Current Balance</p>
        <h3 className="text-2xl sm:text-4xl font-bold mt-2 text-green-400">{balance === null ? "Loading..." : `$${balance}`}</h3>
      </div>

      <div className="bg-black p-4 sm:p-6 rounded-xl border border-white/10 max-w-2xl mb-6 sm:mb-8">
        <h3 className="text-lg font-semibold mb-6 text-cyan-400">Deposit Form</h3>

        {/* 1. Payment Method (hardcoded USDT TRC20 for now) */}
        <div className="mb-5">
          <label className="text-gray-400 text-sm font-semibold block mb-2">
            1️⃣ Select Payment Method
          </label>
          <div className="w-full rounded-lg bg-white/5 px-4 py-3 border border-white/10 text-gray-300">
            {DEPOSIT_METHOD.displayName} (Min: ${DEPOSIT_METHOD.minAmount}, Max: ${DEPOSIT_METHOD.maxAmount})
          </div>
        </div>

        {/* 2. Deposit Wallet (Admin Configured - copy to send USDT) */}
        <div className="mb-5">
          <label className="text-gray-400 text-sm font-semibold block mb-2">
            2️⃣ Payment Method Account / Wallet (Send USDT to this address)
          </label>
          <div className="relative">
            <input
              type="text"
              value={DEPOSIT_METHOD.accountNumber}
              readOnly
              className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none border border-white/10 text-gray-300 cursor-not-allowed"
            />
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(DEPOSIT_METHOD.accountNumber);
                toast.success("Wallet address copied to clipboard!");
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center px-3 text-sm text-cyan-400 hover:text-cyan-300 font-semibold touch-manipulation"
            >
              📋 Copy
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1">Gateway: {DEPOSIT_METHOD.gateway}</p>
        </div>

        {/* 3. Deposit Amount */}
        <div className="mb-5">
          <label className="text-gray-400 text-sm font-semibold block mb-2">
            3️⃣ Deposit Amount ($)
            <span className="text-gray-500 font-normal ml-2">
              (Min: ${DEPOSIT_METHOD.minAmount} | Max: ${DEPOSIT_METHOD.maxAmount})
            </span>
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter deposit amount"
            className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none border border-white/10 text-white focus:border-cyan-400 placeholder-gray-500"
          />
        </div>

        {/* 4. Your Wallet Address */}
        <div className="mb-5">
          <label className="text-gray-400 text-sm font-semibold block mb-2">
            4️⃣ Your Wallet Address / Payment Account Number
          </label>
          <input
            type="text"
            value={walletAddress}
            onChange={(e) => setWalletAddress(e.target.value)}
            placeholder="Enter your wallet address or account number where you'll receive funds"
            className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none border border-white/10 text-white focus:border-cyan-400 placeholder-gray-500"
          />
        </div>

        {/* 5. Important Information */}
        <div className="mb-5">
          <label className="text-gray-400 text-sm font-semibold block mb-2">
            5️⃣ Important Information (Admin Remarks)
          </label>
          <div className="p-4 rounded-lg bg-blue-400/10 border border-blue-400/30">
            <p className="text-blue-300 text-sm leading-relaxed">
              <span className="text-blue-400 font-semibold">ℹ️</span> {DEPOSIT_METHOD.remarks}
            </p>
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={submitDeposit}
          disabled={loading}
          className="w-full rounded-lg bg-cyan-400 py-3 font-semibold text-black disabled:opacity-50 disabled:cursor-not-allowed hover:bg-cyan-500 transition"
        >
          {loading ? "Processing..." : "Submit Deposit Request"}
        </button>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold">Deposit History</h3>
          <div className="flex items-center gap-2">
            <button onClick={fetchDeposits} className="px-3 py-1 bg-white/5 text-white rounded">Refresh</button>
          </div>
        </div>

        {deposits.length === 0 ? (
          <p className="text-gray-400">No deposits yet</p>
        ) : (
          <div className="space-y-3">
            {deposits.map((deposit) => (
              <div key={deposit.id} className="bg-black p-4 rounded-lg border border-white/10">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <p className="font-semibold">{deposit.paymentMethod} - ${deposit.amount}</p>
                    <p className="text-sm text-gray-400">{new Date(deposit.createdAt).toLocaleString()}</p>
                    <p className="text-xs text-gray-500 break-all mt-1">Payment: {deposit.walletAddress}</p>
                    <p className="text-xs text-gray-500 break-all mt-1">Tx: {deposit.transactionHash || '-'}</p>
                    {deposit.adminNotes && <p className="text-xs text-yellow-300 mt-2">Admin: {deposit.adminNotes}</p>}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className={`px-3 py-1 rounded-full text-sm ${getStatusColor(deposit.status)}`}>{deposit.status.charAt(0).toUpperCase() + deposit.status.slice(1)}</div>
                    {deposit.transactionHash && (
                      <button onClick={() => navigator.clipboard.writeText(deposit.transactionHash ?? "")} className="text-xs text-cyan-300 underline">Copy Tx</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
