"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";

type PasswordInputProps = {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
  id?: string;
  name?: string;
  minLength?: number;
  autoComplete?: string;
};

export default function PasswordInput({
  value,
  onChange,
  placeholder = "Password",
  required,
  className = "",
  id,
  name,
  minLength,
  autoComplete,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <input
        type={showPassword ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        name={name}
        id={id}
        autoComplete={autoComplete}
        className={`w-full rounded-lg bg-white/5 px-4 py-3 pr-11 outline-none text-white ${className}`}
      />
      <button
        type="button"
        onClick={() => setShowPassword((p) => !p)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white focus:outline-none"
        tabIndex={-1}
        aria-label={showPassword ? "Hide password" : "Show password"}
      >
        <Icon icon={showPassword ? "mdi:eye-off" : "mdi:eye"} className="text-xl" />
      </button>
    </div>
  );
}
