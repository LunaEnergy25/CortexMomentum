"use client";

import { useEffect, useSyncExternalStore } from "react";

/* "Changed since your last visit": compares the data's dateModified with the
   one stored in this browser's localStorage on the previous visit. No cookies. */

const KEY = "baaja_seen_modified";
let firstRead: string | null | undefined;

function read(): string | null {
  if (firstRead === undefined) {
    try {
      firstRead = window.localStorage.getItem(KEY);
    } catch {
      firstRead = null;
    }
  }
  return firstRead;
}
const subscribe = () => () => {};

export default function ChangedBadge({ dateModified }: { dateModified: string }) {
  const seen = useSyncExternalStore(subscribe, read, () => null);
  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, dateModified);
    } catch {
      // storage blocked: no badge, nothing else changes
    }
  }, [dateModified]);
  if (!seen || seen === dateModified) return null;
  return (
    <span className="inline-block text-xs font-semibold uppercase tracking-widest text-slate-950 bg-cyan-300 rounded-sm px-2 py-1 print:hidden">
      Changed since your last visit
    </span>
  );
}
