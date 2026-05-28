export type ShopSummary = {
  id: string;
  name: string;
  category: string;
  cuisine: string[];
  cuisine_tags?: string[];
  averageRating: number | null;
  average_rating?: number | null;
  reviewCount: number;
  review_count?: number;
  latitude: number;
  longitude: number;
};

export type ShopFilters = {
  category?: string;
  cuisine?: string;
  minRating?: number;
  query?: string;
  bbox?: string;
  rating?: string;
};

export function filterShops<T extends ShopSummary>(shops: T[], filters: ShopFilters): T[] {
  const minRating =
    filters.minRating ?? (filters.rating ? Number.parseFloat(filters.rating) : undefined);
  const bbox = filters.bbox ? parseBbox(filters.bbox) : null;

  return shops.filter((shop) => {
    if (filters.category && shop.category !== filters.category) return false;
    const cuisines = shop.cuisine_tags ?? shop.cuisine;
    if (filters.cuisine && !cuisines.includes(filters.cuisine)) return false;
    if (
      minRating !== undefined &&
      ((shop.average_rating ?? shop.averageRating) === null ||
        (shop.average_rating ?? shop.averageRating ?? 0) < minRating)
    ) {
      return false;
    }
    if (
      bbox &&
      (shop.latitude < bbox.south ||
        shop.latitude > bbox.north ||
        shop.longitude < bbox.west ||
        shop.longitude > bbox.east)
    ) {
      return false;
    }
    if (filters.query) {
      const query = filters.query.toLowerCase();
      const haystack = [shop.name, shop.category, ...cuisines].join(" ").toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
}

export const filterShopsForMap = filterShops;

export function getUniqueCuisines(shops: Pick<ShopSummary, "cuisine">[]): string[] {
  return Array.from(new Set(shops.flatMap((shop) => shop.cuisine))).sort((a, b) =>
    a.localeCompare(b)
  );
}

function parseBbox(value: string) {
  const [south, west, north, east] = value.split(",").map(Number);
  if ([south, west, north, east].some((part) => Number.isNaN(part))) {
    throw new Error("bbox must be south,west,north,east");
  }
  return { south, west, north, east };
}
