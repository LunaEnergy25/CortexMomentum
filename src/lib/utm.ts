/* Link attribution, cookieless: nothing is written to the browser's storage.
   Tags are read from the page URL and appended to the on-site links that
   matter (/read, /go/book). Between client-side navigations they are held in
   a module variable, so they are gone on reload or when the tab closes. */

export const ATTR_KEYS = ["src", "utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
export type AttrKey = (typeof ATTR_KEYS)[number];
export type Attribution = Partial<Record<AttrKey, string>>;

const ALLOWLIST_SRC = new Set(["li_prof", "li_feat", "li_post", "li_dm"]);

/** Lowercase tag made of a-z, 0-9, _ and -; null when nothing is left. */
export function cleanTag(v: unknown, max = 60): string | null {
  if (typeof v !== "string") return null;
  return v.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, max) || null;
}

export function parseAttribution(params: URLSearchParams): Attribution {
  const found: Attribution = {};
  for (const k of ATTR_KEYS) {
    const v = cleanTag(params.get(k));
    if (v && (k !== "src" || ALLOWLIST_SRC.has(v))) found[k] = v;
  }
  return found;
}

/** Allowlisted li_* tags map to LinkedIn; anything else maps to null. */
export function mapSrcAttribution(src: unknown): { source: string | null; source_detail: string | null } {
  return typeof src === "string" && ALLOWLIST_SRC.has(src)
    ? { source: "linkedin", source_detail: src }
    : { source: null, source_detail: null };
}

let landed: Attribution = {};

/** Browser only. Tags on the current URL win; otherwise the ones this page view arrived with. */
export function readUtm(): Attribution {
  const found = parseAttribution(new URLSearchParams(window.location.search));
  if (Object.keys(found).length) landed = found;
  return landed;
}

export function attributionQuery(): string {
  return new URLSearchParams(readUtm()).toString();
}

export function appendAttribution(href: string, query: string): string {
  return query ? `${href}${href.includes("?") ? "&" : "?"}${query}` : href;
}
