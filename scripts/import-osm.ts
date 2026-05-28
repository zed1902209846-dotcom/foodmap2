import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parsePetalingJayaBbox } from "@/lib/env";
import { buildOverpassQuery, dedupeImportedShops, normalizeOsmElement, type OsmElement } from "@/lib/osm";
import { createServiceClient } from "@/lib/supabase/server";

const DEFAULT_OVERPASS_URLS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter"
];
const USER_AGENT = "foodmap-pj-import/0.1";

loadLocalEnv();

async function main() {
  const bbox = parsePetalingJayaBbox();
  const bboxString = `${bbox.south},${bbox.west},${bbox.north},${bbox.east}`;
  const query = buildOverpassQuery(bbox);
  const response = await fetchOverpass(query);

  const payload = (await response.json()) as { elements?: OsmElement[] };
  const errors: string[] = [];
  const normalized = (payload.elements ?? []).flatMap((element) => {
    try {
      return [normalizeOsmElement(element)];
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
      return [];
    }
  });
  const deduped = dedupeImportedShops(normalized);

  const supabase = createServiceClient();
  const { error } = await supabase.from("shops").upsert(
    deduped.map((shop) => ({
      osm_type: shop.osm_type,
      osm_id: shop.osm_id,
      name: shop.name,
      category: shop.category,
      cuisine: shop.cuisine_tags,
      latitude: shop.latitude,
      longitude: shop.longitude,
      address: shop.address,
      phone: shop.phone,
      website: shop.website,
      opening_hours: shop.openingHours,
      source: shop.source,
      source_tags: shop.source_tags,
    })),
    { onConflict: "osm_type,osm_id" },
  );

  if (error) throw error;

  await supabase.from("import_runs").insert({
    bbox: bboxString,
    imported_count: deduped.length,
    skipped_count: normalized.length - deduped.length,
    errors,
  });

  console.log(`Imported ${deduped.length} shops from ${normalized.length} normalized OSM food POIs.`);
  if (errors.length) {
    console.log(`Skipped ${errors.length} invalid OSM elements.`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

function loadLocalEnv() {
  for (const file of [".env.local", ".env"]) {
    const path = resolve(process.cwd(), file);
    if (!existsSync(path)) continue;

    for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;

      const equalsIndex = trimmed.indexOf("=");
      if (equalsIndex === -1) continue;

      const key = trimmed.slice(0, equalsIndex).trim();
      const rawValue = trimmed.slice(equalsIndex + 1).trim();
      if (!key || process.env[key]) continue;

      process.env[key] = rawValue.replace(/^['"]|['"]$/g, "");
    }
  }
}

async function fetchOverpass(query: string): Promise<Response> {
  const urls = process.env.OVERPASS_URL
    ? [process.env.OVERPASS_URL]
    : DEFAULT_OVERPASS_URLS;
  const errors: string[] = [];

  for (const url of urls) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          "user-agent": USER_AGENT
        },
        body: new URLSearchParams({ data: query }),
      });

      if (response.ok) {
        console.log(`Fetched OSM data from ${url}.`);
        return response;
      }

      const body = await response.text();
      errors.push(`${url} returned ${response.status}: ${body.slice(0, 300)}`);
    } catch (error) {
      errors.push(`${url} failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  throw new Error(`All Overpass endpoints failed.\n${errors.join("\n")}`);
}
