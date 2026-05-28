import { requireAdmin } from "@/lib/admin";
import { getPendingReviews } from "@/lib/data";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (admin instanceof Response) return admin;

  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const reviews = await getPendingReviews(
    status === "approved" || status === "rejected" ? status : "pending",
  );

  return Response.json({ reviews });
}
