"use client";

import { useEffect } from "react";
import { printState } from "@/lib/baajaTrack";

/* Opens every <details> for the printout and puts them back afterwards. */
export default function PrintExpander() {
  useEffect(() => {
    const opened: HTMLDetailsElement[] = [];
    const before = () => {
      printState.active = true;
      document.querySelectorAll("details").forEach((d) => {
        if (!d.open) {
          d.open = true;
          opened.push(d);
        }
      });
    };
    const after = () => {
      opened.splice(0).forEach((d) => (d.open = false));
      window.setTimeout(() => (printState.active = false), 500);
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  return null;
}
