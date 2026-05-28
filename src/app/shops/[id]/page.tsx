import Link from "next/link";
import { notFound } from "next/navigation";
import { getShopDetail } from "@/lib/data";

export default async function ShopPage({ params }: { params: { id: string } }) {
  const shop = await getShopDetail(params.id);
  if (!shop) notFound();

  return (
    <main className="min-h-screen bg-rice px-6 py-8 text-ink">
      <div className="mx-auto max-w-3xl">
        <Link className="text-sm font-medium text-moss underline" href="/">
          Back to map
        </Link>
        <p className="mt-8 text-sm font-medium text-moss">{shop.category}</p>
        <h1 className="mt-1 text-4xl font-semibold tracking-normal">{shop.name}</h1>
        <p className="mt-3 text-stone-700">{shop.address ?? "Address unavailable"}</p>
        <div className="mt-6 grid gap-3 border-y border-stone-200 py-5 sm:grid-cols-3">
          <div>
            <p className="text-sm text-stone-500">Rating</p>
            <p className="text-lg font-semibold">{shop.averageRating ?? "No rating"}</p>
          </div>
          <div>
            <p className="text-sm text-stone-500">Reviews</p>
            <p className="text-lg font-semibold">{shop.reviewCount}</p>
          </div>
          <div>
            <p className="text-sm text-stone-500">Hours</p>
            <p className="text-lg font-semibold">{shop.openingHours ?? "Unknown"}</p>
          </div>
        </div>
        <section className="mt-8">
          <h2 className="text-xl font-semibold">Approved reviews</h2>
          <div className="mt-4 grid gap-3">
            {shop.reviews.map((review) => (
              <article key={review.id} className="rounded-md border border-stone-200 bg-white p-4">
                <p className="font-semibold">{review.rating}/5</p>
                <p className="mt-2 text-sm leading-6 text-stone-700">{review.text}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
