"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { Icon } from "@iconify/react";

const BALANCE_UPDATED_EVENT = "balanceUpdated";

function fetchUser(token: string) {
  return fetch("/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => (res.ok ? res.json() : null))
    .catch(() => null);
}

export default function Topbar({ onToggleSidebar }: { onToggleSidebar?: () => void }) {
  const { logout } = useAuth();
  const [user, setUser] = useState<{ name?: string; email?: string; balance?: number } | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  const refreshBalance = useCallback(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetchUser(token).then((data) => {
      if (data) setUser((prev) => (prev ? { ...prev, ...data, balance: data.balance } : data));
    });
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetchUser(token).then(setUser);
  }, []);

  // Listen for instant balance updates (e.g. after invest, withdraw, deposit)
  useEffect(() => {
    const handler = (e: CustomEvent<{ balance: number }>) => {
      const newBalance = e.detail?.balance;
      if (typeof newBalance === "number") {
        setUser((prev) => (prev ? { ...prev, balance: newBalance } : { balance: newBalance }));
      }
    };
    window.addEventListener(BALANCE_UPDATED_EVENT, handler as EventListener);
    return () => window.removeEventListener(BALANCE_UPDATED_EVENT, handler as EventListener);
  }, []);

  // Refetch balance when user returns to tab (catches updates from other tabs or admin)
  useEffect(() => {
    const handler = () => {
      if (document.visibilityState === "visible") refreshBalance();
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [refreshBalance]);

  const initial = user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "G";
  const balance = user?.balance ?? 0;

  const handleLogout = () => {
    setShowDropdown(false);
    logout();
  };

  return (
    <header className="h-16 border-b border-white/10 flex items-center justify-between px-4 sm:px-6 bg-[#0B0F19]">
      <div className="flex items-center gap-3">
        <button
          onClick={() => onToggleSidebar?.()}
          className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-md hover:bg-white/5 touch-manipulation"
          aria-label="Open sidebar"
        >
          <Icon icon="tabler:menu-2" className="text-white text-xl" />
        </button>
        <h1 className="text-lg sm:text-xl font-semibold">Dashboard</h1>
      </div>

      <div className="flex items-center gap-6">
        <div className="text-sm text-gray-400">
          Balance:{" "}
          <span className="text-white font-semibold">
            ${balance.toLocaleString()}
          </span>
        </div>

        {/* Profile Icon with Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-black font-bold hover:bg-primary/80 transition cursor-pointer"
          >
            {initial}
          </button>

          {/* Dropdown Menu */}
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-[#0B0F19] rounded-lg border border-white/10 shadow-lg z-50">
              <div className="p-4 border-b border-white/10">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-black font-bold">
                    {initial}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{user?.name || "User"}</p>
                    <p className="text-gray-400 text-xs">{user?.email}</p>
                  </div>
                </div>
              </div>

              <div className="p-3 border-b border-white/10">
                <p className="text-gray-400 text-xs">Account Balance</p>
                <p className="text-cyan-400 font-semibold text-lg">${balance.toLocaleString()}</p>
              </div>

              <div className="p-3">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition font-semibold text-sm"
                >
                  <Icon icon="tabler:logout" className="text-18" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Close dropdown when clicking outside */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}
        />
      )}
    </header>
  );
}
