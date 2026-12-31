/**
 * Optional Google Maps / Places live rating lookup.
 * Set GOOGLE_MAPS_API_KEY in .env to pull real Google Maps ratings.
 * Without a key, returns null so callers fall back cleanly to DB ratings.
 */
export interface GoogleRatingResult {
  rating: number;
  userRatingsTotal: number;
}

export async function fetchGoogleMapsRating(
  shopName: string,
  address: string
): Promise<GoogleRatingResult | null> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) return null;

  try {
    const query = encodeURIComponent(`${shopName}, ${address}`);
    const findRes = await fetch(
      `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${query}&inputtype=textquery&fields=place_id,rating,user_ratings_total&key=${apiKey}`,
      { next: { revalidate: 86400 } }
    );
    if (!findRes.ok) return null;
    const data = await findRes.json();
    const candidate = data?.candidates?.[0];
    if (!candidate?.rating) return null;
    return {
      rating: Number(candidate.rating),
      userRatingsTotal: Number(candidate.user_ratings_total ?? 0),
    };
  } catch {
    return null;
  }
}
