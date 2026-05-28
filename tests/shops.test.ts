import { describe, expect, it } from "vitest";
import { filterShops, getUniqueCuisines } from "@/lib/shops";

const shops = [
  {
    id: "1",
    name: "Village Nasi",
    category: "Restaurant",
    cuisine: ["Malaysian"],
    averageRating: 4.7,
    reviewCount: 5,
    latitude: 3.1,
    longitude: 101.62
  },
  {
    id: "2",
    name: "Bean Room",
    category: "Cafe",
    cuisine: ["Coffee", "Bakery"],
    averageRating: 3.9,
    reviewCount: 2,
    latitude: 3.11,
    longitude: 101.64
  }
];

describe("shop filtering", () => {
  it("filters shops by category, cuisine and minimum rating", () => {
    expect(
      filterShops(shops, {
        category: "Restaurant",
        cuisine: "Malaysian",
        minRating: 4.5
      })
    ).toHaveLength(1);
  });

  it("collects unique cuisines for filter controls", () => {
    expect(getUniqueCuisines(shops)).toEqual(["Bakery", "Coffee", "Malaysian"]);
  });
});
