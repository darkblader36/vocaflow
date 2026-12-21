import React from "react";

export default function ProgressBar({ pct, colorClass = "bg-indigo-600", trackClass = "bg-stone-100" }) {
  return (
    <div className={`h-2 ${trackClass} rounded-full overflow-hidden`}>
      <div className={`h-full ${colorClass} transition-all`} style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  );
}
