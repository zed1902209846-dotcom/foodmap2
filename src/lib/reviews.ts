import { z } from "zod";
import { createHash } from "node:crypto";

export const REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

const nullableTrimmedString = z
  .string()
  .trim()
  .transform((value) => (value.length ? value : null));

export const reviewInputSchema = z
  .object({
    rating: z.coerce.number().int().min(1).max(5),
    nickname: nullableTrimmedString.nullish().transform((value) => value ?? null),
    text: z.string().trim().min(8).max(1000).optional(),
    body: z.string().trim().min(8).max(1000).optional(),
    visitDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable()
      .optional()
      .transform((value) => value ?? null),
    recommendedDishes: nullableTrimmedString
      .nullish()
      .transform((value) => value?.split(",").map((item) => item.trim()).filter(Boolean) ?? null),
    website: z.string().max(0).optional(),
    status: z.enum(REVIEW_STATUSES).optional().default("pending")
  })
  .transform((value) => {
    const text = value.text ?? value.body;
    if (!text) {
      throw new Error("Review text is required");
    }

    return {
      ...value,
      text,
      body: text,
      recommendedDishes: value.recommendedDishes ?? [],
    };
  })
  .refine((value) => !value.website, {
    message: "Spam check failed",
    path: ["website"]
  });

export type ReviewInput = z.infer<typeof reviewInputSchema>;
export const reviewSubmissionSchema = reviewInputSchema;

export type ReviewForAggregation = {
  rating: number;
  status: ReviewStatus;
};

export function aggregateApprovedReviews(reviews: ReviewForAggregation[]): {
  averageRating: number | null;
  reviewCount: number;
} {
  const approved = reviews.filter((review) => review.status === "approved");

  if (!approved.length) {
    return { averageRating: null, reviewCount: 0 };
  }

  const total = approved.reduce((sum, review) => sum + review.rating, 0);

  return {
    averageRating: Math.round((total / approved.length) * 10) / 10,
    reviewCount: approved.length
  };
}

export async function hashReviewerIp(ip: string): Promise<string> {
  return createHash("sha256").update(`foodmap-pj:${ip}`).digest("hex");
}
