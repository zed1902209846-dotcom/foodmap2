import { createAnonClient } from "@/lib/supabase/server";

const hasSupabaseEnv =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export type AdminContext = {
  userId: string;
};

export async function requireAdmin(request: Request): Promise<AdminContext | Response> {
  if (!hasSupabaseEnv) {
    const expected = process.env.ADMIN_DEMO_KEY;
    const received = request.headers.get("x-admin-demo-key");
    if (expected && received === expected) {
      return { userId: "demo-admin" };
    }

    return Response.json({ error: "Admin authentication required" }, { status: 401 });
  }

  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!token) {
    return Response.json({ error: "Admin authentication required" }, { status: 401 });
  }

  const supabase = createAnonClient(token);
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return Response.json({ error: "Admin authentication required" }, { status: 401 });
  }

  return { userId: data.user.id };
}
