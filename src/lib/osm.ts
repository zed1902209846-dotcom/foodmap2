import { mapOsmTagsToCategory, normalizeCuisineTags } from "@/lib/categories";

export type BoundingBox = {
  south: number;
  west: number;
  north: number;
  east: number;
};

export type OsmElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: {
    lat: number;
    lon: number;
  };
  tags?: Record<string, string>;
};

export type NormalizedShop = {
  osmType: string;
  osmId: number;
  osm_type: string;
  osm_id: number;
  name: string;
  category: string;
  cuisine: string[];
  cuisine_tags: string[];
  latitude: number;
  longitude: number;
  address: string | null;
  phone: string | null;
  website: string | null;
  openingHours: string | null;
  source: "openstreetmap";
  sourceTags: Record<string, string>;
  source_tags: Record<string, string>;
};

export function buildOverpassQuery(bbox: BoundingBox | string): string {
  const parsed = typeof bbox === "string" ? parseBbox(bbox) : bbox;
  const bounds = `(${parsed.south},${parsed.west},${parsed.north},${parsed.east})`;

  return `
[out:json][timeout:60];
(
  node["amenity"~"^(restaurant|cafe|fast_food|food_court)$"]${bounds};
  way["amenity"~"^(restaurant|cafe|fast_food|food_court)$"]${bounds};
  relation["amenity"~"^(restaurant|cafe|fast_food|food_court)$"]${bounds};
  node["shop"="bakery"]${bounds};
  way["shop"="bakery"]${bounds};
    relation["shop"="bakery"]${bounds};
);
out center;
`.trim();
}

export function normalizeOsmElement(element: OsmElement): NormalizedShop {
  const tags = element.tags ?? {};
  const latitude = element.lat ?? element.center?.lat;
  const longitude = element.lon ?? element.center?.lon;
  const name = tags.name?.trim();

  if (!name || latitude === undefined || longitude === undefined) {
    throw new Error(`OSM element ${element.type}:${element.id} is missing name or coordinates`);
  }

  const cuisine = normalizeCuisineTags(tags.cuisine);

  return {
    osmType: element.type,
    osmId: element.id,
    osm_type: element.type,
    osm_id: element.id,
    name,
    category: mapOsmTagsToCategory(tags),
    cuisine,
    cuisine_tags: cuisine,
    latitude,
    longitude,
    address: formatAddress(tags),
    phone: tags.phone ?? tags["contact:phone"] ?? null,
    website: tags.website ?? tags["contact:website"] ?? null,
    openingHours: tags.opening_hours ?? null,
    source: "openstreetmap",
    sourceTags: tags,
    source_tags: tags
  };
}

export function dedupeImportedShops(shops: NormalizedShop[]): NormalizedShop[] {
  const byOsmId = new Map<string, NormalizedShop>();
  const result: NormalizedShop[] = [];

  for (const shop of shops) {
    const osmKey = `${shop.osmType}:${shop.osmId}`;
    if (byOsmId.has(osmKey)) continue;
    byOsmId.set(osmKey, shop);

    const duplicateNearbyName = result.some(
      (existing) =>
        normalizeName(existing.name) === normalizeName(shop.name) &&
        distanceMeters(existing.latitude, existing.longitude, shop.latitude, shop.longitude) <= 20
    );
    if (duplicateNearbyName) continue;

    result.push(shop);
  }

  return result;
}

export const dedupeShops = dedupeImportedShops;

function parseBbox(value: string): BoundingBox {
  const [south, west, north, east] = value.split(",").map(Number);
  if ([south, west, north, east].some((part) => Number.isNaN(part))) {
    throw new Error("Bounding box must be south,west,north,east");
  }
  return { south, west, north, east };
}

function normalizeName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function distanceMeters(latA: number, lonA: number, latB: number, lonB: number): number {
  const earthRadiusMeters = 6371000;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRadians(latB - latA);
  const dLon = toRadians(lonB - lonA);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(latA)) * Math.cos(toRadians(latB)) * Math.sin(dLon / 2) ** 2;

  return 2 * earthRadiusMeters * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatAddress(tags: Record<string, string>): string | null {
  const parts = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:suburb"],
    tags["addr:city"],
    tags["addr:postcode"]
  ].filter(Boolean);

  return parts.length ? parts.join(", ") : null;
}
