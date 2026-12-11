// Sectors offered by the read-request form; the API accepts only these.
// One-page read (public/reads) shown right after the form is sent.
export const SECTOR_READS: Record<string, string> = {
  "Data centers & large-load power": "/reads/data-centers.pdf",
  "Battery storage": "/reads/battery-storage.pdf",
  "Solar": "/reads/solar.pdf",
  "Gas turbines, grid equipment and firm capacity": "/reads/firm-power.pdf",
  "Deep-tech or other": "/reads/cross-market.pdf",
};

export const SECTORS = [
  "Data centers & large-load power",
  "Battery storage",
  "Solar",
  "Gas turbines, grid equipment and firm capacity",
  "Deep-tech or other",
];

// Seat briefs for the BAAJA page (/interconnect/baaja). Kept apart from SECTORS so
// existing forms are unchanged; the API accepts these keys as well.
/* Option on the BAAJA form for readers with no seat: date alerts only, no brief. */
export const ALERT_ONLY_KEY = "projects";

export const SEAT_BRIEFS = [
  { key: "utility", label: "Utility teams", pdf: "/reads/baaja-utility.pdf" },
  { key: "developer", label: "Developers", pdf: "/reads/baaja-development.pdf" },
  { key: "datacenter", label: "Data-center teams", pdf: "/reads/baaja-data-center.pdf" },
  { key: "vendor", label: "Storage and grid-tech vendors", pdf: "/reads/baaja-grid-tech.pdf" },
] as const;
