"use client";

import { useState, useEffect } from "react";
import { Icon } from "@iconify/react";
import toast from "react-hot-toast";
import { plans as SHARED_PLANS, Plan, findPlanByName } from "@/lib/plans";

export default function InvestPage() {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [amount, setAmount] = useState("");
  const [cycle, setCycle] = useState("Daily");
  const [balance, setBalance] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Plans fetched from admin (fallback to shared)
  const [plans, setPlans] = useState<Plan[]>(SHARED_PLANS);
  const [estMode, setEstMode] = useState<"daily" | "weekly">("daily");
  const [estSelected, setEstSelected] = useState(0);
  const [estAmount, setEstAmount] = useState<number>(plans[0].min);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/plans");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length) {
            const mapped = data.map((p: any) => ({
              name: p.name,
              min: p.minInvestment ?? 0,
              max: (p as any).max ?? null,
              daily: p.profitPercentage ?? 0,
              weekly: p.profitPercentage ? p.profitPercentage * 7 : 0,
              stock: p.stock ?? "Mixed",
            }));
            setPlans(mapped);
            setEstAmount(mapped[0].min);
          }
        }
      } catch (err) {
        // ignore, fallback to shared
      }
    })();
  }, []);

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
  }, []);
  const confirmInvestment = async () => {
    if (!amount) {
      toast.error("Enter investment amount");
      return;
    }

    const amountNum = Number(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    if (!selectedPlan) return;

    // validate against plan
    if (amountNum < selectedPlan.min || (selectedPlan.max && amountNum > selectedPlan.max)) {
      toast.error(`Amount must be between $${selectedPlan.min} and ${selectedPlan.max ?? "∞"}`);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("You must be logged in to invest");
        return;
      }

      const frequency = cycle === "Daily" ? "daily" : "weekly";
      const res = await fetch("/api/invest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          planName: selectedPlan.name,
          amount: amountNum,
          frequency,
          duration: frequency === "daily" ? 30 : 8,
        }),
      });

      let data: { message?: string; userBalance?: number } = {};
      try {
        data = await res.json();
      } catch {
        data = { message: res.status === 503 ? "Service temporarily unavailable." : "Investment failed." };
      }

      if (!res.ok) {
        const isInsufficient = res.status === 400 && (
          (data.message && data.message.toLowerCase().includes("insufficient")) ||
          (data.message && data.message.toLowerCase().includes("balance"))
        );
        if (isInsufficient) {
          toast.error("You have insufficient balance.");
        } else {
          toast.error(data.message || "Investment failed");
        }
        return;
      }

      toast.success(`You have successfully invested $${amountNum}`);
      setSelectedPlan(null);
      setAmount("");
      setError(null);
      const newBalance = data.userBalance ?? (balance !== null ? balance - amountNum : 0);
      setBalance(newBalance);
      // Update top bar balance instantly
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("balanceUpdated", { detail: { balance: newBalance } }));
      }
    } catch (err) {
      toast.error("Network error or server unavailable. Please try again.");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-2">Invest in Stocks</h2>
      <p className="text-gray-400 mb-8">
        Choose a stock plan and start earning profits.
      </p>

      {/* Profit Estimator (moved to Invest page) */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-[#0B0F19] p-6 rounded-xl border border-white/10">
          <p className="text-gray-400 mb-2">Profit Estimator</p>
          <div className="flex items-center gap-4 mb-4">
            {plans.map((p, i) => (
              <button
                key={p.name}
                onClick={() => {
                  setEstSelected(i);
                  setEstAmount(p.min);
                }}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${estSelected === i ? "bg-primary text-black" : "bg-white/5 text-muted"}`}
              >
                {p.name}
              </button>
            ))}
            <div className="ml-auto flex bg-black/30 rounded-full p-1">
              {(["daily", "weekly"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setEstMode(t)}
                  className={`px-3 py-1 rounded-full text-sm ${estMode === t ? "bg-primary text-black" : "text-muted"}`}
                >
                  {t.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="text-gray-400 text-sm">Amount ($)</label>
            <input
              type="number"
              value={estAmount}
              onChange={(e) => setEstAmount(Number(e.target.value))}
              className="w-full mt-2 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white"
            />
            <p className="text-gray-400 text-sm mt-2">Min: ${plans[estSelected].min} {plans[estSelected].max ? `• Max: $${plans[estSelected].max}` : ""}</p>
          </div>

          <div className="text-center my-4">
            <p className="text-gray-400 mb-1">Estimated {estMode} Profit</p>
            <h3 className="text-2xl font-bold text-primary">${((estAmount * (estMode === "daily" ? plans[estSelected].daily : plans[estSelected].weekly)) / 100).toFixed(2)}</h3>
            <p className="text-gray-400 text-sm mt-1">Based on {estMode === "daily" ? plans[estSelected].daily : plans[estSelected].weekly}% {estMode} return</p>
            <div className="mt-4">
              <button onClick={() => document.getElementById("plans-grid")?.scrollIntoView({ behavior: "smooth" })} className="bg-primary text-black px-4 py-2 rounded-lg font-medium">View Plans</button>
            </div>
          </div>
        </div>
      </div>

      <div id="plans-grid" className="grid md:grid-cols-3 gap-6">
        {plans.map((plan, index) => (
          <div
            key={index}
            className={`bg-[#0B0F19] p-6 rounded-xl border transition cursor-pointer ${
              balance === null || balance === 0
                ? "border-white/10 opacity-50"
                : "border-white/10 hover:border-cyan-400"
            }`}
            onClick={() => {
              if (balance && balance > 0) {
                setSelectedPlan(plan as any);
              } else {
                toast.error("Please deposit funds first");
              }
            }}
          >
            <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
            <p className="text-gray-400 mb-1">Stock: {plan.stock}</p>
            <p className="text-green-400 text-lg font-bold mb-2">
              {plan.daily}% Daily
            </p>
            <p className="text-gray-400 text-sm mb-4">Min Investment: ${plan.min}</p>

            <button
              onClick={(e) => {
                e.stopPropagation();
                if (balance && balance > 0) {
                  setSelectedPlan(plan as any);
                } else {
                  toast.error("Please deposit funds first");
                }
              }}
              disabled={!balance || balance === 0}
              className={`px-5 py-2 rounded-lg w-full font-medium transition ${
                balance && balance > 0
                  ? "bg-cyan-400 text-black hover:bg-cyan-500"
                  : "bg-gray-600 text-gray-400 cursor-not-allowed"
              }`}
            >
              {balance && balance > 0 ? "Invest Now" : "Deposit First"}
            </button>
          </div>
        ))}
      </div>

      {selectedPlan && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#0B0F19] p-8 rounded-xl w-full max-w-md border border-white/10">
            <h3 className="text-xl font-semibold mb-4">
              Invest in {selectedPlan.stock}
            </h3>

            <input
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 mb-4"
            />

            <select
              value={cycle}
              onChange={(e) => setCycle(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 mb-6"
            >
              <option>Daily</option>
              <option>Weekly</option>
            </select>

            <button
              onClick={confirmInvestment}
              className="bg-primary text-black px-6 py-3 rounded-lg w-full font-medium mb-3"
            >
              Confirm Investment
            </button>

            <button
              onClick={() => setSelectedPlan(null)}
              className="text-gray-400 w-full"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
