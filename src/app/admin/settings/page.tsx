"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import PasswordInput from "@/components/Common/PasswordInput";

// Prevent static generation - uses client-side hooks
export const dynamic = 'force-dynamic';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  createdAt: string;
}

export default function AdminSettings() {
  const router = useRouter();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [newAdminName, setNewAdminName] = useState("");
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const isAdmin = localStorage.getItem("isAdmin");

    if (!token || !isAdmin) {
      router.push("/admin/login");
      return;
    }

    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch("/api/admin/admins", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 403 || res.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setAdmins(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      toast.error("Failed to fetch admins");
    } finally {
      setLoading(false);
    }
  };

  const createNewAdmin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newAdminName || !newAdminEmail || !newAdminPassword) {
      toast.error("Please fill all fields");
      return;
    }

    setCreatingAdmin(true);
    const token = localStorage.getItem("token");

    try {
      const res = await fetch("/api/admin/create-admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newAdminName,
          email: newAdminEmail,
          password: newAdminPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Failed to create admin");
        return;
      }

      toast.success("Admin user created successfully");
      setNewAdminName("");
      setNewAdminEmail("");
      setNewAdminPassword("");
      fetchAdmins();
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setCreatingAdmin(false);
    }
  };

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
            <Link href="/admin/dashboard" className="text-cyan-400 hover:underline text-sm mb-2">
              ← Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-white">Settings</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Current Admins */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4">Current Admin Users</h2>
            {admins.length === 0 ? (
              <p className="text-gray-400">No admin users found</p>
            ) : (
              <div className="space-y-3">
                {admins.map((admin) => (
                  <div
                    key={admin.id}
                    className="bg-[#0B0F19] p-4 rounded-lg border border-white/10"
                  >
                    <p className="font-semibold text-white">{admin.name}</p>
                    <p className="text-gray-400 text-sm">{admin.email}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Created: {new Date(admin.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Create New Admin */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4">Create New Admin</h2>
            <form onSubmit={createNewAdmin} className="space-y-4 bg-[#0B0F19] p-6 rounded-xl border border-white/10">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Name</label>
                <input
                  type="text"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="Admin name"
                  className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none border border-white/10 focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Email</label>
                <input
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none border border-white/10 focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Password</label>
                <PasswordInput
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  placeholder="Enter password"
                  className="border border-white/10 focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                disabled={creatingAdmin}
                className="w-full rounded-lg bg-cyan-400 py-3 font-semibold text-black disabled:opacity-60 hover:bg-cyan-500 transition"
              >
                {creatingAdmin ? "Creating..." : "Create Admin User"}
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
