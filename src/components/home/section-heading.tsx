import { FadeIn } from "@/components/ui/motion";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  dark = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <FadeIn className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <p className={cn("mb-2 text-xs font-semibold uppercase tracking-[0.16em]", dark ? "text-aqua-300" : "text-aqua-600")}>
            {eyebrow}
          </p>
        )}
        <h2 className={cn("font-display text-2xl font-bold sm:text-3xl", dark ? "text-white" : "text-ink-900")}>
          {title}
        </h2>
        {subtitle && <p className={cn("mt-2 max-w-xl text-sm sm:text-base", dark ? "text-ink-300" : "text-ink-500")}>{subtitle}</p>}
      </div>
      {action}
    </FadeIn>
  );
}
