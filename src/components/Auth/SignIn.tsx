"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import PasswordInput from "@/components/Common/PasswordInput";

const SignIn = () => {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: String(email).trim().toLowerCase(), password }),
      });

      let data: { message?: string; token?: string } = {};
      try {
        data = await res.json();
      } catch {
        // Server returned non-JSON (e.g. 503 HTML page)
        if (res.status === 502 || res.status === 503) {
          toast.error("Server unavailable. Please try again in a moment.");
        } else {
          toast.error("Something went wrong. Please try again.");
        }
        setLoading(false);
        return;
      }

      if (!res.ok) {
        const errorMsg = data.message || (res.status === 401 ? "Wrong password or email." : "Login failed.");
        toast.error(errorMsg);
        setLoading(false);
        return;
      }

      if (!data.token) {
        toast.error("Invalid response. Please try again.");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", data.token);
      login();
      toast.success("Logged in successfully!");
      router.push("/dashboard");
    } catch (err) {
      toast.error("Network or server error. Please try again.");
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="mb-6 text-2xl font-semibold text-white">Sign In</h2>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none text-white"
        />
        <PasswordInput
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="border-0"
        />
        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm text-cyan-400 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-emerald-400 py-3 font-semibold text-black disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
};

export default SignIn;

