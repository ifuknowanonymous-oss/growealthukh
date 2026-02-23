"use client";

import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import toast from "react-hot-toast";

interface ReferralData {
  referralCode: string;
  totalReferrals: number;
  activeReferrals: number;
  totalEarnings: number;
  depositBonusEarnings: number;
  profitShareEarnings: number;
  referrals: Array<{
    referredUserName: string;
    referredUserEmail: string;
    depositBonusAmount: number;
    referredDepositAmount: number;
    profitShareEarnings: number;
    totalEarnings: number;
    status: string;
  }>;
}

export default function ReferralPage() {
  const [data, setData] = useState<ReferralData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch("/api/referrals", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => setData(d || null))
      .catch(() => setData(null));
  }, []);

  const referralCode = data?.referralCode || "";
  const referralLink =
    typeof window !== "undefined"
      ? `${window.location.origin}/signup?ref=${referralCode}`
      : `https://growealth.com/signup?ref=${referralCode}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast.success("Referral link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-w-0">
      <h2 className="text-xl sm:text-2xl font-semibold mb-2">Referral Program</h2>
      <p className="text-gray-400 mb-6 sm:mb-8 text-sm sm:text-base">
        Invite friends & earn instant bonuses + ongoing profit sharing.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-8 sm:mb-10">
        <div className="bg-[#0B0F19] p-6 rounded-xl border border-white/10">
          <p className="text-gray-400">Total Referrals</p>
          <h3 className="text-3xl font-bold mt-2">
            {data === null ? "..." : data.totalReferrals}
          </h3>
        </div>
        <div className="bg-[#0B0F19] p-6 rounded-xl border border-white/10">
          <p className="text-gray-400">Active Referrals</p>
          <h3 className="text-3xl font-bold mt-2">
            {data === null ? "..." : data.activeReferrals}
          </h3>
        </div>
        <div className="bg-[#0B0F19] p-6 rounded-xl border border-green-400/30">
          <p className="text-green-400 text-sm">10% Deposit Bonus</p>
          <h3 className="text-3xl font-bold mt-2 text-green-400">
            {data === null ? "..." : `$${data.depositBonusEarnings}`}
          </h3>
        </div>
        <div className="bg-[#0B0F19] p-6 rounded-xl border border-cyan-400/30">
          <p className="text-cyan-400 text-sm">2.5% Profit Share</p>
          <h3 className="text-3xl font-bold mt-2 text-cyan-400">
            {data === null ? "..." : `$${data.profitShareEarnings}`}
          </h3>
        </div>
      </div>

      <div className="bg-[#0B0F19] p-6 rounded-xl border border-white/10 mb-10">
        <p className="text-gray-400 text-sm">Total Referral Earnings</p>
        <h3 className="text-4xl font-bold mt-2 text-green-400">
          {data === null ? "..." : `$${data.totalEarnings}`}
        </h3>
      </div>

      <div className="bg-[#0B0F19] p-4 sm:p-6 rounded-xl border border-white/10 mb-8 sm:mb-10">
        <h3 className="text-lg sm:text-xl font-semibold mb-4">Your Referral Link</h3>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <input
            type="text"
            readOnly
            value={referralLink}
            className="flex-1 min-w-0 bg-black/40 border border-white/10 rounded-lg px-3 sm:px-4 py-3 text-gray-300 text-sm sm:text-base"
          />
          <button
            onClick={copyLink}
            className="bg-cyan-400 text-black px-5 sm:px-6 py-3 rounded-lg font-medium hover:bg-cyan-500 transition flex items-center justify-center gap-2 shrink-0 touch-manipulation"
          >
            <Icon icon="tabler:copy" />
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      {/* Earnings Breakdown */}
      <div className="bg-[#0B0F19] p-6 rounded-xl border border-white/10 mb-10">
        <h3 className="text-xl font-semibold mb-6">Referral Details</h3>
        {data?.referrals && data.referrals.length > 0 ? (
          <div className="overflow-x-auto -mx-2 sm:mx-0">
            <table className="w-full text-sm min-w-[480px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-2 sm:px-4 text-gray-400">Name</th>
                  <th className="text-left py-3 px-2 sm:px-4 text-gray-400">Status</th>
                  <th className="text-right py-3 px-2 sm:px-4 text-gray-400">10% Bonus</th>
                  <th className="text-right py-3 px-2 sm:px-4 text-gray-400">2.5% Share</th>
                  <th className="text-right py-3 px-2 sm:px-4 text-gray-400">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.referrals.map((ref, idx) => (
                  <tr key={idx} className="border-b border-white/10">
                    <td className="py-3 px-2 sm:px-4">
                      <div className="min-w-0">
                        <p className="text-white font-medium truncate">{ref.referredUserName}</p>
                        <p className="text-gray-500 text-xs truncate">{ref.referredUserEmail}</p>
                      </div>
                    </td>
                    <td className="py-3 px-2 sm:px-4">
                      <span
                        className={`inline-block px-2 sm:px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          ref.status === "Active"
                            ? "bg-green-400/20 text-green-400"
                            : "bg-yellow-400/20 text-yellow-400"
                        }`}
                      >
                        {ref.status}
                      </span>
                    </td>
                    <td className="py-3 px-2 sm:px-4 text-right text-green-400">
                      ${Number(ref.depositBonusAmount).toFixed(2)}
                    </td>
                    <td className="py-3 px-2 sm:px-4 text-right text-cyan-400">
                      ${Number(ref.profitShareEarnings).toFixed(2)}
                    </td>
                    <td className="py-3 px-2 sm:px-4 text-right text-white font-medium">
                      ${Number(ref.totalEarnings).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-400">No referrals yet. Share your link to get started!</p>
        )}
      </div>

      <div className="bg-[#0B0F19] p-6 rounded-xl border border-white/10">
        <h3 className="text-xl font-semibold mb-6">How Referral Works</h3>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-5 rounded-lg bg-black/30 border border-green-400/30">
            <Icon icon="tabler:gift" className="text-green-400 text-3xl mb-3" />
            <h4 className="font-semibold mb-2 text-green-400">10% Instant Bonus</h4>
            <p className="text-gray-400 text-sm">
              Get 10% of your referral's deposit amount instantly when they make their first deposit.
            </p>
          </div>
          <div className="p-5 rounded-lg bg-black/30 border border-cyan-400/30">
            <Icon icon="tabler:coin" className="text-cyan-400 text-3xl mb-3" />
            <h4 className="font-semibold mb-2 text-cyan-400">2.5% Profit Share</h4>
            <p className="text-gray-400 text-sm">
              Earn 2.5% of every profit your referral receives from their investments automatically.
            </p>
          </div>
          <div className="p-5 rounded-lg bg-black/30 border border-white/10">
            <Icon icon="tabler:infinity" className="text-white text-3xl mb-3" />
            <h4 className="font-semibold mb-2 text-white">Lifetime Earnings</h4>
            <p className="text-gray-400 text-sm">
              Keep earning bonuses as long as your referrals remain invested and active.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
