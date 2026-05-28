import type { ShopSummary } from "@/lib/shops";

export type Review = {
  id: string;
  shopId: string;
  rating: number;
  nickname: string | null;
  text: string;
  recommendedDishes: string | null;
  visitDate: string | null;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
};

export type ShopDetail = ShopSummary & {
  address: string | null;
  phone: string | null;
  website: string | null;
  openingHours: string | null;
  source: string;
  sourceUrl: string;
};

export const sampleShops: ShopDetail[] = [
  {
    id: "demo-restaurant-1",
    name: "Village Park Restaurant",
    category: "Restaurant",
    cuisine: ["Malaysian", "Nasi Lemak"],
    averageRating: 4.8,
    reviewCount: 42,
    latitude: 3.1368,
    longitude: 101.6235,
    address: "Damansara Utama, Petaling Jaya",
    phone: null,
    website: null,
    openingHours: "Breakfast and lunch hours vary",
    source: "openstreetmap",
    sourceUrl: "https://www.openstreetmap.org/"
  },
  {
    id: "demo-cafe-1",
    name: "Bean Brothers PJ",
    category: "Cafe",
    cuisine: ["Coffee", "Bakery"],
    averageRating: 4.5,
    reviewCount: 18,
    latitude: 3.1039,
    longitude: 101.6262,
    address: "Sunway Damansara, Petaling Jaya",
    phone: null,
    website: null,
    openingHours: "09:00-18:00",
    source: "openstreetmap",
    sourceUrl: "https://www.openstreetmap.org/"
  },
  {
    id: "demo-foodcourt-1",
    name: "SS2 Food Court",
    category: "Food court",
    cuisine: ["Chinese", "Hawker"],
    averageRating: 4.2,
    reviewCount: 27,
    latitude: 3.1186,
    longitude: 101.6228,
    address: "SS2, Petaling Jaya",
    phone: null,
    website: null,
    openingHours: null,
    source: "openstreetmap",
    sourceUrl: "https://www.openstreetmap.org/"
  },
  {
    id: "demo-bakery-1",
    name: "PJ Bakery House",
    category: "Bakery",
    cuisine: ["Bakery"],
    averageRating: null,
    reviewCount: 0,
    latitude: 3.1072,
    longitude: 101.642,
    address: "Section 14, Petaling Jaya",
    phone: null,
    website: null,
    openingHours: null,
    source: "openstreetmap",
    sourceUrl: "https://www.openstreetmap.org/"
  }
];

export const sampleReviews: Review[] = [
  {
    id: "review-1",
    shopId: "demo-restaurant-1",
    rating: 5,
    nickname: "A local regular",
    text: "Rich sambal, quick turnover, and worth going early before the queue builds.",
    recommendedDishes: "Nasi lemak ayam goreng",
    visitDate: "2026-05-20",
    status: "approved",
    createdAt: "2026-05-20T08:00:00.000Z"
  },
  {
    id: "review-2",
    shopId: "demo-cafe-1",
    rating: 4,
    nickname: null,
    text: "Reliable espresso and a quiet enough space for a short afternoon break.",
    recommendedDishes: "Flat white",
    visitDate: "2026-05-21",
    status: "approved",
    createdAt: "2026-05-21T08:00:00.000Z"
  },
  {
    id: "review-3",
    shopId: "demo-foodcourt-1",
    rating: 4,
    nickname: "SS2 supper fan",
    text: "Good variety at night. The best stalls change by day, so check what is open.",
    recommendedDishes: "Char kuey teow",
    visitDate: "2026-05-22",
    status: "approved",
    createdAt: "2026-05-22T08:00:00.000Z"
  }
];
