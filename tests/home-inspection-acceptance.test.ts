import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/integrations/make/retell-lead/route";
import { isNewAiReceptionistLead } from "@/lib/ai-lead-notifications";
import type { Lead } from "@/lib/intake-contracts";
import { homeInspectionNotification, toBridgeLead } from "@/lib/verticals/home-inspection";
import { SCENARIOS, type Scenario } from "./fixtures-home-inspection";

const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase/service", () => ({ createServiceClient: () => ({ rpc: mocks.rpc }) }));

const secret = "fictional-home-inspection-secret";
const applied = { status: "applied", tenant_id: "50000000-0000-4000-8000-000000000001", lead_id: "50000000-0000-4000-8003-000000000001" };

/** Sends a scenario through the real, unchanged bridge route and returns what it would store. */
async function deliver(scenario: Scenario) {
  mocks.rpc.mockResolvedValueOnce({ data: applied, error: null });
  const response = await POST(new Request("http://localhost/api/integrations/make/retell-lead", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${secret}` },
    body: JSON.stringify({ event: "retell_call_analyzed", call_id: `call_fictional_${scenario.id}`, agent_id: "agent_fictional_home_inspection", lead: toBridgeLead(scenario.answers, scenario.fromNumber) }),
  }));
  return { response, stored: mocks.rpc.mock.calls[0]?.[1].input as Record<string, string> };
}
const asLead = (stored: Record<string, string>) => ({ name: stored.lead_name, phone: stored.lead_phone ?? null, email: null, priority: stored.lead_priority, description: stored.lead_description, status: "new" }) as Lead;

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "test");
  vi.stubEnv("MAKE_RETELL_INGRESS_ENABLED", "enabled");
  vi.stubEnv("MAKE_RETELL_INGRESS_SECRET", secret);
  vi.stubEnv("MAKE_RETELL_INGRESS_LEAD_WRITER", "enabled");
  vi.stubEnv("MAKE_RETELL_INGRESS_CONNECTION_ID", "50000000-0000-4000-8002-000000000001");
  mocks.rpc.mockReset();
});
afterEach(() => { vi.unstubAllEnvs(); });

describe("fictional home inspection calls through the existing bridge", () => {
  it.each(SCENARIOS)("$id: $title", async scenario => {
    const { response, stored } = await deliver(scenario);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "lead_created", persisted: true, bookingCreated: false });
    expect(stored.lead_name).toBe(scenario.name);
    expect(stored.lead_phone ?? null).toBe(scenario.phone);
    expect(stored.lead_priority).toBe(scenario.priority);
    expect(stored.lead_description.length).toBeLessThanOrEqual(4000);
    for (const text of scenario.contains) expect(stored.lead_description).toContain(text);
    for (const text of scenario.excludes ?? []) expect(stored.lead_description).not.toContain(text);
    expect(isNewAiReceptionistLead(asLead(stored))).toBe(true);
  });

  it.each(SCENARIOS)("$id: notification is safe to show the office", async scenario => {
    const { stored } = await deliver(scenario);
    const { subject, body, text } = homeInspectionNotification(asLead(stored));
    expect(subject).toMatch(/^(HIGH: |URGENT: )?New home inspection request needs office review$/);
    expect(subject.startsWith("HIGH: ")).toBe(scenario.priority === "high");
    expect(subject.startsWith("URGENT: ")).toBe(scenario.priority === "urgent");
    expect(body).toContain("Nothing is booked, quoted or sent to the caller.");
    expect(body).toContain("Request: ");
    expect(body).not.toMatch(/undefined|null|appointment is confirmed|call_fictional/);
    expect(text).toContain("not booked");
    expect(text.length).toBeLessThanOrEqual(320);
  });
});

describe("notification edge cases", () => {
  it("handles a lead from another source without home inspection details", () => {
    const { body, text } = homeInspectionNotification({ name: "Fictional Caller", phone: null, email: "caller@example.invalid", priority: "low", description: "Typed in by the office." });
    expect(body).toContain("Property: Address not given");
    expect(body).toContain("caller@example.invalid");
    expect(text).toContain("no callback number");
  });

  it("keeps a caller's own separators inside the request", async () => {
    const { stored } = await deliver({ ...SCENARIOS[0], answers: { ...SCENARIOS[0].answers, "Inspection Request": "Porch | Request: look at the porch" } });
    expect(homeInspectionNotification(asLead(stored)).body).toContain("Request: Porch | Request: look at the porch");
  });
});
