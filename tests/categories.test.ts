import { describe, expect, it } from "vitest";
import { mapOsmTagsToCategory, normalizeCuisineTags } from "@/lib/categories";

describe("category mapping", () => {
  it("maps supported OSM food tags to display categories", () => {
    expect(mapOsmTagsToCategory({ amenity: "restaurant" })).toBe("Restaurant");
    expect(mapOsmTagsToCategory({ amenity: "cafe" })).toBe("Cafe");
    expect(mapOsmTagsToCategory({ amenity: "fast_food" })).toBe("Fast Food");
    expect(mapOsmTagsToCategory({ amenity: "food_court" })).toBe("Food Court");
    expect(mapOsmTagsToCategory({ shop: "bakery" })).toBe("Bakery");
  });

  it("normalizes cuisine tags into lower-case unique filter values", () => {
    expect(normalizeCuisineTags("malaysian;chinese;malaysian_food")).toEqual([
      "malaysian",
      "chinese",
      "malaysian food"
    ]);
  });
});
