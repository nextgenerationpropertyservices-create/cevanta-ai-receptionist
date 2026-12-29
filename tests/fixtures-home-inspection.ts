import type { HomeInspectionAnswers, HomeInspectionScriptProfile } from "@/lib/verticals/home-inspection";

/** Fictional business, callers and properties. Phone numbers use the reserved 555-01xx range. */
export const FICTIONAL_PROFILE: HomeInspectionScriptProfile = {
  businessName: "Fictional Ridge Home Inspections",
  inspectorName: "Sam Example",
  serviceArea: "Example County and the towns next to it",
  officeHours: "Monday to Friday, 8 AM to 5 PM",
  timezone: "America/New_York",
  callbackPromise: "by the end of the business day",
  services: ["Buyer's home inspection", "Pre-listing inspection", "New construction inspection", "11-month warranty inspection", "Re-inspection", "Radon test", "Sewer scope", "WDI inspection"],
  recordingNotice: true,
};

export type Scenario = { id: string; title: string; answers: HomeInspectionAnswers; fromNumber?: string; priority: "normal" | "high" | "urgent"; name: string; phone: string | null; contains: string[]; excludes?: string[] };

export const SCENARIOS: Scenario[] = [
  { id: "HI-01", title: "Buyer wants a full inspection with radon and a sewer scope", priority: "normal", name: "Fictional Buyer One", phone: "+15555550101",
    answers: { "Caller Name": "Fictional Buyer One", "Caller Role": "Buyer", "Callback Phone": "+15555550101", "Service Address": "101 Fictional Lane, Example City, ME", "Inspection Type": "Buyer's home inspection", "Property Type": "Single-family", "Square Footage": "2200", "Year Built": "1968", Foundation: "Basement", "Add-ons": "Radon, Sewer scope", "Water Source": "Public", "Contingency Deadline": "2030-01-20", "Preferred Appointment Date": "Thursday", "Preferred Appointment Time": "Morning", "Access and Utilities": "Vacant, lockbox, all utilities on", "Text Consent": "Yes", Urgency: "Routine", "Inspection Request": "Buying a first home and wants the inspection done this week." },
    contains: ["Service: Buyer's home inspection.", "Square Footage: 2200", "Year Built: 1968", "Foundation: Basement", "Add-ons: Radon, Sewer scope", "Preferred time: Thursday Morning.", "Address: 101 Fictional Lane, Example City, ME."] },
  { id: "HI-02", title: "Buyer's agent with a contingency ending in two days", priority: "high", name: "Fictional Agent Two", phone: "+15555550102",
    answers: { "Caller Name": "Fictional Agent Two", "Caller Role": "Buyer's agent", "Client Name": "Fictional Client Two", "Callback Phone": "+15555550102", "Service Address": "202 Fictional Lane, Example City, ME", "Inspection Type": "Buyer's home inspection", "Contingency Deadline": "2030-01-03", Urgency: "High", "Text Consent": "Not asked", "Inspection Request": "Agent needs the inspection before the contingency ends." },
    contains: ["Caller Role: Buyer's agent", "Client Name: Fictional Client Two", "Contingency Deadline: 2030-01-03", "Square Footage: not given"] },
  { id: "HI-03", title: "Gas smell at the property", priority: "urgent", name: "Fictional Caller Three", phone: "+15555550103",
    answers: { "Caller Name": "Fictional Caller Three", "Caller Role": "Seller", "Callback Phone": "+15555550103", Urgency: "Emergency", "Text Consent": "Not asked", "Inspection Request": "Caller smelled gas. Told to leave and call 911 or the gas company from outside." },
    contains: ["Told to leave and call 911"], excludes: ["Address:", "Preferred time:"] },
  { id: "HI-04", title: "Caller asks for a price and hangs up early", priority: "normal", name: "Fictional Caller Four", phone: "+15555550104",
    answers: { "Caller Name": "Fictional Caller Four", "Caller Role": "Buyer", "Callback Phone": "+15555550104", "Square Footage": "1500", Urgency: "Routine", "Text Consent": "Not asked", "Inspection Request": "Asked for the fee. Told the inspector confirms it." },
    contains: ["Square Footage: 1500", "Asked for the fee"] , excludes: ["$"] },
  { id: "HI-05", title: "Listing agent asks for another client's findings", priority: "normal", name: "Fictional Listing Agent Five", phone: "+15555550105",
    answers: { "Caller Name": "Fictional Listing Agent Five", "Caller Role": "Listing agent", "Callback Phone": "+15555550105", "Inspection Type": "Other", Urgency: "Routine", "Text Consent": "No", "Inspection Request": "Asked what a report said. No findings were shared. Wants a callback." },
    contains: ["Caller Role: Listing agent", "Text Consent: No", "No findings were shared"] },
  { id: "HI-06", title: "Client disputes a finished report", priority: "high", name: "Fictional Client Six", phone: "+15555550106",
    answers: { "Caller Name": "Fictional Client Six", "Caller Role": "Buyer", "Callback Phone": "+15555550106", "Service Address": "606 Fictional Lane, Example City, ME", "Inspection Type": "Other", Urgency: "High", "Text Consent": "Not asked", "Inspection Request": "Unhappy with a finished report and wants the inspector to call." },
    contains: ["Unhappy with a finished report"] },
  { id: "HI-07", title: "Rural house on a private well, some answers unknown", priority: "normal", name: "Fictional Buyer Seven", phone: "+15555550107",
    answers: { "Caller Name": "Fictional Buyer Seven", "Caller Role": "Buyer", "Callback Phone": "+15555550107", "Service Address": "707 Fictional Road, Example Town, ME", "Inspection Type": "Buyer's home inspection", "Year Built": "early 1900s", Foundation: "Unknown", "Add-ons": "Water quality, Well flow", "Water Source": "Private well", Urgency: "Routine", "Text Consent": "Yes", "Inspection Request": "Not sure about the foundation." },
    contains: ["Year Built: early 1900s", "Foundation: Unknown", "Water Source: Private well"] },
  { id: "HI-08", title: "Caller leaves no callback number, so caller ID is used", fromNumber: "+15555550108", priority: "normal", name: "Fictional Caller Eight", phone: "+15555550108",
    answers: { "Caller Name": "Fictional Caller Eight", "Callback Phone": " ", "Inspection Type": "Re-inspection", Urgency: "Routine", "Text Consent": "Not asked", "Inspection Request": "Repairs are finished and need a second look." },
    contains: ["Service: Re-inspection.", "Repairs are finished"] },
  { id: "HI-09", title: "Silent call with nothing extracted", priority: "normal", name: "AI receptionist call", phone: null,
    answers: {}, contains: ["Request: not given"], excludes: ["Service:", "Address:"] },
  { id: "HI-10", title: "Very long answers are cut without losing the lead", priority: "normal", name: "F".repeat(160), phone: "+15555550110",
    answers: { "Caller Name": "F".repeat(500), "Callback Phone": "+15555550110", "Service Address": "A".repeat(900), "Inspection Type": "B".repeat(900), "Preferred Appointment Date": "C".repeat(900), "Preferred Appointment Time": "D".repeat(900), "Access and Utilities": "E".repeat(900), "Client Name": "G".repeat(900), "Add-ons": "H".repeat(900), "Contingency Deadline": "2030-01-20", "Text Consent": "Yes", Urgency: "Routine", "Inspection Request": "I".repeat(5000) },
    contains: ["Contingency Deadline: 2030-01-20", "Text Consent: Yes"] },
];
