import { createReview } from "@/lib/data";
import { hashReviewerIp, reviewSubmissionSchema } from "@/lib/reviews";

export async function POST(request: Request, context: { params: { id: string } }) {
  const payload = await request.json();
  const parsed = reviewSubmissionSchema.parse(payload);
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const review = await createReview(context.params.id, parsed, await hashReviewerIp(ip));

  return Response.json(
    {
      review,
      message: "Thanks. Your review is pending moderation before it appears publicly.",
    },
    { status: 201 },
  );
}
