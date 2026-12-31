import { redirect } from "next/navigation";
import { PartnerShell } from "@/components/dashboard/partner-shell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const PRIMARY_NAV = [
  { href: "/partner/dashboard", label: "Overview", icon: "LayoutDashboard" },
  { href: "/partner/dashboard/appointments", label: "Bookings", icon: "CalendarDays" },
  { href: "/partner/dashboard/services", label: "Services", icon: "Sparkles" },
  { href: "/partner/dashboard/profile", label: "Profile", icon: "Store" },
];

const SECONDARY_NAV = [
  { href: "/partner/dashboard/employees", label: "Employees", icon: "Users" },
  { href: "/partner/dashboard/revenue", label: "Revenue & payouts", icon: "Wallet" },
];

export default async function PartnerDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/partner/dashboard");
  if (user.role !== "SHOP_OWNER" && user.role !== "SUPER_ADMIN") redirect("/account");
  const shop = user.shopOwner?.shops[0];
  const shopName = shop?.name ?? "Partner Studio";
  const secondaryNav = [
    ...SECONDARY_NAV,
    ...(shop?.slug
      ? [{ href: `/shops/${shop.slug}`, label: "Public page", icon: "ExternalLink" }]
      : []),
  ];
  return (
    <PartnerShell
      shopName={shopName}
      shopSlug={shop?.slug}
      userName={user.name}
      userEmail={user.email}
      primaryNav={PRIMARY_NAV}
      secondaryNav={secondaryNav}
    >
      {children}
    </PartnerShell>
  );
}
