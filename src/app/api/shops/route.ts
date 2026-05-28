import { listShops } from "@/lib/data";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const shops = await listShops({
    bbox: url.searchParams.get("bbox") ?? undefined,
    category: url.searchParams.get("category") ?? undefined,
    cuisine: url.searchParams.get("cuisine") ?? undefined,
    rating: url.searchParams.get("rating") ?? undefined,
    query: url.searchParams.get("query") ?? undefined,
  });

  return Response.json({
    shops,
    attribution: {
      label: "Shop seed data © OpenStreetMap contributors",
      url: "https://www.openstreetmap.org/copyright",
    },
  });
}
