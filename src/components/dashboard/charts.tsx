import { DynamicIcon } from "@/components/ui/dynamic-icon";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  sub,
  icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: string;
  tone?: "default" | "aqua" | "green" | "amber" | "blue";
}) {
  const tones = {
    default: "bg-ink-100 text-ink-700 dark:bg-white/10 dark:text-ink-200",
    aqua: "bg-aqua-400/15 text-aqua-700 dark:text-aqua-300",
    green: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    amber: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    blue: "bg-electric-500/10 text-electric-600 dark:text-electric-400",
  };
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card sm:p-5 dark:border-white/10 dark:bg-[#0d1424]">
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-ink-400">{label}</p>
          <p className="mt-1 truncate font-display text-lg font-bold text-ink-900 sm:mt-1.5 sm:text-2xl dark:text-white">{value}</p>
          {sub && <p className="mt-1 line-clamp-1 text-[11px] text-ink-400 sm:text-xs">{sub}</p>}
        </div>
        <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10", tones[tone])}>
          <DynamicIcon name={icon} className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
        </div>
      </div>
    </div>
  );
}

export function BarChart({
  data,
  valuePrefix = "",
  color = "bg-aqua-500",
}: {
  data: { label: string; value: number }[];
  valuePrefix?: string;
  color?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex h-52 items-end gap-2 sm:gap-3">
      {data.map((d) => {
        const pct = Math.max(4, Math.round((d.value / max) * 100));
        return (
          <div key={d.label} className="group flex flex-1 flex-col items-center gap-2">
            <div className="relative flex h-44 w-full items-end justify-center">
              <div className="absolute -top-6 hidden rounded-md bg-ink-900 px-2 py-0.5 text-[10px] font-semibold text-white group-hover:block whitespace-nowrap">
                {valuePrefix}{d.value.toLocaleString("en-LK")}
              </div>
              <div
                className={cn("w-full max-w-[44px] rounded-t-xl transition-all group-hover:opacity-85", color)}
                style={{ height: `${pct}%` }}
              />
            </div>
            <span className="text-[11px] font-medium text-ink-400">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
