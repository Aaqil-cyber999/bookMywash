import { ExploreClient } from "@/components/marketplace/explore-client";
import { getSession } from "@/lib/auth";
import { getCategories, getPublicShops, getUserFavouriteIds } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const [session, shops, categories] = await Promise.all([
    getSession(),
    getPublicShops(),
    getCategories(),
  ]);
  const favIds = await getUserFavouriteIds(session?.userId);
  const cities = [...new Set(shops.map((s) => s.city))].sort();

  return (
    <ExploreClient
      shops={shops}
      categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
      cities={cities}
      favIds={favIds}
      initial={{ q: sp.q, category: sp.category, city: sp.city, sort: sp.sort, view: sp.view, lat: sp.lat, lng: sp.lng }}
    />
  );
}
