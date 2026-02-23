"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Dashboard/Sidebar";
import Topbar from "@/components/Dashboard/Topbar";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { isLoggedIn, authReady } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    if (!isLoggedIn) router.push("/");
  }, [authReady, isLoggedIn, router]);

  if (!authReady) return null;
  if (!isLoggedIn) return null;

  return (
    <div className="flex min-h-screen bg-[#070B14] text-white">
      <Sidebar />

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full">
            <Sidebar mobile onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onToggleSidebar={() => setSidebarOpen(true)} />
        <main className="p-4 sm:p-6 overflow-x-hidden min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

