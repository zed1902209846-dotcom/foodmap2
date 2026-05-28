"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import React from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import type { ShopDetail } from "@/lib/sample-data";
import { filterShops } from "@/lib/shops";

type ShopExplorerProps = {
  initialShops: ShopDetail[];
};

export function ShopExplorer({ initialShops }: ShopExplorerProps) {
  const [category, setCategory] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [rating, setRating] = useState("");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(initialShops[0]?.id ?? "");
  const [reviewMessage, setReviewMessage] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);

  const filteredShops = useMemo(
    () =>
      filterShops(initialShops, {
        category: category || undefined,
        cuisine: cuisine || undefined,
        rating: rating || undefined,
        query: query || undefined,
      }),
    [category, cuisine, initialShops, query, rating],
  );
  const selectedShop =
    filteredShops.find((shop) => shop.id === selectedId) ?? filteredShops[0] ?? initialShops[0];

  const categories = useMemo(
    () => Array.from(new Set(initialShops.map((shop) => shop.category))).sort(),
    [initialShops],
  );
  const cuisines = useMemo(
    () => Array.from(new Set(initialShops.flatMap((shop) => shop.cuisine))).sort(),
    [initialShops],
  );

  useEffect(() => {
    if (process.env.NODE_ENV === "test" || !mapContainerRef.current || mapRef.current) return;

    let active = true;
    void import("maplibre-gl").then((maplibre) => {
      if (!active || !mapContainerRef.current) return;
      const initialCenter: [number, number] = selectedShop
        ? [selectedShop.longitude, selectedShop.latitude]
        : [101.625, 3.115];
      const map = new maplibre.Map({
        container: mapContainerRef.current,
        center: initialCenter,
        zoom: selectedShop ? 16 : 12,
        style: "https://tiles.versatiles.org/assets/styles/colorful/style.json",
      });
      map.on("error", (event) => {
        console.error("[maplibre]", event.error ?? event);
      });

      filteredShops.forEach((shop) => {
        const marker = document.createElement("button");
        marker.className = "map-pin";
        marker.type = "button";
        marker.title = shop.name;
        marker.addEventListener("click", () => setSelectedId(shop.id));
        new maplibre.Marker({ element: marker })
          .setLngLat([shop.longitude, shop.latitude])
          .addTo(map);
      });

      mapRef.current = map;
    });

    return () => {
      active = false;
    };
  }, [filteredShops]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedShop) return;
    map.flyTo({ center: [selectedShop.longitude, selectedShop.latitude], zoom: 16, speed: 1.2 });
  }, [selectedShop?.id, selectedShop?.latitude, selectedShop?.longitude]);

  return (
    <main className="min-h-screen bg-rice text-ink">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[420px_minmax(0,1fr)]">
        <aside className="flex min-h-screen flex-col border-r border-stone-200 bg-white">
          <header className="border-b border-stone-200 px-6 py-5">
            <p className="text-sm font-medium uppercase tracking-[0.08em] text-moss">Petaling Jaya</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-normal">FoodMap Petaling Jaya</h1>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Browse OSM-seeded food spots, compare community ratings, and submit reviews for moderation.
            </p>
          </header>

          <section className="grid gap-3 border-b border-stone-200 px-6 py-4">
            <label className="grid gap-1 text-sm font-medium">
              Search
              <input
                className="h-10 rounded border border-stone-300 px-3 text-sm"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Shop, cuisine, neighborhood"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 text-sm font-medium">
                Category
                <select
                  className="h-10 rounded border border-stone-300 px-3 text-sm"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  <option value="">All</option>
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm font-medium">
                Minimum rating
                <select
                  className="h-10 rounded border border-stone-300 px-3 text-sm"
                  value={rating}
                  onChange={(event) => setRating(event.target.value)}
                >
                  <option value="">Any</option>
                  <option value="4">4.0+</option>
                  <option value="4.5">4.5+</option>
                </select>
              </label>
            </div>
            <label className="grid gap-1 text-sm font-medium">
              Cuisine
              <select
                className="h-10 rounded border border-stone-300 px-3 text-sm"
                value={cuisine}
                onChange={(event) => setCuisine(event.target.value)}
              >
                <option value="">All</option>
                {cuisines.map((item) => (
                  <option key={item} value={item}>
                    {formatLabel(item)}
                  </option>
                ))}
              </select>
            </label>
          </section>

          <div className="px-6 py-3 text-sm text-stone-600">{filteredShops.length} places visible</div>
        </aside>

        <section className="grid min-h-screen grid-rows-[minmax(360px,1fr)_auto] bg-stone-100">
          <div className="relative">
            <div ref={mapContainerRef} className="h-full min-h-[420px] w-full bg-[#d9e2d0]" aria-label="Food shop map" />
            <div className="absolute bottom-3 left-3 rounded bg-white/95 px-3 py-2 text-xs text-stone-700 shadow">
              Shop seed data from{" "}
              <a className="font-medium underline" href="https://www.openstreetmap.org/copyright">
                OpenStreetMap contributors
              </a>
            </div>
          </div>

          {selectedShop ? (
            <ShopDetailPanel
              isSubmitting={isSubmittingReview}
              message={reviewMessage}
              shop={selectedShop}
              onSubmit={async (formData) => {
                setIsSubmittingReview(true);
                setReviewMessage("");
                const response = await fetch(`/api/shops/${selectedShop.id}/reviews`, {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify(Object.fromEntries(formData.entries())),
                });
                const body = (await response.json()) as { message?: string; error?: string };
                setReviewMessage(body.message ?? body.error ?? "Unable to submit review.");
                setIsSubmittingReview(false);
              }}
            />
          ) : null}
        </section>
      </div>
    </main>
  );
}

function ShopDetailPanel({
  isSubmitting,
  message,
  onSubmit,
  shop,
}: {
  isSubmitting: boolean;
  message: string;
  onSubmit: (formData: FormData) => Promise<void>;
  shop: ShopDetail;
}) {
  return (
    <section className="border-t border-stone-200 bg-white px-6 py-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <p className="text-sm font-medium text-moss">{shop.category}</p>
          <h2 className="text-2xl font-semibold tracking-normal">{shop.name}</h2>
          <div className="mt-2 flex flex-wrap gap-2 text-sm text-stone-600">
            <span>{shop.averageRating ? `${shop.averageRating.toFixed(1)} avg rating` : "No public rating yet"}</span>
            <span>{shop.reviewCount} approved reviews</span>
            <span>{shop.openingHours ?? "Opening hours unknown"}</span>
          </div>
          <p className="mt-3 text-sm leading-6 text-stone-700">{shop.address ?? "Address unavailable"}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {shop.cuisine.map((item) => (
              <span key={item} className="rounded bg-stone-100 px-2 py-1 text-xs text-stone-700">
                {formatLabel(item)}
              </span>
            ))}
          </div>
        </div>

        <form
          className="grid gap-3 rounded-md border border-stone-200 bg-rice p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void onSubmit(new FormData(event.currentTarget));
          }}
        >
          <h3 className="text-base font-semibold">Anonymous review</h3>
          <label className="grid gap-1 text-sm font-medium">
            Review rating
            <select name="rating" className="h-10 rounded border border-stone-300 px-3">
              <option value="5">5 - Excellent</option>
              <option value="4">4 - Good</option>
              <option value="3">3 - Okay</option>
              <option value="2">2 - Poor</option>
              <option value="1">1 - Bad</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Your review
            <textarea name="body" className="min-h-24 rounded border border-stone-300 p-3" maxLength={1000} />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Recommended dishes
            <input name="recommendedDishes" className="h-10 rounded border border-stone-300 px-3" />
          </label>
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" />
          {message ? <p className="text-sm font-medium text-moss">{message}</p> : null}
          <button className="h-10 rounded bg-moss px-4 text-sm font-semibold text-white" disabled={isSubmitting}>
            {isSubmitting ? "Submitting" : "Submit for moderation"}
          </button>
        </form>
      </div>
    </section>
  );
}

function formatLabel(value: string) {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}
