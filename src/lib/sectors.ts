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

// Approved on-site origins (`?from=...`) preserved in ReadRequestForm and /api/read-request.
export const READ_FROM_SOURCES = [
  "home",
  "home-bottom",
  "home-gtm",
  "home-dd",
  "home-capital",
  "hub",
  "read-page",
  "pricing",
  "for-operators",
  "for-investors",
  "case-studies",
] as const;

// Query-param / slug aliases (?sector=firm-power, ?sector=data-centers, ?slug=...) -> canonical SECTORS value.
export const SECTOR_SLUGS: Record<string, string> = {
  "data-centers": "Data centers & large-load power",
  "data-center": "Data centers & large-load power",
  "large-loads": "Data centers & large-load power",
  "large-load": "Data centers & large-load power",
  "battery-storage": "Battery storage",
  "storage": "Battery storage",
  "solar": "Solar",
  "firm-power": "Gas turbines, grid equipment and firm capacity",
  "grid": "Gas turbines, grid equipment and firm capacity",
  "grid-equipment": "Gas turbines, grid equipment and firm capacity",
  "turbines": "Gas turbines, grid equipment and firm capacity",
  "cross-market": "Deep-tech or other",
  "deep-tech": "Deep-tech or other",
  "other": "Deep-tech or other",
};

export function resolveSectorParam(raw?: string | string[] | null): string | undefined {
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (!first) return undefined;
  const trimmed = first.trim();
  if (!trimmed) return undefined;
  const exact = SECTORS.find((s) => s.toLowerCase() === trimmed.toLowerCase());
  if (exact) return exact;
  return SECTOR_SLUGS[trimmed.toLowerCase()];
}

export interface SectorPreview {
  slug: string;
  eyebrow: string;
  headline: string;
  asOf: string;
  summary: string;
  highlights: { label: string; text: string }[];
  leadQuestion: string;
}

export const SECTOR_PREVIEWS: Record<string, SectorPreview> = {
  "Data centers & large-load power": {
    slug: "data-centers",
    eyebrow: "Data centers & large-load power",
    headline: "Large loads: who pays and who gets connected",
    asOf: "November 2026",
    summary:
      "The fight over large loads has moved from who pays for the wires to who carries the cost of a late date.",
    highlights: [
      {
        label: "Where it stands",
        text: "FERC's October 9 order rejected PJM's federal curtail-first plan and sent curtailment priority back to the states while backstop cost allocation awaits ruling.",
      },
      {
        label: "If you sell into this",
        text: "Price the bridge, not the megawatt — make the cost split visible and align flexibility to state utility tariffs.",
      },
      {
        label: "What to watch",
        text: "Whether FERC accepts PJM's backstop cost allocation before bidding opens March 1, 2027, and where the 2029/30 capacity auction clears.",
      },
    ],
    leadQuestion:
      "If your supply date slips past your buyer's load date, who carries that gap in your current contract?",
  },
  "Gas turbines, grid equipment and firm capacity": {
    slug: "firm-power",
    eyebrow: "Gas turbines, grid equipment & firm capacity",
    headline: "Firm power under bottlenecks",
    asOf: "October 2026",
    summary:
      "When firm capacity and the equipment to build it are both scarce, the delivery date sets the price.",
    highlights: [
      {
        label: "Where it stands",
        text: "GE Vernova's gas backlog plus slot reservations reached 122 GW, transformers are still short, and Section 202(c) coal overrides are being contested in court.",
      },
      {
        label: "If you sell into this",
        text: "Sell contractual certainty on delivery dates and sequence controls, fuel trains, and interconnection gear into the reservation-to-order gap.",
      },
      {
        label: "What to watch",
        text: "Whether GE Vernova's backlog plus reservations reaches its guided 130 GW, and whether DOE seeks review of the Campbell ruling or keeps issuing 202(c) orders.",
      },
    ],
    leadQuestion:
      "If you lost your slot tomorrow, what would the next available date cost your buyer?",
  },
  "Battery storage": {
    slug: "battery-storage",
    eyebrow: "Battery storage",
    headline: "Storage economics: what actually gets paid for",
    asOf: "October 2026",
    summary:
      "Battery storage gets built where a revenue or financing rule pays for what it does — hardware cost stopped being the binding constraint.",
    highlights: [
      {
        label: "Where it stands",
        text: "Treasury's interim FEOC guidance sets a 55% threshold, Ofgem has shortlisted 7.65 GW for cap-and-floor support, and Spain's capacity market is approved with its de-rating factors still to come.",
      },
      {
        label: "If you sell into this",
        text: "Underwrite by rule rather than spread, price queue time at today's discount rate, and treat FEOC certification as a bankability item.",
      },
      {
        label: "What to watch",
        text: "Ofgem's final Window 1 cap-and-floor determinations and Spain's first capacity-auction de-rating factors.",
      },
    ],
    leadQuestion:
      "If your next financing close lands before Spain sets its de-rating, what are you underwriting duration on?",
  },
  Solar: {
    slug: "solar",
    eyebrow: "Solar",
    headline: "Solar after subsidies: the panel is solved, the paperwork isn't",
    asOf: "October 2026",
    summary:
      "With credits winding down and modules near commodity pricing, bankability depends on compliance proof, dispatchable hours, and connection speed.",
    highlights: [
      {
        label: "Where it stands",
        text: "The July 4 start-of-construction deadline has passed, FEOC rules are still interim, and permitting and interconnection are named as the binding constraints.",
      },
      {
        label: "If you sell into this",
        text: "Sell compliance proof and high-value delivery hours rather than cheaper watts, and prioritize accounts by utility territory.",
      },
      {
        label: "What to watch",
        text: "Whether US module prices move toward the $0.38/W Section 232 floor, and whether contracted utility-scale volume holds in the first full quarter after July 4.",
      },
    ],
    leadQuestion:
      "If your book still has to close after 2030, is your compliance file one a credit buyer would sign off on today?",
  },
  "Deep-tech or other": {
    slug: "cross-market",
    eyebrow: "Cross-market energy & deep-tech",
    headline: "Four energy threads, 2026 so far, and where each stands",
    asOf: "October 2026",
    summary:
      "Across large loads, storage, solar, and firm power, the binding constraint is the rule or date that decides who gets paid and who carries delay risk.",
    highlights: [
      {
        label: "The pattern",
        text: "Side-by-side commercial view across large-load cost splits, storage revenue rules, solar compliance files, and turbine/transformer slots.",
      },
      {
        label: "Buyer questions",
        text: "Four questions behind most deals in these markets: who gets paid, who carries a cost, whose compliance file holds, and whose delivery date holds.",
      },
      {
        label: "Dates to watch",
        text: "Five questions with dates attached, from December 2026 through March 2027.",
      },
    ],
    leadQuestion:
      "Does FERC accept PJM's October 29 backstop refiling before bidding opens March 1?",
  },
};

export const DEFAULT_READ_PREVIEW: SectorPreview = SECTOR_PREVIEWS["Deep-tech or other"];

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
