import { after, type NextRequest } from "next/server";
import { BOOKING_URL } from "@/lib/links";
import { logEvent } from "@/lib/serverEvents";

export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview/i;

/* Every on-site booking link lands here: log the click, then go to the
   calendar. The write runs after the response, so it can't delay or break it. */
export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  if (!BOT.test(req.headers.get("user-agent") ?? "")) {
    after(() =>
      logEvent({
        event: "book_click",
        src: q.get("src"),
        utm_source: q.get("utm_source"),
        utm_medium: q.get("utm_medium"),
        utm_campaign: q.get("utm_campaign"),
        from: q.get("from"),
      }),
    );
  }
  return new Response(null, { status: 302, headers: { Location: BOOKING_URL, "Cache-Control": "no-store" } });
}
