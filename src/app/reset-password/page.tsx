"use client";

import { FormEvent, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import PasswordInput from "@/components/Common/PasswordInput";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams?.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error("Invalid reset link. Please use the link from your email.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to reset password");
        return;
      }
      toast.success("Password updated. You can sign in now.");
      setDone(true);
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center p-4">
        <div className="bg-[#0B0F19] p-8 rounded-xl w-full max-w-md border border-white/10 text-center">
          <p className="text-gray-400 mb-4">Invalid or missing reset link. Please request a new one from the forgot password page.</p>
          <Link href="/forgot-password" className="text-cyan-400 hover:underline">Forgot password</Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center p-4">
        <div className="bg-[#0B0F19] p-8 rounded-xl w-full max-w-md border border-white/10 text-center">
          <p className="text-white mb-4">Your password has been updated.</p>
          <Link href="/signin" className="text-cyan-400 hover:underline">Sign in</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070B14] flex items-center justify-center p-4">
      <div className="bg-[#0B0F19] p-8 rounded-xl w-full max-w-md border border-white/10">
        <h1 className="text-2xl font-semibold text-white mb-2">Set new password</h1>
        <p className="text-gray-400 text-sm mb-6">Enter your new password below.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordInput
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={6}
            className="border border-white/10 placeholder-gray-500 focus:border-cyan-400"
          />
          <PasswordInput
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            className="border border-white/10 placeholder-gray-500 focus:border-cyan-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-cyan-400 py-3 font-semibold text-black disabled:opacity-60 hover:bg-cyan-500"
          >
            {loading ? "Updating..." : "Update password"}
          </button>
        </form>
        <Link href="/signin" className="mt-6 inline-block text-cyan-400 text-sm hover:underline">
          ← Back to sign in
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#070B14] flex items-center justify-center text-white">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
