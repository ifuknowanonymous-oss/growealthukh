"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const menu = [
  { name: "Dashboard", path: "/dashboard" },
  { name: "Deposit", path: "/dashboard/deposit" },
  { name: "Profit History", path: "/dashboard/profits" },
  { name: "Withdraw", path: "/dashboard/withdraw" },
  { name: "Referral", path: "/dashboard/referral" },
  { name: "Plans", path: "/dashboard/invest" },
];

export default function Sidebar({ mobile, onClose }: { mobile?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const { logout } = useAuth();

  // Base classes: hidden on small screens unless mobile mode is active
  const baseClass = mobile
    ? "w-64 bg-[#0B0F19] border-r border-white/10 flex flex-col h-full"
    : "hidden md:flex md:w-64 bg-[#0B0F19] border-r border-white/10 flex-col";

  return (
    <aside className={baseClass}>
      {/* Mobile close control */}
      {mobile && (
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div className="text-lg font-bold text-primary">GroWealth</div>
          {onClose && (
            <button onClick={onClose} className="p-2 rounded-md hover:bg-white/5">
              ✕
            </button>
          )}
        </div>
      )}

      {/* LOGO (desktop) */}
      {!mobile && <div className="p-6 text-2xl font-bold text-primary">GroWealth</div>}

      {/* MENU */}
      <nav className="flex-1 px-4 space-y-2 py-4">
        {menu.map((item) => (
          <Link
            key={`${item.path}-${item.name}`}
            href={item.path}
            className={`block px-4 py-3 rounded-lg transition ${
              pathname === item.path ? "bg-primary text-black" : "hover:bg-white/10 text-gray-300"
            }`}
          >
            {item.name}
          </Link>
        ))}
      </nav>

      {/* LOGOUT */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={logout}
          className="w-full py-3 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

