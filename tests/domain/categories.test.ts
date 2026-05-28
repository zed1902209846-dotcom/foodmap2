import { describe, expect, it } from "vitest";
import { categorizeOsmTags, normalizeCuisineTags } from "@/lib/categories";

describe("categorizeOsmTags", () => {
  it("maps supported OSM food tags to display categories", () => {
    expect(categorizeOsmTags({ amenity: "restaurant" })).toBe("Restaurant");
    expect(categorizeOsmTags({ amenity: "cafe" })).toBe("Cafe");
    expect(categorizeOsmTags({ amenity: "fast_food" })).toBe("Fast Food");
    expect(categorizeOsmTags({ amenity: "food_court" })).toBe("Food Court");
    expect(categorizeOsmTags({ shop: "bakery" })).toBe("Bakery");
  });

  it("normalizes semicolon separated cuisine tags for filtering", () => {
    expect(normalizeCuisineTags("malaysian; chinese ;Coffee_shop;")).toEqual([
      "malaysian",
      "chinese",
      "coffee shop",
    ]);
  });
});
