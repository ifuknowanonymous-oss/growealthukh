"use client";
import React, { useEffect, useState } from "react";

type Props = {
  lastProfitDate?: string | Date | null;
  frequency?: "daily" | "weekly";
};

function formatDuration(ms: number) {
  if (ms <= 0) return "00:00:00";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600)
    .toString()
    .padStart(2, "0");
  const minutes = Math.floor((totalSeconds % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

const PlanTimer: React.FC<Props> = ({ lastProfitDate, frequency = "daily" }) => {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const last = lastProfitDate ? new Date(lastProfitDate) : null;
  const requiredHours = frequency === "weekly" ? 24 * 7 : 24;
  const nextTimestamp = last ? new Date(last.getTime() + requiredHours * 60 * 60 * 1000) : null;

  const remainingMs = nextTimestamp ? nextTimestamp.getTime() - now.getTime() : null;

  return (
    <div className="flex flex-col">
      {nextTimestamp ? (
        <>
          <span className="text-sm text-gray-300">Next: {nextTimestamp.toUTCString()}</span>
          <span className="text-xs text-indigo-300">{formatDuration(remainingMs ?? 0)}</span>
        </>
      ) : (
        <span className="text-sm text-yellow-300">Not started</span>
      )}
    </div>
  );
};

export default PlanTimer;
