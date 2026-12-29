import type { ClientIndustryTemplate } from "@/lib/client-onboarding-blueprint";

/**
 * Home inspection industry template. Matched only by explicit home-inspection
 * wording, so roof, mold, HVAC and restoration companies that also "inspect"
 * keep the template they have today.
 */
export const HOME_INSPECTION_TEMPLATE: ClientIndustryTemplate = {
  id: "home-inspection",
  label: "Home inspection",
  tradeMatches: ["home inspect", "house inspect"],
  defaultServices: [
    "Buyer's home inspection",
    "Pre-listing inspection",
    "New construction inspection",
    "11-month warranty inspection",
    "Re-inspection",
    "Radon test",
    "Sewer scope",
    "WDI inspection",
    "Water quality or well flow test",
    "Mold sampling",
  ],
  intakeFocus: ["property address", "square footage, year built and foundation", "inspection contingency deadline", "add-ons wanted", "buyer, agent or seller", "access and utilities", "preferred inspection window"],
  escalationFocus: ["gas smell, carbon monoxide alarm or electrical danger", "contingency deadline within three days", "caller disputing a finished report", "utilities off or no access arranged"],
  neverPromise: ["confirmed inspection times", "exact pricing", "pass or fail results", "defect or repair cost opinions", "report delivery times", "code compliance or insurability"],
};

/** Paste into Setup > Request preferences, then adjust with the client. Limit there is 2,000 characters. */
export const HOME_INSPECTION_REQUEST_NOTES = [
  "Every call is an inspection request for office review. The inspector confirms the date, the fee and the inspection agreement.",
  "Never promise: a confirmed inspection time, an exact fee, a pass or fail result, an opinion on a defect or repair cost, a report delivery time, code compliance, insurability, or whether to buy the house.",
  "Never discuss another client, another property, or the findings in any report. Findings go to the client who signed the agreement.",
  "Flag as High: contingency deadline within three days, or a client disputing a finished report. Flag as Emergency: gas smell, carbon monoxide alarm, sparking or smoke. Send the caller to safety and 911 or the utility first.",
  "Service area:",
].join("\n");
