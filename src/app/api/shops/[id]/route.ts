import { getShopDetail } from "@/lib/data";

export async function GET(_request: Request, context: { params: { id: string } }) {
  const shop = await getShopDetail(context.params.id);
  if (!shop) {
    return Response.json({ error: "Shop not found" }, { status: 404 });
  }

  return Response.json({ shop });
}
