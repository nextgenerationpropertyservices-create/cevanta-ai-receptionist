import { FIELD_LIMITS, MAX_REQUEST, NOT_GIVEN, SUMMARY_DETAILS, type BridgeLead } from "./intake";

/**
 * Make expressions that mirror `toBridgeLead`, for a separate home inspection
 * receiver. The active receiver reads a field named "HVAC Problem" and must not
 * be edited for this vertical. These have not been run in Make.
 */
const answer = (name: string) => `1.call.call_analysis.custom_analysis_data.\`${name}\``;
const clip = (name: string, max: number, fallback = "") => `{{substring(ifempty(${answer(name)}; "${fallback}"); 0; ${max})}}`;
const field = (name: keyof typeof FIELD_LIMITS) => clip(name, FIELD_LIMITS[name]);

export const MAKE_LEAD_MAPPING: Record<keyof BridgeLead, string> = {
  caller_name: field("Caller Name"),
  caller_phone: `{{substring(ifempty(${answer("Callback Phone")}; 1.call.from_number); 0; ${FIELD_LIMITS["Callback Phone"]})}}`,
  service_type: field("Inspection Type"),
  service_address: field("Service Address"),
  preferred_time: `${field("Preferred Appointment Date")} ${field("Preferred Appointment Time")}`,
  urgency: field("Urgency"),
  issue_summary: `${Object.entries(SUMMARY_DETAILS).map(([name, max]) => `${name}: ${clip(name, Math.max(max, NOT_GIVEN.length), NOT_GIVEN)} | `).join("")}Request: ${clip("Inspection Request", MAX_REQUEST, NOT_GIVEN)}`,
};
