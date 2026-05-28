export default function AdminReviewsPage() {
  return (
    <main className="min-h-screen bg-rice px-6 py-8 text-ink">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-medium uppercase tracking-[0.08em] text-moss">Admin</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-normal">Review moderation</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-700">
          Connect Supabase auth for production moderation. In local development, API moderation can be tested with
          the configured demo admin header.
        </p>
      </div>
    </main>
  );
}
