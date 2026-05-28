export type OsmFoodTags = {
  amenity?: string;
  shop?: string;
};

const AMENITY_CATEGORY: Record<string, string> = {
  restaurant: "Restaurant",
  cafe: "Cafe",
  fast_food: "Fast Food",
  food_court: "Food Court"
};

const SHOP_CATEGORY: Record<string, string> = {
  bakery: "Bakery"
};

export function categorizeOsmTags(tags: OsmFoodTags): string {
  if (tags.amenity && AMENITY_CATEGORY[tags.amenity]) {
    return AMENITY_CATEGORY[tags.amenity];
  }

  if (tags.shop && SHOP_CATEGORY[tags.shop]) {
    return SHOP_CATEGORY[tags.shop];
  }

  return "Food";
}

export const mapOsmTagsToCategory = categorizeOsmTags;

export function normalizeCuisineTags(value?: string | null): string[] {
  if (!value) return [];

  const seen = new Set<string>();

  return value
    .split(/[;,]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => part.replace(/_/g, " ").toLowerCase())
    .filter((part) => {
      const key = part.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
