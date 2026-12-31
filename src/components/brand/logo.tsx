import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("h-9 w-9", className)} aria-hidden>
      <defs>
        <linearGradient id="bmw-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3ddcff" />
          <stop offset="1" stopColor="#2f6bff" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="#0a1020" />
      <path d="M20 7c-4.5 6-8 10.2-8 14.6A8 8 0 0 0 20 30a8 8 0 0 0 8-8.4C28 17.2 24.5 13 20 7z" fill="url(#bmw-g)" />
      <path d="M15.5 22.5c.6 2.4 2.4 3.9 4.6 4.1" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity=".9" />
      <circle cx="29.5" cy="10.5" r="1.6" fill="#7eeaff" />
      <circle cx="33" cy="15" r="1" fill="#7eeaff" opacity=".7" />
    </svg>
  );
}

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cn("font-display text-lg font-bold tracking-tight", dark ? "text-white" : "text-ink-900")}>
        BookMy<span className="text-aqua-500">Wash.lk</span>
      </span>
    </Link>
  );
}
