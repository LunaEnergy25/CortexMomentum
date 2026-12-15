import { after, type NextRequest } from "next/server";
import { BOOKING_URL } from "@/lib/links";
import { logEvent } from "@/lib/serverEvents";

export const dynamic = "force-dynamic";

const BOT_UA =
  /linkedinbot|slackbot|twitterbot|facebookexternalhit|whatsapp|discordbot|telegrambot|applebot|bot|crawl|spider|slurp|embedly|preview|headless|lighthouse|pingdom|uptimerobot|curl|wget|python-requests|go-http-client/i;
const PREFETCH_VALUE = /prefetch|prerender|preview/i;

function isAutomatedOrPrefetch(req: NextRequest): boolean {
  const ua = (req.headers.get("user-agent") ?? "").trim();
  if (!ua || BOT_UA.test(ua)) return true;

  const purpose = [
    req.headers.get("purpose"),
    req.headers.get("sec-purpose"),
    req.headers.get("x-purpose"),
    req.headers.get("x-moz"),
  ]
    .filter(Boolean)
    .join(" ");
  if (purpose && PREFETCH_VALUE.test(purpose)) return true;

  if (req.headers.get("next-router-prefetch")) return true;
  return false;
}

/* Every on-site booking link lands here: log the click, then go to the
   calendar. The write runs after the response, so it can't delay or break it. */
export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  if (!isAutomatedOrPrefetch(req)) {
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
