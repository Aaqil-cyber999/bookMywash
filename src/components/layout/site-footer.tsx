import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";

const COLS = [
  {
    title: "Discover",
    links: [
      { href: "/explore", label: "Explore shops" },
      { href: "/services", label: "All services" },
      { href: "/explore?sort=rating", label: "Top rated" },
      { href: "/explore?category=ceramic-coating", label: "Ceramic coating" },
      { href: "/#offers", label: "Offers & coupons" },
    ],
  },
  {
    title: "Cities",
    links: ["Colombo", "Nugegoda", "Dehiwala", "Kandy", "Galle", "Negombo"].map((c) => ({
      href: `/explore?city=${encodeURIComponent(c)}`,
      label: `Car wash in ${c}`,
    })),
  },
  {
    title: "For business",
    links: [
      { href: "/partner", label: "Become a partner" },
      { href: "/partner/register", label: "Register your shop" },
      { href: "/login", label: "Partner sign in" },
      { href: "/support", label: "Partner support" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/support", label: "Help centre" },
      { href: "/support#policies", label: "Cancellation policy" },
      { href: "/support#policies", label: "Terms of service" },
      { href: "/support#policies", label: "Privacy policy" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-ink-radial relative overflow-hidden text-white">
      <div className="container-page relative py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Logo dark />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-300">
              Sri Lanka&apos;s premium marketplace for car washing and detailing. Your ride deserves a fresh start.
            </p>
            <div className="mt-6 space-y-2.5 text-sm text-ink-300">
              <p className="flex items-center gap-2.5"><MapPin className="h-4 w-4 text-aqua-400" /> Level 12, World Trade Center, Colombo 01</p>
              <p className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-aqua-400" /> +94 11 777 9274</p>
              <p className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-aqua-400" /> support@bookmywash.lk</p>
            </div>
          </div>
          {COLS.map((c) => (
            <div key={c.title}>
              <h4 className="text-sm font-semibold text-white">{c.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-ink-300 transition hover:text-aqua-300">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-ink-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} BookMyWash.lk (Pvt) Ltd. All rights reserved. Prices shown in Sri Lankan Rupees (LKR).</p>
          <p className="font-medium text-ink-300">
            A <span className="font-semibold text-aqua-300">Zyntrolabs</span> product ·{" "}
            <a href="mailto:zyntrolabz@gmail.com" className="text-ink-300 transition hover:text-aqua-300">
              zyntrolabz@gmail.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
