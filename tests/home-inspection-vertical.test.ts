import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { CLIENT_INDUSTRY_TEMPLATES, SELF_SERVICE_ONBOARDING_STEPS, STANDARD_INTAKE_FIELDS, STANDARD_PROVIDER_BOUNDARIES, starterServicesForTrade, templateForTrade } from "@/lib/client-onboarding-blueprint";
import { validateConfiguration } from "@/lib/onboarding-validation";
import { HOME_INSPECTION_FIELDS, HOME_INSPECTION_QUESTIONNAIRE, HOME_INSPECTION_REQUEST_NOTES, HOME_INSPECTION_TEMPLATE, MAKE_LEAD_MAPPING, MAX_REQUEST, SUMMARY_DETAILS, homeInspectionGreeting, homeInspectionPrompt, retellPostCallFields, toBridgeLead } from "@/lib/verticals/home-inspection";
import { FICTIONAL_PROFILE, SCENARIOS } from "./fixtures-home-inspection";

const digest = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const ids = { tenant_id: "50000000-0000-4000-8000-000000000001", request_id: "50000000-0000-4000-8000-000000000002", expected_config_revision: 0 };

describe("existing trades are unchanged", () => {
  // Fingerprints taken from main at 26e640c, before this vertical was added.
  it.each([
    ["hvac", "a227f5831587f5d645cda6cd74d1c59f9266216eb6858b1ba175349051f4a168"],
    ["plumbing", "4900eb149ddf2de7f59c4fda524319aafd50ed84917742c47a0bced7e6cc8ce8"],
    ["electrical", "8f51252cbdbe792192ea3d16b51e907af6e25415753822a0c816959314d42f30"],
    ["roofing", "cf33e65be1bb25a72c3b9cb12ee9e8d14a1084177112eea131ac88d243dc3fe2"],
    ["general-trade", "acd73f0dbdb546467e52e133b98c560b147bc55655391d60ca91237d20a11d6f"],
  ])("keeps the %s template exactly as it was", (id, expected) => {
    expect(digest(CLIENT_INDUSTRY_TEMPLATES.find(template => template.id === id))).toBe(expected);
  });

  it("keeps the shared intake fields, setup steps and provider boundaries", () => {
    expect(digest([STANDARD_INTAKE_FIELDS, SELF_SERVICE_ONBOARDING_STEPS, STANDARD_PROVIDER_BOUNDARIES])).toBe("5d987072c2cca4033ec28a6d48750e3201dd211967b17102d99ba342af8c4cca");
  });

  it.each([
    ["HVAC", "hvac"], ["Heating and cooling inspection", "hvac"], ["Plumbing", "plumbing"], ["Electrical", "electrical"], ["Roof inspection", "roofing"],
    ["Water damage restoration", "general-trade"], ["Fire and water restoration contractor", "general-trade"], ["Mold inspection and remediation", "general-trade"], ["", "general-trade"],
  ])("still sends the trade %j to %s", (trade, id) => { expect(templateForTrade(trade).id).toBe(id); });
});

describe("home inspection configuration", () => {
  it.each(["Home inspection", "home inspector", "Certified Home Inspections LLC", "House inspection"])("selects the template for %j", trade => {
    expect(templateForTrade(trade)).toBe(HOME_INSPECTION_TEMPLATE);
  });

  it("produces starter services and request notes that Setup accepts", () => {
    const items = starterServicesForTrade("Home inspection");
    expect(items).toHaveLength(HOME_INSPECTION_TEMPLATE.defaultServices.length);
    expect(validateConfiguration("replace_services", { ...ids, payload: { items } }).ok).toBe(true);
    const booking = { lead_time_minutes: null, buffer_before_minutes: null, buffer_after_minutes: null, horizon_days: null, notes: HOME_INSPECTION_REQUEST_NOTES, acknowledged: true };
    expect(validateConfiguration("save_booking_preferences", { ...ids, payload: booking }).ok).toBe(true);
  });
});

describe("intake fields", () => {
  it("are unique, and choices exist only on selector fields", () => {
    expect(new Set(HOME_INSPECTION_FIELDS.map(field => field.name)).size).toBe(HOME_INSPECTION_FIELDS.length);
    for (const field of retellPostCallFields()) expect(field.type === "enum").toBe("choices" in field);
  });

  it("let Retell leave an unknown contact detail empty instead of inventing one", () => {
    const required = retellPostCallFields().filter(field => field.required).map(field => field.name);
    expect(required).toEqual(["Caller Role", "Inspection Type", "Text Consent", "Urgency", "Inspection Request"]);
  });

  it("all reach the office through the bridge mapping", () => {
    const answers = Object.fromEntries(HOME_INSPECTION_FIELDS.map((field, index) => [field.name, `v${index}v`]));
    const lead = JSON.stringify(toBridgeLead(answers));
    for (const [name, value] of Object.entries(answers)) expect(lead, name).toContain(value);
  });

  it("leave room for the request, and every selector choice fits its budget", () => {
    expect(MAX_REQUEST).toBeGreaterThanOrEqual(250);
    for (const field of HOME_INSPECTION_FIELDS) for (const choice of field.choices ?? []) {
      const max = SUMMARY_DETAILS[field.name as keyof typeof SUMMARY_DETAILS];
      if (max) expect(choice.length, `${field.name}: ${choice}`).toBeLessThanOrEqual(max);
    }
  });

  it("give Make the same result as the reference mapping", () => {
    // Evaluates only the two Make functions the mapping uses, substring and ifempty.
    const evaluate = (template: string, answers: Record<string, string | null | undefined>, from: string) => template.replace(/\{\{substring\(ifempty\(1\.call\.call_analysis\.custom_analysis_data\.`([^`]+)`; (?:"([^"]*)"|1\.call\.from_number)\); 0; (\d+)\)\}\}/g, (_all, name: string, fallback: string | undefined, max: string) => ((answers[name] ?? "").trim() || (fallback ?? from)).slice(0, Number(max)));
    for (const scenario of SCENARIOS) {
      const expected = toBridgeLead(scenario.answers, scenario.fromNumber);
      for (const [key, template] of Object.entries(MAKE_LEAD_MAPPING)) {
        const actual = evaluate(template, scenario.answers, scenario.fromNumber ?? "");
        expect(actual, `${scenario.id} ${key}`).not.toContain("{{");
        expect(actual.trim(), `${scenario.id} ${key}`).toBe(expected[key as keyof typeof expected]);
      }
    }
  });
});

describe("call script", () => {
  const prompt = homeInspectionPrompt(FICTIONAL_PROFILE);

  it("identifies itself as an AI and gives the recording notice", () => {
    expect(homeInspectionGreeting(FICTIONAL_PROFILE)).toContain("AI receptionist");
    expect(homeInspectionGreeting(FICTIONAL_PROFILE)).toContain("may be recorded");
    expect(homeInspectionGreeting({ ...FICTIONAL_PROFILE, recordingNotice: false })).not.toContain("recorded");
  });

  it("asks for every intake field that is not inferred, and lists every never-promise rule", () => {
    for (const field of HOME_INSPECTION_FIELDS) if (field.ask) expect(prompt).toContain(field.ask);
    for (const rule of HOME_INSPECTION_TEMPLATE.neverPromise) expect(prompt.toLowerCase()).toContain(`- ${rule.toLowerCase()}`);
  });

  it("puts safety before intake and closes without a booking", () => {
    expect(prompt.indexOf("# Safety comes first")).toBeLessThan(prompt.indexOf("# What to ask"));
    expect(prompt).toContain("Nothing is booked until they confirm it with you.");
  });

  it("contains no price, unfilled placeholder or other trade's wording", () => {
    expect(prompt).not.toMatch(/\$\s?\d|undefined|\[[a-z ]+\]|TODO|TBD/i);
    expect(prompt.match(/\{\{[^}]*\}\}/g)).toEqual(["{{current_time_America/New_York}}"]);
    expect(prompt).not.toMatch(/hvac|furnace|restoration|technician|dispatch/i);
  });

  it.each([
    ["a blank business name", { businessName: " " }], ["no services", { services: [] }], ["an unknown timezone", { timezone: "Mars/Base" }],
    ["braces in a field", { inspectorName: "{{user_number}}" }], ["braces in a rule", { extraNeverPromise: ["{{x}}"] }],
  ])("refuses %s", (_label, change) => { expect(() => homeInspectionPrompt({ ...FICTIONAL_PROFILE, ...change })).toThrow(); });
});

describe("review documents", () => {
  it("match the code", async () => {
    const cell = (value: string) => value.replaceAll("|", "\\|");
    const fields = ["# Home inspection intake fields and Make mapping", "", "Generated from `src/lib/verticals/home-inspection`. To update after a code change: `pnpm exec vitest run tests/home-inspection-vertical.test.ts --configLoader native -u`.", "", "## Retell post-call extraction fields", "", "| Field | Type | Retell required | Instruction | Office use |", "| --- | --- | --- | --- | --- |",
      ...HOME_INSPECTION_FIELDS.map((field, index) => `| ${field.name} | ${field.choices ? `Selector: ${field.choices.join(", ")}` : "Text"} | ${retellPostCallFields()[index].required ? "Yes" : "No"} | ${cell(field.description)} | ${cell(field.officeUse)} |`),
      "", "## Make mapping for the `lead` object", "", "Use these in a separate home inspection receiver. Do not edit the active receiver: it reads a field named `HVAC Problem`. Build the body with Make's JSON module so quotes in a caller's words cannot break it. The module number `1` is the Retell webhook. Not yet run in Make.", "",
      ...Object.entries(MAKE_LEAD_MAPPING).flatMap(([key, value]) => [`### \`${key}\``, "", "```text", value, "```", ""])].join("\n");
    const script = ["# Home inspection call script (fictional example)", "", "Generated by `homeInspectionPrompt` for a fictional client. For a real client, generate it from their questionnaire answers.", "", "## Greeting", "", "```text", homeInspectionGreeting(FICTIONAL_PROFILE), "```", "", "## Prompt", "", "````text", homeInspectionPrompt(FICTIONAL_PROFILE), "````", ""].join("\n");
    const questionnaire = ["# Home inspection onboarding questionnaire", "", "Business information only. Never collect passwords, API keys, payment details or customer lists here. If an answer is unknown, write \"decide later\".", "",
      ...HOME_INSPECTION_QUESTIONNAIRE.flatMap(section => [`## ${section.title}`, "", ...section.questions.flatMap(item => [`**${item.question}**${item.required ? " (required)" : ""}`, "", `Goes to: ${item.goesTo}${item.note ? `. ${item.note}` : ""}`, "", "Answer:", ""])]), "## Standard request notes", "", "Paste into Setup > Request preferences, then add the answers above.", "", "```text", HOME_INSPECTION_REQUEST_NOTES, "```", ""].join("\n");
    await expect(fields).toMatchFileSnapshot("../docs/verticals/home-inspection/INTAKE_AND_MAKE_MAPPING.md");
    await expect(script).toMatchFileSnapshot("../docs/verticals/home-inspection/CALL_SCRIPT.md");
    await expect(questionnaire).toMatchFileSnapshot("../docs/verticals/home-inspection/ONBOARDING_QUESTIONNAIRE.md");
  });
});
