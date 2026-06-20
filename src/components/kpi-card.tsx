import * as React from "react";

type KpiTone = "primary" | "info" | "success" | "warning" | "neutral";

const TONE_CLASSES: Record<KpiTone, string> = {
  primary: "text-indigo-700 bg-indigo-50",
  info: "text-sky-600 bg-sky-50",
  success: "text-emerald-600 bg-emerald-50",
  warning: "text-amber-700 bg-amber-50",
  neutral: "text-slate-500 bg-slate-100",
};

export function KpiCard({
  icon: Icon,
  label,
  value,
  tone,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  tone: KpiTone;
  hint?: string;
}) {
  const toneClass = TONE_CLASSES[tone];
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
      <div className={`flex h-10 w-10 items-center justify-center rounded-md ${toneClass}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-xs uppercase tracking-wider text-slate-500">{label}</div>
        <div className="text-2xl font-semibold tabular-nums text-slate-900">{value}</div>
        {hint && <div className="mt-0.5 text-[11px] text-slate-400">{hint}</div>}
      </div>
    </div>
  );
}
