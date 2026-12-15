/* Client intake v4.2 questions. Ids are permanent: gtm/ledger.py keys on them. */

export type Kind = "check" | "para" | "short" | "mc" | "mc_short" | "check_para" | "q4" | "q6" | "q28";
export interface Question {
  id: string;
  section: number;
  kind: Kind;
  title: string;
  help?: string;
  options?: string[];
  /** Label of the text box that goes with the options. */
  textLabel?: string;
  placeholder?: string;
  /** Skipped when a ticked Q1 option contains this text. */
  skipIfShared?: string;
  skipLabel?: string;
  required?: boolean;
  /** Offers the optional "Context / Nuance Note". */
  note?: boolean;
}

export const PRE_CONNECTED = "Already connected via MCP / workspace repo — map pointers below";

export const SECTIONS = [
  { n: 1, title: "Files, analytics & access", help: "Direct files and read-only analytics save hours of guessing. Never paste passwords or API keys." },
  { n: 2, title: "Commercial baseline, capacity & goals", help: "Rough numbers are fine. We just need a starting line so we can tell later whether a change actually moved anything." },
  { n: 3, title: "Live pipeline, offers & pricing friction", help: "Skip Q8 or Q9 if no active proposal or upcoming call applies." },
  { n: 4, title: "Target buyers & buying committee", help: "Who actually signs, champions or stalls deals inside your target accounts." },
  { n: 5, title: "Channels, proof & voice", help: "What you run today, what you can spend, and what we may say." },
  { n: 6, title: "Brand & site", help: "Confirm the visual defaults and who looks after your website." },
  { n: 7, title: "Reporting, setup & consent", help: "Who owns the monthly numbers, what stays off-limits, and consent." },
];

export const Q4_PILLS = ["Tracked in CRM/export", "Rough numbers below", "No repeatable baseline yet"];
export const Q4_NUMBERS = [
  { key: "monthly_outbound", label: "Monthly outbound" },
  { key: "monthly_calls", label: "Monthly calls" },
  { key: "monthly_closes", label: "Monthly closes" },
  { key: "avg_cycle_days", label: "Avg cycle days" },
];
export const Q6_NUMBERS = [
  { key: "rapid_reads_per_mo", label: "Rapid 1-page reads or rapid probes per month" },
  { key: "sprints_or_accounts_per_mo", label: "Active 30-day sprints or ongoing accounts per month" },
];
export const Q28_SOURCES = ["CSV", "Connector"];
export const Q28_CADENCE = ["Weekly", "Monthly", "Quarterly"];
export const Q28_NEVER = ["Contact PII", "Client names", "Deal values", "Counts < 3"];

export const QUESTIONS: Question[] = [
  {"id":"Q1","section":1,"kind":"check","title":"What have you shared?","help":"Check everything already shared (or being shared this week).","options":["Shared Drive folder (deck, proposals, offer outline, case studies, logo files)","Website analytics (PostHog / GA4 / Search Console — view access or 90-day export)","Email / outbound tool (Instantly, Apollo, Smartlead, etc. — view access or export)","Lead lists / enrichment tables (Clay, Apollo, spreadsheet)","CRM or pipeline sheet (view access or export)","Sales-call recordings or transcripts","Existing pre-call questionnaire / booking form questions","Calendar invites for upcoming sales or diligence calls","Not yet — someone on our team will share this week",PRE_CONNECTED]},
  {"id":"Q2","section":1,"kind":"para","title":"Links or quick fallbacks for anything missing above","help":"Paste links, or say \"in the folder\".","placeholder":"Paste shared folder/analytics links or notes here..."},
  {"id":"Q2a","section":1,"kind":"para","title":"No pipeline link? Paste or describe it","help":"Paste a rough list of active deals (company, stage, deal size, next step).","placeholder":"e.g., Company A — Stage — $X — next step...","skipIfShared":"CRM or pipeline sheet"},
  {"id":"Q2b","section":1,"kind":"para","title":"No campaign export? Paste best-performing recent email/DM","help":"Include rough 90-day numbers.","placeholder":"Subject line, message body, sends / replies / calls...","skipIfShared":"Email / outbound tool"},
  {"id":"Q2c","section":1,"kind":"para","title":"No recordings? Summarize your last 2-3 buyer calls","help":"Who it was, what they wanted, and where it stalled, in your own words.","placeholder":"Call 1: buyer role, goal, stall point...","skipIfShared":"Sales-call recordings or transcripts"},
  {"id":"Q2d","section":1,"kind":"para","title":"No pre-call form link? List its questions","help":"List the questions buyers answer before booking.","placeholder":"1. ... 2. ...","skipIfShared":"Existing pre-call questionnaire"},
  {"id":"Q2e","section":1,"kind":"para","title":"Using any AI reply/routing agent?","help":"Describe what it does and where it misses (skip if not applicable).","placeholder":"Describe reply agent or write 'None'...","skipLabel":"Skip: none in use"},
  {"id":"Q3","section":2,"kind":"mc_short","title":"The one number that matters most this quarter","help":"Choose one metric and state your 90-day target.","options":["Qualified calls held","New clients signed","Pipeline revenue","Other"],"textLabel":"90-day target number","placeholder":"e.g., 12 qualified calls/month","required":true},
  {"id":"Q4","section":2,"kind":"q4","title":"Your rough last-90-days funnel baseline","help":"Pick the line that fits. The numbers are optional, and rough is fine.","note":true,"required":true},
  {"id":"Q5","section":2,"kind":"short","title":"What would prove a change worked?","help":"Give a number and a timeframe (e.g., \"Qualified calls up 30% within 45 days\" or \"Reply rate doubles in 30 days\").","placeholder":"Number + timeframe..."},
  {"id":"Q6","section":2,"kind":"q6","title":"Monthly delivery capacity","help":"How much can you deliver in a month without quality slipping?"},
  {"id":"Q7","section":3,"kind":"para","title":"Live proposals or active deals","help":"Company/type, geography, value, target decision date, and next call date (or write \"in the folder\").","placeholder":"List live deals/proposals or write 'in the folder'...","required":true,"note":true},
  {"id":"Q8","section":3,"kind":"short","title":"Which active deal or proposal should we read first?","help":"You'll get our read within 48 hours.","placeholder":"Deal or company name...","skipLabel":"Skip: none active"},
  {"id":"Q9","section":3,"kind":"para","title":"Which upcoming calls do you want us to join or review?","help":"Dates, buyer type, and call goal.","placeholder":"List upcoming calls or skip...","skipLabel":"Skip: none active"},
  {"id":"Q10","section":3,"kind":"para","title":"Closed deals this year: why did they actually buy?","help":"Tell it in their words—what triggered urgency, and what convinced the final signer?","placeholder":"What urgency triggered the buy, and what convinced the signer?"},
  {"id":"Q11","section":3,"kind":"para","title":"When prospects don't sign, what reason do they give—and what do they do instead?","help":"Include both the objection they state and the real alternative (status quo/do nothing, in-house build, competitor type, or delayed project).","placeholder":"Stated reason + real alternative..."},
  {"id":"Q12","section":3,"kind":"para","title":"What are you actually selling right now, at what price range, and how do buyers react?","help":"Confirm or correct what you actually quote on calls (real package structure, price range, and where buyers push back).","placeholder":"Actual package(s), quoted price range, and buyer reactions...","note":true},
  {"id":"Q13","section":3,"kind":"para","title":"In your own words: what's working, where does the funnel stall, and what would you fix first?","help":"Where do buyers drop off—website/landing page, LinkedIn, first call, or committee review after the proposal?","placeholder":"Your candid read on what's working and where deals/leads stall..."},
  {"id":"Q14","section":3,"kind":"para","title":"How you explain your business in the first 60 seconds of a call","help":"Write it like you say it out loud. Rough is better than copy-pasted marketing language.","placeholder":"Talk-to-text style 60-second explanation..."},
  {"id":"Q15","section":3,"kind":"para","title":"Pipeline context notes","help":"Which deal feels closest and why? Who is stalled and what are they waiting on? Anyone we should not contact?","placeholder":"Optional context notes...","skipLabel":"Skip: nothing extra"},
  {"id":"Q16","section":4,"kind":"mc","title":"Your ICP (confirm or correct our outside-in read)","help":"Confirm or correct how your buyer reads from the outside.","options":["Accurate as stated","Mostly right — I'll refine below","Off target — see corrections below"],"note":true},
  {"id":"Q17","section":4,"kind":"para","title":"ICP corrections or segments you want to double down on (or drop)","help":"Which segments convert cleanly vs. waste cycles?","placeholder":"Segments to focus on or cut..."},
  {"id":"Q18","section":4,"kind":"para","title":"Buying committee roles at target accounts","help":"Titles/roles are enough: Who signs the check? Who champions you internally? Who usually slows or blocks the deal?","placeholder":"Signer: ... | Champion: ... | Blocker: ..."},
  {"id":"Q19","section":4,"kind":"para","title":"Active geographies and partner referral sources","help":"Which regions/sectors are you targeting now, and which partners send you introductions?","placeholder":"Geographies/sectors + referral partners..."},
  {"id":"Q20","section":5,"kind":"check_para","title":"Tools and active connectors in your stack today","help":"Tick what applies, then list plans and active integrations or automations (Zapier, Make, API, or MCP — names only, never paste keys).","options":["CRM","Email sequencer (Instantly/Smartlead/etc.)","Data/enrichment (Clay/Apollo)","Website analytics (PostHog/GA4)","Newsletter tool (Beehiiv/Substack)","Booking tool (Calendly/Google Cal)","AI reply/workflow tool","LinkedIn Sales Nav / Campaign Manager","Other"],"textLabel":"Plans & active integrations / automations (names only; never paste keys)","placeholder":"Tool plans + integrations (Zapier, Make, API, MCP)..."},
  {"id":"Q21","section":5,"kind":"short","title":"Who runs the weekly GTM cycle, and how many minutes a week do they have?","help":"Name, role, and realistic weekly minutes.","placeholder":"e.g., Founder — 60 min/week"},
  {"id":"Q22","section":5,"kind":"short","title":"Monthly cash budget available for paid channels or tools right now","help":"Include LinkedIn Ads, list credits, or tool upgrades ($0 is a valid answer).","placeholder":"e.g., $0 or $500/mo"},
  {"id":"Q23","section":5,"kind":"para","title":"Email & LinkedIn channel reality","help":"Email (skip if not using outbound email): sending domain(s), daily cap, warm-up status, deliverability flags. LinkedIn: who posts, personal profile vs. company page, actual weekly cadence today, Campaign Manager (Yes/No).","placeholder":"Email setup (or 'not using outbound email') + LinkedIn posting cadence & Campaign Manager status..."},
  {"id":"Q24","section":5,"kind":"para","title":"Outbound / inbound qualification flow","help":"What does your qualification owner ask before booking a call, and can we have 15 minutes with them? (Yes / Not yet / Founder handles all calls)","placeholder":"Qualification steps + Yes / Not yet / Founder handles all calls..."},
  {"id":"Q25","section":5,"kind":"para","title":"Proof & reusable media inventory","help":"Confirm which public numbers from your site are cleared to cite, add any client wins we can name or anonymize, and list existing content we can reuse (top LinkedIn posts, webinars, podcasts, one-pagers, newsletter issues).","placeholder":"Cleared numbers, named/anonymized wins, and reusable content links..."},
  {"id":"Q26","section":5,"kind":"para","title":"Voice & hard boundaries","help":"Three words for how your brand should sound, phrases/claims you never say, and any names/companies we must never mention.","placeholder":"3 voice words | Never say | Never mention..."},
  {"id":"Q27","section":6,"kind":"mc_short","title":"Brand visual baseline & site gaps","help":"Confirm whether to keep observed site colors/fonts and note who maintains the website if conversion/UX fixes are needed.","options":["Use these as observed","Update with changes below"],"textLabel":"Color/font changes + who maintains the website","placeholder":"Palette/font tweaks + site owner/repo maintainer..."},
  {"id":"Q28","section":7,"kind":"q28","title":"Monthly reporting bridge: source, owner & suppression rules","help":"Where results come from, how often you want them, who sends them, and what we must never store or show.","note":true},
  {"id":"Q29","section":7,"kind":"para","title":"Machine, tooling & daily AI workflow","help":"Setup (if your team runs the workspace): Windows or Mac, Git installed (Yes/No/Unsure), Claude plan (None/Pro/Max/Team), Claude Code comfort (1-5), number of seats. Other daily AI tools (ChatGPT, Gemini, Copilot) & where.","placeholder":"OS, Git, Claude plan, comfort 1-5, seats + other daily AI tools...","skipLabel":"Skip: Cortex manages everything"},
  {"id":"Q30","section":7,"kind":"para","title":"Final approval owner & scheduling constraints","help":"Who approves anything sent to a prospect or published publicly? Any upcoming launches, team changes, or dates we should plan around?","placeholder":"Approver name/role + upcoming dates/constraints..."},
  {"id":"Q31","section":7,"kind":"check","title":"Data sharing consent","help":"Required before onboarding files are processed.","options":["I'm permitted to share this data with Cortex Momentum for this engagement. Cortex retains a working copy and may use anonymized process learnings (never contact lists or proprietary client identifiers) to improve its methods."],"required":true},
  {"id":"Q32","section":7,"kind":"mc","title":"Call recording consent","help":"Required before any sales-call recordings or transcripts are ingested.","options":["All shared calls were recorded with participant consent","Some were not — I will flag which before sharing","No recordings shared"],"required":true},
];
