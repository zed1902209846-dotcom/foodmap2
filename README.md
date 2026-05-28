# FoodMap Petaling Jaya

Desktop-first food discovery MVP for Petaling Jaya. The public site shows OSM-seeded food shops on an interactive MapLibre map, supports category/cuisine/rating filters, and lets anonymous visitors submit reviews that stay pending until moderated.

## Stack

- Next.js App Router, TypeScript, Tailwind
- MapLibre GL JS with OpenStreetMap raster tiles
- Supabase Postgres for `shops`, `reviews`, and `import_runs`
- Vitest and Testing Library

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Without Supabase environment variables, the app uses sample Petaling Jaya shop data. With Supabase configured, apply `supabase/schema.sql`, then run:

```bash
npm run import:osm
```

## Data Attribution

Initial shop data is imported from OpenStreetMap through Overpass. Keep visible OSM attribution in public map views and review the ODbL requirements before publishing derived datasets.

## Useful Commands

```bash
npm test
npm run build
npm run import:osm
```
