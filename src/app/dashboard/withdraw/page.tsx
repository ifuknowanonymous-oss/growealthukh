"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

type PaymentMethod = {
  id?: string;
  name: string;
  gateway: string;
  accountNumber: string;
  minAmount: number;
  maxAmount: number;
  isEnabled?: boolean;
};

type Withdrawal = {
  id: string;
  amount: number;
  paymentMethod?: string | null;
  walletAddress: string | null;
  status: string;
  createdAt: string;
};

export default function WithdrawPage() {
  const [balance, setBalance] = useState<number | null>(null);
  const [totalInvested, setTotalInvested] = useState<number>(0);
  const [profit, setProfit] = useState<number>(0);
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [wallet, setWallet] = useState("");
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [loadingMethods, setLoadingMethods] = useState(true);
  const [loading, setLoading] = useState(false);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);

  const withdrawableBalance = balance !== null ? balance : 0;

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const loadPaymentMethods = () =>
      fetch("/api/payment-methods")
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.paymentMethods)) {
            const enabled = data.paymentMethods.filter((m: PaymentMethod) => m.isEnabled !== false);
            setPaymentMethods(enabled);
            if (enabled.length > 0) {
              setPaymentMethod(enabled[0].name);
              setSelectedMethod(enabled[0]);
            }
          }
        })
        .finally(() => setLoadingMethods(false));

    Promise.all([
      fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } }).then((res) =>
        res.ok ? res.json() : null
      ),
      fetch("/api/investments", { headers: { Authorization: `Bearer ${token}` } }).then((res) =>
        res.ok ? res.json() : []
      ),
      fetch("/api/withdrawals", { headers: { Authorization: `Bearer ${token}` } }).then((res) =>
        res.ok ? res.json() : []
      ),
      loadPaymentMethods(),
    ]).then(([user, investments, withdrawalsData]) => {
      if (user) {
        setBalance(user.balance ?? 0);
        const invested = (Array.isArray(investments) ? investments : []).reduce(
          (sum: number, i: { amount?: number }) => sum + (i.amount || 0),
          0
        );
        const profitEst = (Array.isArray(investments) ? investments : [])
          .filter((i: { isActive?: boolean }) => i.isActive !== false)
          .reduce(
            (sum: number, i: { profitEarned?: number; amount?: number; dailyProfit?: number }) =>
              sum +
              ((i.profitEarned || 0) +
                ((i.amount || 0) * (i.dailyProfit || 0)) / 100),
            0
          );
        setTotalInvested(invested);
        setProfit(profitEst);
      }
      if (Array.isArray(withdrawalsData)) setWithdrawals(withdrawalsData);
    }).catch(() => {});
  }, []);

  const submitWithdraw = async () => {
    const amt = Number(amount);
    if (!amount || amt <= 0 || !wallet.trim()) {
      toast.error("Please enter amount and your wallet/account address");
      return;
    }
    if (balance !== null && amt > balance) {
      toast.error(`Insufficient balance. Your available balance is $${balance.toFixed(2)}.`);
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("You must be logged in");
      return;
    }
    if (selectedMethod && (amt < selectedMethod.minAmount || amt > selectedMethod.maxAmount)) {
      toast.error(
        `Amount must be between $${selectedMethod.minAmount} and $${selectedMethod.maxAmount} for ${selectedMethod.name}`
      );
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/withdraw", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: amt,
          walletAddress: wallet.trim(),
          paymentMethod: paymentMethod || undefined,
        }),
      });
      let data: { message?: string; [k: string]: unknown } = {};
      try {
        data = await res.json();
      } catch {
        data = { message: res.status === 503 ? "Service temporarily unavailable." : "Withdraw request failed." };
      }
      if (!res.ok) {
        toast.error(data.message || "Withdraw request failed");
        return;
      }
      toast.success("Withdrawal request submitted");
      setAmount("");
      setWallet("");
      setWithdrawals((prev) => [data, ...prev]);
    } catch {
      toast.error("Network error or server unavailable. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-w-0">
      <h2 className="text-xl sm:text-2xl font-semibold mb-2">Withdraw Funds</h2>
      <p className="text-gray-400 mb-6 sm:mb-8 text-sm sm:text-base">
        Request withdrawal to your wallet — only your available balance can be withdrawn.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-[#0B0F19] p-4 sm:p-6 rounded-xl border border-white/10">
          <p className="text-gray-400 text-sm">Withdrawable Balance</p>
          <h3 className="text-2xl sm:text-3xl font-bold mt-2 text-green-400">
            {balance === null ? "Loading..." : `$${withdrawableBalance.toFixed(2)}`}
          </h3>
          <p className="text-xs text-gray-400 mt-2">Only this amount can be withdrawn</p>
        </div>
        <div className="bg-[#0B0F19] p-4 sm:p-6 rounded-xl border border-white/10">
          <p className="text-gray-400 text-sm">Total Profit</p>
          <h3 className="text-2xl sm:text-3xl font-bold mt-2 text-green-400">
            ${profit.toFixed(2)}
          </h3>
        </div>
        <div className="bg-[#0B0F19] p-4 sm:p-6 rounded-xl border border-white/10">
          <p className="text-gray-400 text-sm">Total Invested</p>
          <h3 className="text-2xl sm:text-3xl font-bold mt-2 text-cyan-400">
            ${totalInvested.toLocaleString()}
          </h3>
        </div>
      </div>

      <div className="bg-[#0B0F19] p-4 sm:p-6 rounded-xl border border-white/10 max-w-xl">
        <h3 className="text-lg font-semibold mb-4 text-cyan-400">Withdrawal Form</h3>

        <div className="mb-5">
          <label className="text-gray-400 text-sm font-semibold block mb-2">
            1. Select withdrawal method
          </label>
          {loadingMethods ? (
            <p className="text-gray-400 text-sm">Loading methods...</p>
          ) : paymentMethods.length === 0 ? (
            <p className="text-yellow-400 text-sm">
              No payment methods configured. Ask admin to add withdrawal methods.
            </p>
          ) : (
            <select
              value={paymentMethod}
              onChange={(e) => {
                setPaymentMethod(e.target.value);
                const m = paymentMethods.find((x) => x.name === e.target.value);
                setSelectedMethod(m || null);
              }}
              className="w-full rounded-lg bg-black/40 border border-white/10 px-4 py-3 text-white focus:border-cyan-400 outline-none"
            >
              {paymentMethods.map((m) => (
                <option key={m.id || m.name} value={m.name} style={{ backgroundColor: "#0B0F19", color: "#fff" }}>
                  {m.name} – {m.gateway} (Min: ${m.minAmount}, Max: ${m.maxAmount})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="mb-5">
          <label className="text-gray-400 text-sm font-semibold block mb-2">
            2. Withdraw amount ($)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg bg-black/40 border border-white/10 px-4 py-3 text-white focus:border-cyan-400 outline-none"
            placeholder={
              balance !== null ? `Max $${withdrawableBalance.toFixed(2)}` : "Enter amount"
            }
          />
          {balance !== null && (
            <p className="text-xs text-gray-400 mt-1">
              Available: ${withdrawableBalance.toFixed(2)}. You cannot withdraw more than this.
            </p>
          )}
        </div>

        <div className="mb-6">
          <label className="text-gray-400 text-sm font-semibold block mb-2">
            3. Your {selectedMethod?.name || "wallet"} address / account
          </label>
          <input
            type="text"
            value={wallet}
            onChange={(e) => setWallet(e.target.value)}
            className="w-full rounded-lg bg-black/40 border border-white/10 px-4 py-3 text-white focus:border-cyan-400 outline-none"
            placeholder={selectedMethod ? `${selectedMethod.name} wallet or account` : "Wallet address"}
          />
        </div>

        <button
          onClick={submitWithdraw}
          disabled={loading || loadingMethods || paymentMethods.length === 0}
          className="bg-primary text-black px-6 py-3 rounded-lg font-medium hover:opacity-90 transition disabled:opacity-60 touch-manipulation"
        >
          {loading ? "Submitting..." : "Request Withdrawal"}
        </button>
      </div>

      {withdrawals.length > 0 && (
        <div className="mt-8 bg-[#0B0F19] p-4 sm:p-6 rounded-xl border border-white/10">
          <h3 className="text-lg sm:text-xl font-semibold mb-4">Withdrawal History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[400px]">
              <thead className="bg-black/40">
                <tr>
                  <th className="text-left px-3 sm:px-4 py-3 text-gray-400">Date</th>
                  <th className="text-left px-3 sm:px-4 py-3 text-gray-400">Method</th>
                  <th className="text-left px-3 sm:px-4 py-3 text-gray-400">Amount</th>
                  <th className="text-left px-3 sm:px-4 py-3 text-gray-400">Wallet</th>
                  <th className="text-left px-3 sm:px-4 py-3 text-gray-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map((w) => (
                  <tr key={w.id} className="border-t border-white/10 hover:bg-white/5">
                    <td className="px-3 sm:px-4 py-3">
                      {new Date(w.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 sm:px-4 py-3">{w.paymentMethod || "—"}</td>
                    <td className="px-3 sm:px-4 py-3">${w.amount}</td>
                    <td className="px-3 sm:px-4 py-3 truncate max-w-[120px] sm:max-w-xs">
                      {w.walletAddress || "—"}
                    </td>
                    <td className="px-3 sm:px-4 py-3">
                      <span
                        className={`px-2 sm:px-3 py-1 rounded-full text-xs ${
                          w.status === "approved"
                            ? "bg-green-500/20 text-green-400"
                            : w.status === "rejected"
                              ? "bg-red-500/20 text-red-400"
                              : "bg-yellow-500/20 text-yellow-400"
                        }`}
                      >
                        {w.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="text-gray-500 text-sm mt-4">
        Withdrawals are processed within 24–48 hours. Only your available balance can be withdrawn.
      </p>
    </div>
  );
}
