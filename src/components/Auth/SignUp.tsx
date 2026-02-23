"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { COUNTRIES } from "@/utils/countries";
import { DIAL_CODES } from "@/utils/dialCodes";
import toast from "react-hot-toast";
import PasswordInput from "@/components/Common/PasswordInput";

const SignUp = () => {
  const router = useRouter();
  const { login } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    const ref = searchParams?.get("ref");
    if (ref) setReferralCode(ref);
  }, [searchParams]);

  const handleSendOtp = async () => {
    const e = email.trim().toLowerCase();
    if (!e) {
      toast.error("Enter your email first");
      return;
    }
    if (!e.endsWith("@gmail.com")) {
      toast.error("Please use a Gmail address");
      return;
    }
    setSendingOtp(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: e }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to send code");
        return;
      }
      toast.success("Verification code sent to your email");
      setOtpSent(true);
      setOtp("");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!name || !email || !password || !country || !mobileNumber) {
      toast.error("Please fill all fields");
      return;
    }

    if (!email.toLowerCase().endsWith("@gmail.com")) {
      toast.error("Please use a Gmail address (example@gmail.com)");
      return;
    }

    if (!otpSent || !otp || otp.length !== 6) {
      toast.error("Please verify your email. Enter the 6-digit code we sent you.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          country,
          mobileNumber: `${countryCode || DIAL_CODES[country] || ""}${mobileNumber}`,
          referralCode: referralCode || undefined,
          otp,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Registration failed");
        return;
      }

      localStorage.setItem("token", data.token);
      login();
      toast.success("Account created successfully!");
      router.push("/dashboard");
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="mb-6 text-2xl font-semibold text-white">Create Account</h2>
      <form className="space-y-4" onSubmit={handleSubmit}>
        {/* Step 1: Verify Gmail first - visible at top */}
        <div className="space-y-2 p-3 rounded-lg bg-cyan-500/10 border border-cyan-400/30">
          <p className="text-sm font-medium text-cyan-400">Step 1: Verify your Gmail</p>
          <input
            type="email"
            placeholder="Email (Gmail)"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setOtpSent(false); }}
            required
            className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none text-white border border-white/10"
          />
          <button
            type="button"
            onClick={handleSendOtp}
            disabled={sendingOtp || !email.trim()}
            className="w-full rounded-lg bg-cyan-500 text-white px-4 py-3 font-medium hover:bg-cyan-600 disabled:opacity-50"
          >
            {sendingOtp ? "Sending..." : "Get OTP"}
          </button>
          {otpSent && (
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 6-digit code from email"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none text-white placeholder-gray-500 border border-white/10"
            />
          )}
        </div>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none text-white"
        />
        <PasswordInput
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="text-white"
        />
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          required
          className="w-full rounded-lg bg-[#0B0F19] border border-white/10 px-4 py-3 outline-none text-white focus:border-cyan-400"
        >
          <option value="" className="bg-[#0B0F19] text-white">Select Country</option>
          {COUNTRIES.map((c) => (
            <option key={c} value={c} className="bg-[#0B0F19] text-white">
              {c} {DIAL_CODES[c] ? `(${DIAL_CODES[c]})` : ""}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Code"
            value={countryCode || DIAL_CODES[country] || ""}
            onChange={(e) => setCountryCode(e.target.value)}
            className="w-24 rounded-lg bg-white/5 px-3 py-3 outline-none text-white"
          />
          <input
            type="tel"
            placeholder="Mobile Number"
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            required
            className="flex-1 rounded-lg bg-white/5 px-4 py-3 outline-none"
          />
        </div>
        <input
          type="text"
          placeholder="Referral Code (optional)"
          value={referralCode}
          onChange={(e) => setReferralCode(e.target.value)}
          className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-cyan-400 py-3 font-semibold text-black disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>
    </div>
  );
};

export default SignUp;

