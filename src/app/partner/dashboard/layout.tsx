import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/shell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/partner/dashboard", label: "Overview", icon: "LayoutDashboard" },
  { href: "/partner/dashboard/appointments", label: "Appointments", icon: "CalendarDays" },
  { href: "/partner/dashboard/services", label: "Services", icon: "Sparkles" },
  { href: "/partner/dashboard/profile", label: "Shop profile", icon: "Store" },
  { href: "/partner/dashboard/employees", label: "Employees", icon: "Users" },
  { href: "/partner/dashboard/revenue", label: "Revenue & payouts", icon: "Wallet" },
];

export default async function PartnerDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/partner/dashboard");
  if (user.role !== "SHOP_OWNER" && user.role !== "SUPER_ADMIN") redirect("/account");
  const shopName = user.shopOwner?.shops[0]?.name ?? "Partner Studio";
  return (
    <DashboardShell
      title={shopName}
      roleLabel="Shop Partner"
      userName={user.name}
      userEmail={user.email}
      nav={NAV}
    >
      {children}
    </DashboardShell>
  );
}
