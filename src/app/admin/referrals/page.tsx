"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";

// Prevent static generation - uses client-side hooks
export const dynamic = 'force-dynamic';

interface ReferralRecord {
  id: string;
  referrer_name: string;
  referrer_email: string;
  referrer_code: string;
  referrer_balance: number;
  referred_user_name: string;
  referred_user_email: string;
  referred_user_code: string;
  referred_user_balance: number;
  referred_by_code: string;
  deposit_bonus_awarded: boolean;
  deposit_bonus_amount: number;
  referred_deposit_amount: number;
  profit_share_earnings: number;
  total_earnings: number;
  created_at: string;
}

export default function AdminReferrals() {
  const router = useRouter();
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");
  const [selectedReferral, setSelectedReferral] = useState<ReferralRecord | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const isAdmin = localStorage.getItem("isAdmin");

    if (!token || !isAdmin) {
      router.push("/admin/login");
      return;
    }

    fetchReferrals();
  }, []);

  const fetchReferrals = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch("/api/admin/referrals", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 403 || res.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await res.json();
      if (data.success) {
        setReferrals(data.referrals || []);
        console.log("📊 Referrals fetched:", data);
      } else {
        toast.error(data.message || "Failed to fetch referrals");
      }
    } catch (error) {
      console.error("Error fetching referrals:", error);
      toast.error("Failed to fetch referrals");
    } finally {
      setLoading(false);
    }
  };

  const filteredReferrals = referrals.filter((ref) => {
    const matchesSearch =
      ref.referrer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.referrer_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.referred_user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.referred_user_email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && ref.deposit_bonus_awarded) ||
      (filter === "inactive" && !ref.deposit_bonus_awarded);

    return matchesSearch && matchesFilter;
  });

  const totalReferrerEarnings = referrals.reduce((sum, r) => sum + (r.total_earnings || 0), 0);
  const activeReferrals = referrals.filter((r) => r.deposit_bonus_awarded).length;
  const totalDepositBonuses = referrals.reduce((sum, r) => sum + (r.deposit_bonus_amount || 0), 0);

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
            <h1 className="text-2xl font-bold text-white">Referral Management</h1>
          </div>
          <button
            onClick={fetchReferrals}
            className="px-4 py-2 bg-cyan-500/20 text-cyan-400 rounded hover:bg-cyan-500/30"
          >
            Refresh
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#0B0F19] p-4 rounded-xl border border-white/10">
            <p className="text-gray-400 text-sm">Total Relationships</p>
            <p className="text-2xl font-bold text-white mt-2">{referrals.length}</p>
          </div>
          <div className="bg-[#0B0F19] p-4 rounded-xl border border-white/10">
            <p className="text-gray-400 text-sm">Active Referrals</p>
            <p className="text-2xl font-bold text-green-400 mt-2">{activeReferrals}</p>
          </div>
          <div className="bg-[#0B0F19] p-4 rounded-xl border border-white/10">
            <p className="text-gray-400 text-sm">Total Deposit Bonuses</p>
            <p className="text-2xl font-bold text-cyan-400 mt-2">${totalDepositBonuses.toFixed(2)}</p>
          </div>
          <div className="bg-[#0B0F19] p-4 rounded-xl border border-white/10">
            <p className="text-gray-400 text-sm">Total Referrer Earnings</p>
            <p className="text-2xl font-bold text-yellow-400 mt-2">${totalReferrerEarnings.toFixed(2)}</p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="mb-6 space-y-4">
          <input
            type="text"
            placeholder="Search by referrer or referred user (name/email)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg bg-[#0B0F19] border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-white"
          />
          <div className="flex gap-2">
            {["all", "active", "inactive"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={`px-4 py-2 rounded transition ${
                  filter === f
                    ? "bg-cyan-400/20 text-cyan-400 border border-cyan-400"
                    : "bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10"
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Referrals Table */}
        {filteredReferrals.length === 0 ? (
          <p className="text-gray-400">No referral relationships found</p>
        ) : (
          <div className="space-y-4">
            {filteredReferrals.map((ref) => (
              <div
                key={ref.id}
                className="bg-[#0B0F19] border border-white/10 rounded-lg p-4 hover:border-cyan-400/50 transition cursor-pointer"
                onClick={() => setSelectedReferral(selectedReferral?.id === ref.id ? null : ref)}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Referrer</p>
                    <p className="text-white font-semibold">{ref.referrer_name}</p>
                    <p className="text-gray-500 text-xs">{ref.referrer_email}</p>
                    <p className="text-cyan-400 text-xs mt-1">Code: {ref.referrer_code}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Referred User</p>
                    <p className="text-white font-semibold">{ref.referred_user_name}</p>
                    <p className="text-gray-500 text-xs">{ref.referred_user_email}</p>
                    <p className="text-cyan-400 text-xs mt-1">Code: {ref.referred_user_code}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Earnings</p>
                    <div className="space-y-1">
                      <p className="text-green-400 text-sm">
                        Deposit Bonus: ${ref.deposit_bonus_amount.toFixed(2)}
                      </p>
                      <p className="text-yellow-400 text-sm">
                        Profit Share: ${ref.profit_share_earnings.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Status</p>
                    <div className="flex gap-2 flex-wrap">
                      {ref.deposit_bonus_awarded ? (
                        <span className="px-2 py-1 rounded-full text-xs bg-green-400/20 text-green-400">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-full text-xs bg-gray-400/20 text-gray-400">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {selectedReferral?.id === ref.id && (
                  <div className="mt-4 pt-4 border-t border-white/10 space-y-2 text-xs">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                      <div>
                        <p className="text-gray-400">Referrer Balance</p>
                        <p className="text-white font-semibold">${ref.referrer_balance.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Referred User Balance</p>
                        <p className="text-white font-semibold">${ref.referred_user_balance.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Deposit Amount</p>
                        <p className="text-white font-semibold">${ref.referred_deposit_amount.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Total Earnings</p>
                        <p className="text-yellow-400 font-semibold">${ref.total_earnings.toFixed(2)}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      <div>
                        <p className="text-gray-400">Created</p>
                        <p className="text-white">{new Date(ref.created_at).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Referred By Code</p>
                        <p className="text-cyan-400">{ref.referred_by_code || "Direct"}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
