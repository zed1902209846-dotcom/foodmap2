import { requireAdmin } from "@/lib/admin";
import { moderateReview } from "@/lib/data";

export async function POST(request: Request, context: { params: { id: string } }) {
  const admin = await requireAdmin(request);
  if (admin instanceof Response) return admin;

  const review = await moderateReview(context.params.id, "rejected", admin.userId);

  return Response.json({ review });
}
