import Link from "next/link";
import { Heart } from "lucide-react";
import { ShopCard } from "@/components/marketplace/shop-card";
import { Card, EmptyState } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { getPublicShops, getUserFavouriteIds } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AccountFavouritesPage() {
  const user = (await getCurrentUser())!;
  const [favIds, shops] = await Promise.all([getUserFavouriteIds(user.id), getPublicShops()]);
  const favSet = new Set(favIds);
  const saved = shops.filter((s) => favSet.has(s.id));

  return (
    <div>
      {saved.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Heart className="h-6 w-6" />}
            title="No saved shops yet"
            description="Tap the heart icon on any shop to keep it handy."
            action={<Link href="/explore" className="rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white">Explore shops</Link>}
          />
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {saved.map((s, i) => (
            <ShopCard key={s.id} shop={s} favourite index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
