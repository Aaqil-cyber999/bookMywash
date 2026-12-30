import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/shell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/account", label: "Overview", icon: "LayoutDashboard" },
  { href: "/account/bookings", label: "My bookings", icon: "CalendarCheck" },
  { href: "/account/favourites", label: "Saved shops", icon: "Heart" },
  { href: "/account/vehicles", label: "My vehicles", icon: "Car" },
  { href: "/account/notifications", label: "Notifications", icon: "Bell" },
  { href: "/account/profile", label: "Profile & security", icon: "Settings" },
];

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  return (
    <DashboardShell
      title="My Account"
      roleLabel="Customer"
      userName={user.name}
      userEmail={user.email}
      nav={NAV}
    >
      {children}
    </DashboardShell>
  );
}
