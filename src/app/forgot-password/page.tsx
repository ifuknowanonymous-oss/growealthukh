"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Enter your email");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to send reset link");
        return;
      }
      toast.success("If an account exists, we sent a reset link to your email.");
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] flex items-center justify-center p-4">
      <div className="bg-[#0B0F19] p-8 rounded-xl w-full max-w-md border border-white/10">
        <h1 className="text-2xl font-semibold text-white mb-2">Forgot password?</h1>
        <p className="text-gray-400 text-sm mb-6">
          Enter your email and we&apos;ll send you a link to reset your password.
        </p>
        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-400 outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-cyan-400 py-3 font-semibold text-black disabled:opacity-60 hover:bg-cyan-500"
            >
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>
        ) : (
          <p className="text-gray-400 text-sm">
            Check your inbox (and spam folder). Click the link in the email to set a new password.
          </p>
        )}
        <Link
          href="/signin"
          className="mt-6 inline-block text-cyan-400 text-sm hover:underline"
        >
          ← Back to sign in
        </Link>
      </div>
    </div>
  );
}
