"use client";

"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { getImagePrefix } from "@/utils/utils";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import AuthModal from "@/components/Auth/AuthModal";
import { useRouter } from "next/navigation";
import { plans as SHARED_PLANS, Plan } from "@/lib/plans";

type InvestButtonProps = {
  amount: number;
  plan: any;
  mode: "daily" | "weekly";
};

const InvestButton = ({ amount, plan, mode }: InvestButtonProps) => {
  const { isLoggedIn } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    if (!isLoggedIn) {
      setShowModal(true);
      return;
    }

    // validate amount against plan ranges
    if (amount < plan.min || (plan.max && amount > plan.max)) {
      setError(`Amount must be between $${plan.min} and ${plan.max ?? "∞"}`);
      return;
    }
    setError(null);

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        setShowModal(true);
        return;
      }

      const frequency = mode === "daily" ? "daily" : "weekly";
      // default durations: 30 days for daily, 8 weeks for weekly
      const duration = mode === "daily" ? 30 : 8;

      const res = await fetch("/api/invest", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planName: plan.name,
          amount,
          // the backend will set daily/weekly profit too, but include preferred frequency/duration
          frequency,
          duration,
        }),
      });

      if (res.ok) {
        router.push("/dashboard");
      } else {
        const data = await res.json();
        setError(data?.message || "Investment failed");
      }
    } catch (err) {
      console.error(err);
      setError("Investment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && <p className="text-red-400 text-sm mb-2">{error}</p>}
      <button
        onClick={handleClick}
        disabled={loading}
        className="bg-primary px-6 py-3 rounded-lg font-semibold"
      >
        {loading ? "Processing..." : "Invest Now"}
      </button>

      {showModal && <AuthModal onClose={() => setShowModal(false)} />}
    </>
  );
};

const Upgrade = () => {
  const [plans, setPlans] = useState<Plan[]>(SHARED_PLANS);
  // fetch admin plans (DB) to reflect admin updates
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/plans");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length) {
            setPlans(
              data.map((p: any) => ({
                name: p.name,
                min: p.minInvestment ?? 0,
                max: (p as any).max ?? null,
                daily: p.profitPercentage ?? 0,
                weekly: p.profitPercentage ? p.profitPercentage * 7 : 0,
                stock: p.stock ?? "Mixed",
              }))
            );
          }
        }
      } catch (err) {
        /* ignore, fallback to shared plans */
      }
    })();
  }, []);
  const [mode, setMode] = useState<"daily" | "weekly">("daily");
  const [selected, setSelected] = useState(0);
  const [amount, setAmount] = useState(plans[0].min);
  const [error, setError] = useState<string | null>(null);

  const plan = plans[selected];
  const profitPercent = mode === "daily" ? plan.daily : plan.weekly;
  const estimatedProfit = ((amount * profitPercent) / 100).toFixed(2);

  return (
    <section className="md:py-40 py-24 relative" id="upgrade">
      <div className="container mx-auto lg:max-w-screen-xl px-4">
        <div className="grid lg:grid-cols-2 gap-14 items-center">

          {/* LEFT CONTENT */}
          <div>
            <p className="text-primary text-18 mb-2">Investment Plans</p>
            <h2 className="text-white text-40 font-semibold mb-5">
              Grow Your Wealth with Top Stocks
            </h2>
            <p className="text-muted text-opacity-60 mb-8">
              Professionally managed portfolios with consistent
              <span className="text-white font-medium"> daily & weekly profits</span>.
            </p>

            {/* PLAN SELECTOR */}
            <div className="space-y-4">
              {plans.map((p, i) => (
                <motion.div
                  key={i}
                  onClick={() => setSelected(i)}
                  whileHover={{ scale: 1.02 }}
                  className={`cursor-pointer p-5 rounded-2xl backdrop-blur-md border 
                  ${selected === i
                      ? "border-primary bg-primary/10"
                      : "border-white/10 bg-white/5"
                    }`}
                >
                  <h4 className="text-white text-20 mb-1">{p.name}</h4>
                  <p className="text-muted text-14">
                    Stocks: {Array.isArray((p as any).stocks) ? (p as any).stocks.join(", ") : (p.stock ?? "Mixed")}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* RIGHT PROFIT CARD */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-br from-white/10 to-white/5 
            backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl"
          >
            {/* TOGGLE */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-white text-24">Profit Estimator</h3>
              <div className="flex bg-black/30 rounded-full p-1">
                {["daily", "weekly"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setMode(t as any)}
                    className={`px-4 py-1 rounded-full text-14 transition
                    ${mode === t ? "bg-primary text-black" : "text-muted"}`}
                  >
                    {t.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* AMOUNT INPUT */}
            <div className="mb-6">
              <label className="text-muted text-14">Investment Amount ($)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full mt-2 bg-black/40 border border-white/10 
                rounded-xl px-4 py-3 text-white outline-none"
              />
              {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            </div>

            {/* PROFIT DISPLAY */}
            <div className="text-center my-10">
              <p className="text-muted mb-2">Estimated {mode} Profit</p>
              <motion.h2
                key={estimatedProfit}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="text-48 font-bold text-primary"
              >
                ${estimatedProfit}
              </motion.h2>
              <p className="text-muted text-14 mt-2">
                Based on {profitPercent}% {mode} return
              </p>
            </div>

            {/* plan info */}
            <div className="mb-4 text-sm text-muted">
              <p>
                Min: ${plan.min} {plan.max ? `• Max: $${plan.max}` : ""}
              </p>
            </div>

            {/* CTA */}
            <InvestButton amount={amount} plan={plan} mode={mode} />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Upgrade;
