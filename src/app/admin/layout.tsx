import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/shell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Overview", icon: "LayoutDashboard" },
  { href: "/admin/queue", label: "Live queue", icon: "Radio" },
  { href: "/admin/shops", label: "Shops & approvals", icon: "Store" },
  { href: "/admin/customers", label: "Customers", icon: "Users" },
  { href: "/admin/bookings", label: "All bookings", icon: "CalendarCheck" },
  { href: "/admin/commissions", label: "Commissions & payouts", icon: "Percent" },
  { href: "/admin/content", label: "CMS & coupons", icon: "Tag" },
  { href: "/admin/reports", label: "Reports & export", icon: "BarChart3" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "SUPER_ADMIN") redirect("/account");
  return (
    <DashboardShell
      title="Platform Console"
      roleLabel="Super Admin"
      userName={user.name}
      userEmail={user.email}
      dark
      nav={NAV}
    >
      {children}
    </DashboardShell>
  );
}
