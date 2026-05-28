import { createServiceClient } from "@/lib/supabase/server";
import { sampleReviews, sampleShops, type Review, type ShopDetail } from "@/lib/sample-data";
import type { ReviewInput, ReviewStatus } from "@/lib/reviews";
import type { ShopFilters, ShopSummary } from "@/lib/shops";

const hasSupabaseEnv =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) &&
  Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

export async function listShops(filters: ShopFilters = {}): Promise<ShopSummary[]> {
  if (!hasSupabaseEnv) {
    const { filterShops } = await import("@/lib/shops");
    return filterShops(sampleShops, filters);
  }

  const supabase = createServiceClient();
  let query = supabase.from("shops").select("*");

  if (filters.category) query = query.eq("category", filters.category);
  if (filters.cuisine) query = query.contains("cuisine", [filters.cuisine]);

  const { data, error } = await query.order("name").limit(300);
  if (error) throw error;

  const shops = await withRatingSummaries(data.map(mapShopRowToDetail));
  const { filterShops } = await import("@/lib/shops");
  return filterShops(shops, filters);
}

export async function getShopDetail(id: string): Promise<(ShopDetail & { reviews: Review[] }) | null> {
  if (!hasSupabaseEnv) {
    const shop = sampleShops.find((item) => item.id === id);
    if (!shop) return null;
    return {
      ...shop,
      reviews: sampleReviews.filter((review) => review.shopId === id && review.status === "approved")
    };
  }

  const supabase = createServiceClient();
  const [{ data: shop, error: shopError }, { data: reviews, error: reviewsError }] = await Promise.all([
    supabase.from("shops").select("*").eq("id", id).single(),
    supabase
      .from("reviews")
      .select("*")
      .eq("shop_id", id)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
  ]);

  if (shopError) return null;
  if (reviewsError) throw reviewsError;

  const detail = mapShopRowToDetail(shop);
  const mappedReviews = reviews.map(mapReviewRow);
  const approvedSummary = await withRatingSummaries([detail]);

  return {
    ...detail,
    averageRating: approvedSummary[0]?.averageRating ?? null,
    reviewCount: approvedSummary[0]?.reviewCount ?? 0,
    reviews: mappedReviews
  };
}

export async function getPendingReviews(status: ReviewStatus = "pending") {
  if (!hasSupabaseEnv) {
    return sampleReviews.filter((review) => review.status === status);
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*, shops(name)")
    .eq("status", status)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function createReview(
  shopId: string,
  input: ReviewInput,
  ipHash: string | null,
): Promise<Review> {
  if (!hasSupabaseEnv) {
    return {
      id: `local-${Date.now()}`,
      shopId,
      rating: input.rating,
      nickname: input.nickname,
      text: input.text,
      recommendedDishes: input.recommendedDishes.join(", "),
      visitDate: input.visitDate,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("reviews")
    .insert({
      shop_id: shopId,
      rating: input.rating,
      nickname: input.nickname,
      text: input.text,
      visit_date: input.visitDate,
      recommended_dishes: input.recommendedDishes.join(", ") || null,
      status: "pending",
      ip_hash: ipHash,
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapReviewRow(data);
}

export async function moderateReview(
  reviewId: string,
  status: "approved" | "rejected",
  moderatedBy: string,
): Promise<Review> {
  if (!hasSupabaseEnv) {
    const existing = sampleReviews.find((review) => review.id === reviewId);
    return {
      ...(existing ?? {
        id: reviewId,
        shopId: "unknown",
        rating: 5,
        nickname: null,
        text: "Local demo review",
        recommendedDishes: null,
        visitDate: null,
        createdAt: new Date().toISOString(),
      }),
      status,
    };
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("reviews")
    .update({
      status,
      moderated_at: new Date().toISOString(),
      moderated_by: moderatedBy,
    })
    .eq("id", reviewId)
    .select("*")
    .single();

  if (error) throw error;
  return mapReviewRow(data);
}

async function withRatingSummaries(shops: ShopDetail[]): Promise<ShopDetail[]> {
  if (!hasSupabaseEnv) return shops;

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("shop_id,rating,status")
    .eq("status", "approved");

  if (error) throw error;

  const byShop = new Map<string, { total: number; count: number }>();
  for (const review of data) {
    const entry = byShop.get(review.shop_id) ?? { total: 0, count: 0 };
    entry.total += review.rating;
    entry.count += 1;
    byShop.set(review.shop_id, entry);
  }

  return shops.map((shop) => {
    const summary = byShop.get(shop.id);
    return {
      ...shop,
      averageRating: summary ? Math.round((summary.total / summary.count) * 10) / 10 : null,
      reviewCount: summary?.count ?? 0
    };
  });
}

function mapShopRowToDetail(row: {
  id: string;
  name: string;
  category: string;
  cuisine: string[];
  latitude: number;
  longitude: number;
  address: string | null;
  phone: string | null;
  website: string | null;
  opening_hours: string | null;
  source: string;
}): ShopDetail {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    cuisine: row.cuisine ?? [],
    averageRating: null,
    reviewCount: 0,
    latitude: row.latitude,
    longitude: row.longitude,
    address: row.address,
    phone: row.phone,
    website: row.website,
    openingHours: row.opening_hours,
    source: row.source,
    sourceUrl: "https://www.openstreetmap.org/"
  };
}

function mapReviewRow(row: {
  id: string;
  shop_id: string;
  rating: number;
  nickname: string | null;
  text: string;
  recommended_dishes: string | null;
  visit_date: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}): Review {
  return {
    id: row.id,
    shopId: row.shop_id,
    rating: row.rating,
    nickname: row.nickname,
    text: row.text,
    recommendedDishes: row.recommended_dishes,
    visitDate: row.visit_date,
    status: row.status,
    createdAt: row.created_at
  };
}
