import "server-only";

/* Server-side Supabase REST calls with a service-role key. There are two separate
   Supabase projects, and neither falls back to the other:
   - site project   (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY): public.events
   - intake project (INTAKE_SUPABASE_URL, INTAKE_SUPABASE_SERVICE_ROLE_KEY): public.intake_sessions
   Both tables have RLS on and no policies, so an anon key can reach neither. */

function restFetch(url: string, key: string, path: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  return fetch(`${url}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...init.headers },
  });
}

export function adminConfigured(): boolean {
  return !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;
}

/** Site project. Never use for client intake data. */
export async function adminFetch(path: string, init: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("supabase service role is not configured");
  return restFetch(url, key, path, init, timeoutMs);
}

/** Dedicated client-intake project. */
export async function intakeFetch(path: string, init: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  const url = process.env.INTAKE_SUPABASE_URL;
  const key = process.env.INTAKE_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("intake supabase project is not configured");
  return restFetch(url, key, path, init, timeoutMs);
}
