import { describe, expect, it } from "vitest";
import { GET as listShops } from "@/app/api/shops/route";
import { GET as getShop } from "@/app/api/shops/[id]/route";
import { POST as submitReview } from "@/app/api/shops/[id]/reviews/route";
import { GET as listAdminReviews } from "@/app/api/admin/reviews/route";
import { POST as approveReview } from "@/app/api/admin/reviews/[id]/approve/route";

describe("public shop API", () => {
  it("lists shops with filters and returns OSM attribution", async () => {
    const response = await listShops(
      new Request("http://localhost/api/shops?category=Restaurant&rating=4") as never,
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.attribution.label).toContain("OpenStreetMap");
    expect(body.shops.every((shop: { category: string }) => shop.category === "Restaurant")).toBe(true);
  });

  it("returns approved reviews for a shop detail", async () => {
    const response = await getShop(new Request("http://localhost/api/shops/demo-restaurant-1") as never, {
      params: { id: "demo-restaurant-1" },
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.shop.id).toBe("demo-restaurant-1");
    expect(body.shop.reviews.every((review: { status: string }) => review.status === "approved")).toBe(true);
  });
});

describe("review API", () => {
  it("creates anonymous reviews as pending", async () => {
    const response = await submitReview(
      new Request("http://localhost/api/shops/demo-restaurant-1/reviews", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.10" },
        body: JSON.stringify({
          rating: 5,
          body: "A useful local review for moderation.",
          recommendedDishes: "Nasi lemak",
          website: "",
        }),
      }) as never,
      { params: { id: "demo-restaurant-1" } },
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.review.status).toBe("pending");
    expect(body.message).toContain("review");
  });
});

describe("admin review API", () => {
  it("rejects unauthenticated admin review access", async () => {
    const response = await listAdminReviews(new Request("http://localhost/api/admin/reviews") as never);

    expect(response.status).toBe(401);
  });

  it("allows demo admin moderation with the configured header", async () => {
    process.env.ADMIN_DEMO_KEY = "test-admin-key";
    const response = await approveReview(
      new Request("http://localhost/api/admin/reviews/review-1/approve", {
        method: "POST",
        headers: { "x-admin-demo-key": "test-admin-key" },
      }) as never,
      { params: { id: "review-1" } },
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.review.status).toBe("approved");
  });
});
