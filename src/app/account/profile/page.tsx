import { ProfileClient } from "@/components/dashboard/profile-client";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = (await getCurrentUser())!;
  return (
    <ProfileClient
      user={{
        name: user.name,
        email: user.email,
        phone: user.phone,
        defaultCity: user.customerProfile?.defaultCity ?? "Colombo",
        address: user.customerProfile?.address ?? "",
      }}
    />
  );
}
