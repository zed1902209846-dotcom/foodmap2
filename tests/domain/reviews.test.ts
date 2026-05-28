import { describe, expect, it } from "vitest";
import {
  aggregateApprovedReviews,
  hashReviewerIp,
  reviewSubmissionSchema,
} from "@/lib/reviews";

describe("reviewSubmissionSchema", () => {
  it("accepts anonymous reviews and defaults them to pending", () => {
    const parsed = reviewSubmissionSchema.parse({
      rating: 5,
      nickname: "",
      body: "Excellent char kuey teow.",
      visitDate: "2026-05-20",
      recommendedDishes: "Char kuey teow, iced kopi",
      website: "",
    });

    expect(parsed.status).toBe("pending");
    expect(parsed.nickname).toBeNull();
    expect(parsed.recommendedDishes).toEqual(["Char kuey teow", "iced kopi"]);
  });

  it("rejects spam honeypot submissions and invalid ratings", () => {
    expect(() =>
      reviewSubmissionSchema.parse({
        rating: 6,
        body: "spam",
        website: "filled-by-bot",
      }),
    ).toThrow();
  });
});

describe("aggregateApprovedReviews", () => {
  it("only counts approved reviews in public ratings", () => {
    const result = aggregateApprovedReviews([
      { rating: 5, status: "approved" },
      { rating: 3, status: "pending" },
      { rating: 1, status: "rejected" },
      { rating: 4, status: "approved" },
    ]);

    expect(result).toEqual({ averageRating: 4.5, reviewCount: 2 });
  });
});

describe("hashReviewerIp", () => {
  it("creates stable non-reversible hashes for rate limiting", async () => {
    await expect(hashReviewerIp("203.0.113.1")).resolves.toMatch(/^[a-f0-9]{64}$/);
    await expect(hashReviewerIp("203.0.113.1")).resolves.toBe(await hashReviewerIp("203.0.113.1"));
  });
});
