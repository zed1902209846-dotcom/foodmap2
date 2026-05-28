import { describe, expect, it } from "vitest";
import { filterShopsForMap } from "@/lib/shops";

const shops = [
  { id: "1", name: "A", category: "Cafe", cuisine_tags: ["coffee"], average_rating: 4.7, review_count: 4, latitude: 3.1, longitude: 101.6 },
  { id: "2", name: "B", category: "Restaurant", cuisine_tags: ["malaysian"], average_rating: 3.8, review_count: 2, latitude: 3.2, longitude: 101.7 },
  { id: "3", name: "C", category: "Bakery", cuisine_tags: [], average_rating: null, review_count: 0, latitude: 3.12, longitude: 101.62 },
];

describe("filterShopsForMap", () => {
  it("filters by bbox, category, cuisine, and minimum approved rating", () => {
    const filtered = filterShopsForMap(shops, {
      bbox: "3.05,101.55,3.15,101.65",
      category: "Cafe",
      cuisine: "coffee",
      rating: "4",
    });

    expect(filtered.map((shop) => shop.id)).toEqual(["1"]);
  });
});
