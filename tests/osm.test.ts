import { describe, expect, it } from "vitest";
import { buildOverpassQuery, normalizeOsmElement } from "@/lib/osm";

describe("OSM import helpers", () => {
  it("builds a bounded Overpass query for supported PJ food POIs", () => {
    const query = buildOverpassQuery({
      south: 3.03,
      west: 101.55,
      north: 3.2,
      east: 101.72
    });

    expect(query).toContain('node["amenity"~"^(restaurant|cafe|fast_food|food_court)$"]');
    expect(query).toContain('way["shop"="bakery"]');
    expect(query).toContain("(3.03,101.55,3.2,101.72)");
  });

  it("normalizes OSM elements into shop records with source metadata", () => {
    const shop = normalizeOsmElement({
      type: "node",
      id: 123,
      lat: 3.11,
      lon: 101.63,
      tags: {
        name: "Nasi Lemak PJ",
        amenity: "restaurant",
        cuisine: "malaysian;breakfast",
        "addr:street": "Jalan 52/8",
        phone: "+60 12-000 0000",
        opening_hours: "Mo-Fr 08:00-18:00"
      }
    });

    expect(shop).toMatchObject({
      osmType: "node",
      osmId: 123,
      name: "Nasi Lemak PJ",
      category: "Restaurant",
      latitude: 3.11,
      longitude: 101.63,
      cuisine: ["malaysian", "breakfast"],
      source: "openstreetmap"
    });
    expect(shop.address).toBe("Jalan 52/8");
  });
});
