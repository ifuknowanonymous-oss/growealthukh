"use client";

import { useEffect, useState } from "react";
import PlanTimer from "@/components/Common/PlanTimer";

type Investment = {
  id: string;
  planName: string;
  amount: number;
  dailyProfit: number;
  duration: number;
  status: string;
  lastProfitDate?: string | null;
  frequency?: "daily" | "weekly";
};

export default function ActiveInvestments() {
  const [investments, setInvestments] = useState<Investment[]>([]);

  useEffect(() => {
    const fetchInvestments = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch("/api/investments", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setInvestments(data);
      }
    };

    fetchInvestments();
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-2">Active Investments</h2>
      <p className="text-gray-400 mb-8">
        Track your running investment plans.
      </p>

      <div className="grid gap-6">
        {investments.map((item) => (
          <div
            key={item.id}
            className="bg-[#0B0F19] p-6 rounded-xl border border-white/10"
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-semibold">{item.planName}</h3>
                <p className="text-gray-400">
                  ${item.amount} • {item.frequency === "weekly" ? `${item.duration} weeks` : `${item.duration} days`}
                </p>
              </div>

              <div className="text-right">
                <p className="text-green-400 text-lg font-bold">
                  {item.dailyProfit}% Profit
                </p>
                <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm">
                  {item.status}
                </span>
                <div className="mt-2">
                  <PlanTimer lastProfitDate={item.lastProfitDate} frequency={item.frequency} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
