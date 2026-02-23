"use client";
import { useState, FormEvent, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { COUNTRIES } from "@/utils/countries";
import { DIAL_CODES } from "@/utils/dialCodes";
import toast from "react-hot-toast";
import PasswordInput from "@/components/Common/PasswordInput";

const AuthModal = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();
  const { login } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [countryCode, setCountryCode] = useState("");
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
    if (!e || !e.endsWith("@gmail.com")) {
      toast.error("Enter a valid Gmail address first");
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
    
    if (isSignup && (!name || !email || !password || !country || !mobileNumber)) {
      toast.error("Please fill all fields");
      return;
    }

    if (isSignup && !email.toLowerCase().endsWith("@gmail.com")) {
      toast.error("Please use a Gmail address (example@gmail.com)");
      return;
    }

    if (isSignup && (!otpSent || !otp || otp.length !== 6)) {
      toast.error("Please verify your email. Enter the 6-digit code we sent you.");
      return;
    }
    
    setLoading(true);

    try {
      const endpoint = isSignup ? "/api/auth/register" : "/api/auth/login";
      const body = isSignup
        ? { name, email, password, country, mobileNumber: `${countryCode || DIAL_CODES[country] || ""}${mobileNumber}`, referralCode: referralCode || undefined, otp }
        : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      let data: { message?: string; token?: string } = {};
      try {
        data = await res.json();
      } catch {
        if (res.status === 502 || res.status === 503) {
          toast.error("Server unavailable. Please try again in a moment.");
        } else {
          toast.error("Something went wrong. Please try again.");
        }
        setLoading(false);
        return;
      }

      if (!res.ok) {
        const errorMsg =
          data.message ||
          (res.status === 401 && !isSignup ? "Wrong password or email." : `${isSignup ? "Registration" : "Login"} failed`);
        toast.error(errorMsg);
        setLoading(false);
        return;
      }

      // Save token for authenticated requests
      if (data.token) localStorage.setItem("token", data.token);

      // Update client auth state
      login();

      // Close modal and go to dashboard
      onClose();
      router.push("/dashboard");
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-[#0B0F19] p-8 rounded-xl w-full max-w-[450px] text-white relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl"
        >
          ✕
        </button>
        <h2 className="text-2xl font-semibold mb-4">
          {isSignup ? "Create Account" : "Login"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Signup: show email + Get OTP first so it's never missed */}
          {isSignup && (
            <div className="space-y-2 p-3 rounded-lg bg-cyan-500/10 border border-cyan-400/30">
              <p className="text-sm font-medium text-cyan-400">Step 1: Verify your Gmail</p>
              <input
                type="email"
                placeholder="Email (Gmail)"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setOtpSent(false); }}
                required
                className="w-full p-3 rounded bg-white/5 border border-white/10 focus:border-cyan-400 outline-none text-white"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp || !email.trim()}
                className="w-full p-3 rounded bg-cyan-500 text-white font-medium hover:bg-cyan-600 disabled:opacity-50"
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
                  className="w-full p-3 rounded bg-white/5 border border-white/10 focus:border-cyan-400 outline-none text-white"
                />
              )}
            </div>
          )}
          {!isSignup && (
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-3 rounded bg-white/5 border border-white/10 focus:border-cyan-400 outline-none text-white"
            />
          )}
          {isSignup && (
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required={isSignup}
              className="w-full p-3 rounded bg-white/5 border border-white/10 focus:border-cyan-400 outline-none text-white"
            />
          )}
          <PasswordInput
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="p-3 border border-white/10 focus:border-cyan-400"
          />
          {!isSignup && (
            <div className="flex justify-end">
              <a
                href="/forgot-password"
                className="text-sm text-cyan-400 hover:underline"
              >
                Forgot password?
              </a>
            </div>
          )}
          {isSignup && (
            <>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required={isSignup}
                className="w-full p-3 rounded bg-[#0B0F19] border border-white/10 focus:border-cyan-400 outline-none text-white"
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
                  className="w-24 p-3 rounded bg-white/5 border border-white/10 focus:border-cyan-400 outline-none text-white"
                />
                <input
                  type="tel"
                  placeholder="Mobile Number"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  required={isSignup}
                  className="flex-1 p-3 rounded bg-white/5 border border-white/10 focus:border-cyan-400 outline-none text-white"
                />
              </div>
              <input
                type="text"
                placeholder="Referral Code (optional)"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                className="w-full p-3 rounded bg-white/5 border border-white/10 focus:border-cyan-400 outline-none text-white"
              />
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-400 py-3 rounded font-semibold disabled:opacity-60 mb-4 text-black hover:bg-cyan-500 transition"
          >
            {loading
              ? isSignup
                ? "Creating account..."
                : "Logging in..."
              : isSignup
              ? "Sign Up"
              : "Login"}
          </button>
        </form>

        <p className="text-sm mt-4 text-center text-gray-400">
          {isSignup ? "Already have an account?" : "No account?"}
          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup);
              setName("");
              setCountry("");
              setMobileNumber("");
              setReferralCode("");
            }}
            className="text-cyan-400 ml-2 hover:underline"
          >
            {isSignup ? "Login" : "Sign up"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthModal;
