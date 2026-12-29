import { AI_RECEPTIONIST_MARKER } from "@/lib/ai-lead-notifications";
import type { Lead } from "@/lib/intake-contracts";

/**
 * Office notification for a new home inspection lead. It renders text only and
 * sends nothing. It reads the stored lead, because the existing pipeline keeps
 * call details in the lead description rather than in separate columns.
 */
export type NotifiableLead = Pick<Lead, "name" | "phone" | "email" | "priority" | "description">;
export type OfficeNotification = { subject: string; body: string; text: string };

const FLAG: Record<Lead["priority"], string> = { low: "", normal: "", high: "HIGH: ", urgent: "URGENT: " };
const line = (description: string, label: string) => description.split("\n").find(row => row.startsWith(`${label}: `))?.slice(label.length + 2).replace(/\.$/, "").trim() ?? "";

export function homeInspectionNotification(lead: NotifiableLead): OfficeNotification {
  const summary = line(lead.description, "Summary");
  const cut = summary.indexOf(" | Request: ");
  const details = cut < 0 ? [] : summary.slice(0, cut).split(" | ");
  const request = cut < 0 ? summary : summary.slice(cut + " | Request: ".length);
  const deadline = details.find(item => item.startsWith("Contingency Deadline: "))?.slice("Contingency Deadline: ".length) || "not given";
  const service = line(lead.description, "Service") || "Inspection type not given";
  const address = line(lead.description, "Address") || "Address not given";
  const preferred = line(lead.description, "Preferred time") || "not given";
  const phone = lead.phone?.trim() || "no callback number";
  return {
    // The outbox keeps subjects for 160 characters or fewer, with no caller details.
    subject: `${FLAG[lead.priority]}New home inspection request needs office review`,
    body: [
      AI_RECEPTIONIST_MARKER,
      "",
      `Service: ${service}`,
      `Property: ${address}`,
      `Caller: ${lead.name}, ${phone}${lead.email ? `, ${lead.email}` : ""}`,
      `Preferred time: ${preferred} (a preference, not booked)`,
      ...details,
      "",
      `Request: ${request || "not given"}`,
      "",
      "Nothing is booked, quoted or sent to the caller. Before you confirm, check the calendar, the fee, and that the client has the inspection agreement.",
    ].join("\n"),
    text: `${FLAG[lead.priority]}Inspection request, not booked. ${lead.name.slice(0, 60)}, ${phone}. ${address.slice(0, 90)}. Deadline: ${deadline}. Details in Cevanta Leads.`,
  };
}
