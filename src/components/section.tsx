import * as React from "react";
import { cn } from "@/lib/utils";

export function Section({
  title,
  description,
  right,
  className,
  children,
}: {
  title: string;
  description?: string;
  right?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-lg border border-slate-200 bg-white px-4 py-4 md:px-5",
        className
      )}
    >
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-xs text-slate-400">{description}</p>
          )}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}
