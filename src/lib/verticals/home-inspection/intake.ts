/**
 * Home inspection intake. One field list drives the call script, the Retell
 * post-call extraction and the Make mapping, so the three cannot drift apart.
 *
 * Nothing here calls a provider. The output targets the existing bridge at
 * POST /api/integrations/make/retell-lead, which is unchanged.
 */
export type HomeInspectionField = {
  /** Retell extraction name. Existing agents use display-label names. */
  name: string;
  type: "string" | "enum";
  choices?: readonly string[];
  /** The receptionist should always try to get it. */
  required: boolean;
  /** Extraction instruction for Retell. */
  description: string;
  /** How the receptionist asks for it. Omitted when it is inferred, not asked. */
  ask?: string;
  officeUse: string;
};

export const HOME_INSPECTION_FIELDS: readonly HomeInspectionField[] = [
  { name: "Caller Name", type: "string", required: true, description: "Full name of the person on the line. Leave empty if not given.", ask: "Who am I speaking with?", officeUse: "Who to call back" },
  { name: "Caller Role", type: "enum", choices: ["Buyer", "Buyer's agent", "Seller", "Listing agent", "Other", "Unknown"], required: true, description: "The caller's part in the sale. Use Unknown if it was not stated.", ask: "Are you the buyer, the seller, or one of the agents?", officeUse: "Who hires the inspector, and who may receive findings" },
  { name: "Callback Phone", type: "string", required: true, description: "Best callback number, read back and confirmed by the caller. Leave empty if not given.", ask: "What's the best number to reach you?", officeUse: "Follow-up after review" },
  { name: "Client Name", type: "string", required: false, description: "Name of the person who will sign the inspection agreement, if it is not the caller. Otherwise leave empty.", ask: "Who will be signing the inspection agreement?", officeUse: "Agreement goes to the client, not the agent" },
  { name: "Service Address", type: "string", required: true, description: "Address of the property to be inspected: street, city, state. This is not the caller's current home unless they say so. Leave empty if not given.", ask: "What's the address of the property, including the city?", officeUse: "Travel, service area and property lookup" },
  { name: "Inspection Type", type: "enum", choices: ["Buyer's home inspection", "Pre-listing inspection", "New construction inspection", "11-month warranty inspection", "Re-inspection", "Add-on test only", "Other", "Unknown"], required: true, description: "Which inspection the caller wants. Use Other for anything not listed, such as commercial work, and Unknown if unclear.", ask: "Is this for a home you're buying, one you're selling, or something else?", officeUse: "Service requested" },
  { name: "Property Type", type: "enum", choices: ["Single-family", "Condo or townhouse", "Two to four units", "Manufactured home", "Commercial", "Unknown"], required: false, description: "Type of building. Use Unknown if it was not stated.", ask: "Is it a single-family house, a condo, or something else?", officeUse: "Scope and fee" },
  { name: "Square Footage", type: "string", required: false, description: "Approximate finished square feet as digits, for example 2200. Leave empty if unknown. Do not estimate.", ask: "About how many square feet? What the listing says is fine.", officeUse: "Fee and time on site" },
  { name: "Year Built", type: "string", required: false, description: "Four-digit year, or the caller's words such as 'early 1900s'. Leave empty if unknown.", ask: "Do you know roughly what year it was built?", officeUse: "Fee, time on site, and sewer scope conversation" },
  { name: "Foundation", type: "enum", choices: ["Slab", "Crawlspace", "Basement", "Basement and crawlspace", "Unknown"], required: false, description: "Foundation type. Use Unknown if the caller is not sure.", ask: "Is it on a slab, a crawlspace, or a basement?", officeUse: "Fee, time on site, and crawlspace gear" },
  { name: "Add-ons", type: "string", required: false, description: "Comma-separated add-ons the caller asked for: Radon, Sewer scope, WDI, Water quality, Well flow, Mold sampling. Leave empty if none.", ask: "Did you want any add-ons, like radon, a sewer scope or a WDI inspection?", officeUse: "Equipment, lab and fee" },
  { name: "Water Source", type: "enum", choices: ["Public", "Private well", "Unknown"], required: false, description: "Public water or private well. Use Unknown if it was not stated.", ask: "Is it on public water or a private well?", officeUse: "Whether water quality and well flow apply" },
  { name: "Contingency Deadline", type: "string", required: false, description: "Date the inspection contingency ends, as YYYY-MM-DD when the caller gave a clear date, otherwise in the caller's words. Leave empty if not given.", ask: "When does your inspection contingency run out?", officeUse: "How quickly this must be scheduled" },
  { name: "Preferred Appointment Date", type: "string", required: false, description: "Day the caller would like. A preference only, never a booking.", ask: "What day would work best for you?", officeUse: "Preference, not a booking" },
  { name: "Preferred Appointment Time", type: "string", required: false, description: "Morning, afternoon, or a time the caller would like. A preference only, never a booking.", ask: "Morning or afternoon?", officeUse: "Preference, not a booking" },
  { name: "Access and Utilities", type: "string", required: false, description: "Vacant or occupied, who opens up (lockbox, agent, seller), and whether water, power and gas are on. Leave empty if not discussed.", ask: "Is the house vacant or occupied, who will let us in, and are the water, power and gas on?", officeUse: "A home with utilities off cannot be fully inspected" },
  { name: "Text Consent", type: "enum", choices: ["Yes", "No", "Not asked"], required: true, description: "Yes only if the caller clearly agreed to receive a text at the callback number.", ask: "Is it okay if the office texts you at that number?", officeUse: "Recorded only. This does not send a text" },
  { name: "Urgency", type: "enum", choices: ["Routine", "High", "Emergency"], required: true, description: "Emergency: the caller reports a gas smell, carbon monoxide alarm, sparking, smoke or other immediate danger. High: the contingency deadline is within three days of the call, or the caller disputes a finished report. Routine: everything else.", officeUse: "Order of office review" },
  { name: "Inspection Request", type: "string", required: true, description: "Two or three plain sentences: what the caller needs, any concern they raised about the house in their own words, and any open question. No opinion on defects, cost or safety, and no price.", officeUse: "Context for the callback" },
];

export type HomeInspectionAnswers = Readonly<Record<string, string | null | undefined>>;
export type BridgeLead = {
  caller_name: string;
  caller_phone: string;
  service_type: string;
  service_address: string;
  preferred_time: string;
  urgency: string;
  issue_summary: string;
};

export const NOT_GIVEN = "not given";
/** The bridge rejects a lead whose summary is longer than this. */
export const MAX_SUMMARY = 1000;

/** Property details packed into the summary, with the characters each may use. */
export const SUMMARY_DETAILS = {
  "Contingency Deadline": 40,
  "Caller Role": 15,
  "Client Name": 60,
  "Property Type": 22,
  "Square Footage": 20,
  "Year Built": 20,
  Foundation: 25,
  "Add-ons": 90,
  "Water Source": 15,
  "Access and Utilities": 120,
  "Text Consent": 9,
} as const;
const DETAIL_LIMITS = Object.entries(SUMMARY_DETAILS);
/** What is left for the free-text request once every detail is at its limit. */
export const MAX_REQUEST = MAX_SUMMARY - "Request: ".length - DETAIL_LIMITS.reduce((total, [name, max]) => total + name.length + 2 + Math.max(max, NOT_GIVEN.length) + 3, 0);
export const FIELD_LIMITS = { "Caller Name": 160, "Callback Phone": 40, "Inspection Type": 120, "Service Address": 200, "Preferred Appointment Date": 59, "Preferred Appointment Time": 60, Urgency: 80 } as const;

const read = (answers: HomeInspectionAnswers, name: string, max: number) => (answers[name] ?? "").replace(/\s+/g, " ").trim().slice(0, max).trim();

/** Reference mapping from Retell's extracted answers to the existing bridge's `lead` object. */
export function toBridgeLead(answers: HomeInspectionAnswers, fromNumber = ""): BridgeLead {
  const field = (name: keyof typeof FIELD_LIMITS) => read(answers, name, FIELD_LIMITS[name]);
  const details = DETAIL_LIMITS.map(([name, max]) => `${name}: ${read(answers, name, max) || NOT_GIVEN} | `).join("");
  return {
    caller_name: field("Caller Name"),
    caller_phone: field("Callback Phone") || fromNumber.trim().slice(0, 40),
    service_type: field("Inspection Type"),
    service_address: field("Service Address"),
    preferred_time: `${field("Preferred Appointment Date")} ${field("Preferred Appointment Time")}`.trim(),
    urgency: field("Urgency"),
    issue_summary: `${details}Request: ${read(answers, "Inspection Request", MAX_REQUEST) || NOT_GIVEN}`,
  };
}

/**
 * Retell `post_call_analysis_data` items, for whoever configures the agent.
 * Contact details stay optional there even though the call asks for them, so
 * the extraction may leave one empty instead of inventing it.
 */
export function retellPostCallFields() {
  return HOME_INSPECTION_FIELDS.map(({ name, type, choices, required, description }) => ({ type, name, description, required: required && !description.includes("Leave empty"), ...(choices ? { choices: [...choices] } : {}) }));
}
