"use client";

import { useState } from "react";
import { COUNTRIES } from "@/utils/countries";
import { DIAL_CODES } from "@/utils/dialCodes";
import toast from "react-hot-toast";
import PasswordInput from "@/components/Common/PasswordInput";

interface SignupFormProps {
  onSuccess?: () => void;
}

export default function SignupForm({ onSuccess }: SignupFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    country: "",
    mobileNumber: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password || !formData.country || !formData.mobileNumber) {
      toast.error("Please fill all fields");
      return;
    }

    if (!formData.email.toLowerCase().endsWith("@gmail.com")) {
      toast.error("Please use a Gmail address (example@gmail.com)");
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
          ...formData,
          mobileNumber: `${DIAL_CODES[formData.country] || ""}${formData.mobileNumber}`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Registration failed");
        return;
      }

      localStorage.setItem("token", data.token);
      toast.success("Registration successful!");
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="text"
        name="name"
        placeholder="Full Name"
        value={formData.name}
        onChange={handleChange}
        className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none"
        required
      />
      <input
        type="email"
        name="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleChange}
        className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none"
        required
      />
      <PasswordInput
        name="password"
        placeholder="Password"
        value={formData.password}
        onChange={handleChange}
        required
        className="text-gray-200"
      />
      <select
        name="country"
        value={formData.country}
        onChange={handleChange}
        className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none text-gray-200"
        required
      >
        <option value="">Select Country</option>
        {COUNTRIES.map((country) => (
          <option key={country} value={country}>
            {country}
          </option>
        ))}
      </select>
      <input
        type="tel"
        name="mobileNumber"
        placeholder="Mobile Number"
        value={formData.mobileNumber}
        onChange={handleChange}
        className="w-full rounded-lg bg-white/5 px-4 py-3 outline-none"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-cyan-400 py-3 font-semibold text-black disabled:opacity-50"
      >
        {loading ? "Creating Account..." : "Create Account"}
      </button>
    </form>
  );
}
  