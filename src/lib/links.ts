import { CONTACT_EMAIL } from "@/lib/legal";

// The calendar lives here once. On-site links go through /go/book (bookingHref), which logs the click and redirects.
export const BOOKING_URL = "https://calendar.app.google/Xpt8iQPea5WJ13vs5";
export const LINKEDIN_FOUNDER_URL = "https://www.linkedin.com/in/jamie-skaar-2aa81a118/";

const BOOKING_PATH = "/go/book";

/** `from` names the surface the link sits on, e.g. "home", "nav". */
export function bookingHref(from: string): string {
  return `${BOOKING_PATH}?from=${encodeURIComponent(from)}`;
}

/** True for an absolute href (a.href) that points at the booking redirect. */
export function isBookingHref(href: string): boolean {
  try {
    return new URL(href).pathname === BOOKING_PATH;
  } catch {
    return false;
  }
}

// Email fallback for the on-site read request form (ReadRequestForm).
export function sectorReadHref(source: string, sector?: string): string {
  const subject = `One-page read${sector ? `: ${sector}` : ""}`;
  const body = "The decision it would feed, and roughly when:";
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
