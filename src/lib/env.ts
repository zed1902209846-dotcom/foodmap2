export function getEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getOptionalEnv(name: string): string | null {
  return process.env[name] ?? null;
}

export function parsePetalingJayaBbox(value = process.env.PETALING_JAYA_BBOX): {
  south: number;
  west: number;
  north: number;
  east: number;
} {
  const fallback = "3.03,101.55,3.2,101.72";
  const source = value || fallback;
  const [south, west, north, east] = source.split(",").map(Number);

  if ([south, west, north, east].some((part) => Number.isNaN(part))) {
    throw new Error("PETALING_JAYA_BBOX must be south,west,north,east");
  }

  return { south, west, north, east };
}
