import { describe, expect, it } from "vitest";
import {
  buildOverpassQuery,
  dedupeImportedShops,
  normalizeOsmElement,
} from "@/lib/osm";

describe("buildOverpassQuery", () => {
  it("limits the import to supported food POI tags inside a bbox", () => {
    const query = buildOverpassQuery("3.05,101.55,3.18,101.68");

    expect(query).toContain('node["amenity"~"^(restaurant|cafe|fast_food|food_court)$"](3.05,101.55,3.18,101.68)');
    expect(query).toContain('way["shop"="bakery"](3.05,101.55,3.18,101.68)');
    expect(query).toContain("out center;");
    expect(query).not.toContain("out center tags");
  });
});

describe("normalizeOsmElement", () => {
  it("converts node and way elements into importable shop rows", () => {
    const node = normalizeOsmElement({
      type: "node",
      id: 42,
      lat: 3.12,
      lon: 101.62,
      tags: {
        name: "Restoran PJ",
        amenity: "restaurant",
        cuisine: "malaysian;chinese",
        "addr:street": "Jalan 20/13",
        phone: "+60 3 1234 5678",
      },
    });

    expect(node).toMatchObject({
      osm_type: "node",
      osm_id: 42,
      name: "Restoran PJ",
      category: "Restaurant",
      latitude: 3.12,
      longitude: 101.62,
      cuisine_tags: ["malaysian", "chinese"],
      address: "Jalan 20/13",
      phone: "+60 3 1234 5678",
    });
  });
});

describe("dedupeImportedShops", () => {
  it("deduplicates by OSM id first, then normalized nearby name", () => {
    const shops = [
      normalizeOsmElement({ type: "node", id: 1, lat: 3.1, lon: 101.6, tags: { name: "Kopi PJ", amenity: "cafe" } }),
      normalizeOsmElement({ type: "node", id: 1, lat: 3.1, lon: 101.6, tags: { name: "Kopi PJ", amenity: "cafe" } }),
      normalizeOsmElement({ type: "way", id: 2, center: { lat: 3.10008, lon: 101.60008 }, tags: { name: " kopi pj ", amenity: "cafe" } }),
      normalizeOsmElement({ type: "node", id: 3, lat: 3.14, lon: 101.67, tags: { name: "Kopi PJ", amenity: "cafe" } }),
    ];

    expect(dedupeImportedShops(shops)).toHaveLength(2);
  });
});
