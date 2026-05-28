import { describe, expect, it } from "vitest";
import { aggregateApprovedReviews, reviewInputSchema } from "@/lib/reviews";

describe("reviews", () => {
  it("accepts anonymous review input and defaults it to pending", () => {
    const review = reviewInputSchema.parse({
      rating: 5,
      nickname: "",
      text: "Great curry laksa, quick service.",
      visitDate: "2026-05-25",
      recommendedDishes: "Curry laksa, iced kopi"
    });

    expect(review.status).toBe("pending");
    expect(review.nickname).toBeNull();
  });

  it("only aggregates approved reviews", () => {
    expect(
      aggregateApprovedReviews([
        { rating: 5, status: "approved" },
        { rating: 3, status: "pending" },
        { rating: 1, status: "rejected" },
        { rating: 4, status: "approved" }
      ])
    ).toEqual({ averageRating: 4.5, reviewCount: 2 });
  });
});
