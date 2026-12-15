"use client";

import Link from "next/link";
import { useSyncExternalStore, type AnchorHTMLAttributes } from "react";
import { bookingHref } from "@/lib/links";
import { appendAttribution, attributionQuery } from "@/lib/utm";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { from: string };

const subscribe = () => () => {};

/** Attribution tags as a query string; empty in the server HTML, filled in after hydration. */
export function useAttributionQuery(): string {
  return useSyncExternalStore(subscribe, attributionQuery, () => "");
}

/** Booking link: /go/book logs the click and redirects to the calendar. */
export function BookLink({ from, children, ...rest }: Props) {
  const href = appendAttribution(bookingHref(from), useAttributionQuery());
  return (
    <a target="_blank" rel="noopener noreferrer" {...rest} href={href}>
      {children}
    </a>
  );
}

/** Link to the one-page read request form. */
export function ReadLink({ from, children, ...rest }: Props) {
  const href = appendAttribution(`/read?from=${encodeURIComponent(from)}`, useAttributionQuery());
  return (
    <Link {...rest} href={href}>
      {children}
    </Link>
  );
}
