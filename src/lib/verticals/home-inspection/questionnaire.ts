/**
 * Onboarding questionnaire. Each answer names where it is stored today, so
 * nobody expects a screen that does not exist yet.
 */
export type QuestionDestination = "Setup: Business details" | "Setup: Services" | "Setup: Weekly hours" | "Setup: Date-specific hours" | "Setup: Request preferences" | "Setup: Escalation contacts" | "Script profile" | "Hold for later";
export type OnboardingQuestion = { id: string; question: string; required: boolean; goesTo: QuestionDestination; note?: string };
export type OnboardingSection = { title: string; questions: readonly OnboardingQuestion[] };

export const HOME_INSPECTION_QUESTIONNAIRE: readonly OnboardingSection[] = [
  { title: "Your business", questions: [
    { id: "business_name", question: "What business name should callers hear?", required: true, goesTo: "Setup: Business details" },
    { id: "trade", question: "Trade", required: true, goesTo: "Setup: Business details", note: "Enter exactly: Home inspection. This selects the home inspection starter services." },
    { id: "inspector_name", question: "What name should the receptionist use for the inspector?", required: true, goesTo: "Script profile" },
    { id: "office_contact", question: "Who reviews new requests, and what is their email or phone?", required: true, goesTo: "Setup: Business details" },
    { id: "timezone", question: "What time zone are you in?", required: true, goesTo: "Setup: Business details" },
    { id: "service_area", question: "Which counties or towns do you cover, and where do you not go?", required: true, goesTo: "Setup: Request preferences", note: "Also used in the script profile." },
    { id: "standards", question: "Which Standards of Practice do you follow, and is your state licensed? If so, what is your license number?", required: false, goesTo: "Setup: Request preferences", note: "For office reference. The receptionist does not recite credentials." },
  ] },
  { title: "Services", questions: [
    { id: "inspection_types", question: "Which do you offer: buyer's, pre-listing, new construction, 11-month warranty, re-inspection?", required: true, goesTo: "Setup: Services" },
    { id: "addons", question: "Which add-ons do you offer: radon, sewer scope, WDI, water quality, well flow, mold sampling? Which do you subcontract?", required: true, goesTo: "Setup: Services", note: "Turn off any starter service you do not offer. Some states license radon, WDI or mold work separately." },
    { id: "property_limits", question: "Which properties do you turn down or price by hand: manufactured homes, two to four units, commercial, over a certain size?", required: true, goesTo: "Setup: Request preferences" },
  ] },
  { title: "Hours and scheduling", questions: [
    { id: "office_hours", question: "What are your office hours for each day of the week?", required: true, goesTo: "Setup: Weekly hours" },
    { id: "days_off", question: "Any holidays or days off coming up?", required: false, goesTo: "Setup: Date-specific hours" },
    { id: "arrival_windows", question: "What arrival times do you run, and how many inspections a day?", required: false, goesTo: "Setup: Request preferences", note: "For the office. The receptionist records a preference and never offers a slot." },
    { id: "lead_time", question: "What is the shortest notice you accept?", required: false, goesTo: "Setup: Request preferences" },
    { id: "callback_promise", question: "When do you return calls? Finish this sentence: \"The office will call you...\"", required: true, goesTo: "Script profile", note: "Only promise what you will do on a day with two inspections." },
  ] },
  { title: "Call rules", questions: [
    { id: "urgent_calls", question: "Beyond a short contingency deadline or a report dispute, what should be marked High?", required: false, goesTo: "Setup: Request preferences" },
    { id: "escalation_contact", question: "Who handles urgent requests while you are on site, and how do we reach them?", required: true, goesTo: "Setup: Escalation contacts" },
    { id: "agents", question: "Do you want anything handled differently when a real estate agent calls?", required: false, goesTo: "Setup: Request preferences" },
    { id: "never_promise", question: "What should the receptionist never say or promise?", required: true, goesTo: "Setup: Request preferences", note: "Start from the standard home inspection rules, then add your own." },
    { id: "recording", question: "Are calls recorded? If so, are you comfortable with \"This call may be recorded\" in the greeting?", required: true, goesTo: "Script profile", note: "Some states need everyone's consent. Keep the notice on unless recording is confirmed off." },
  ] },
  { title: "For later, not switched on", questions: [
    { id: "price_list", question: "What is your price list: base fee by square feet, age and foundation charges, add-ons, and any discounts?", required: false, goesTo: "Hold for later", note: "The receptionist does not quote in this version. Do not enter prices as something it may say." },
    { id: "software", question: "Which inspection software and calendar do you use, such as Spectora or HomeGauge?", required: false, goesTo: "Hold for later" },
    { id: "texting", question: "Would you like callers or your own phone to get a text after a call?", required: false, goesTo: "Hold for later", note: "Texting stays off until messaging registration and a separate approval." },
  ] },
];
