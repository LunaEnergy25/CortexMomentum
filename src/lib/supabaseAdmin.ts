import "server-only";

/* Server-side Supabase REST calls with the service-role key. Used only for
   public.events and public.intake_sessions, which have RLS on and no policies,
   so the anon key can reach neither. */

export function adminConfigured(): boolean {
  return !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;
}

export function adminFetch(path: string, init: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("supabase service role is not configured");
  return fetch(`${url}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...init.headers },
  });
}
