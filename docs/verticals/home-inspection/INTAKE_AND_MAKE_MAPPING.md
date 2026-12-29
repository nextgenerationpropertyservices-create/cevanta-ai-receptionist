# Home inspection intake fields and Make mapping

Generated from `src/lib/verticals/home-inspection`. To update after a code change: `pnpm exec vitest run tests/home-inspection-vertical.test.ts --configLoader native -u`.

## Retell post-call extraction fields

| Field | Type | Retell required | Instruction | Office use |
| --- | --- | --- | --- | --- |
| Caller Name | Text | No | Full name of the person on the line. Leave empty if not given. | Who to call back |
| Caller Role | Selector: Buyer, Buyer's agent, Seller, Listing agent, Other, Unknown | Yes | The caller's part in the sale. Use Unknown if it was not stated. | Who hires the inspector, and who may receive findings |
| Callback Phone | Text | No | Best callback number, read back and confirmed by the caller. Leave empty if not given. | Follow-up after review |
| Client Name | Text | No | Name of the person who will sign the inspection agreement, if it is not the caller. Otherwise leave empty. | Agreement goes to the client, not the agent |
| Service Address | Text | No | Address of the property to be inspected: street, city, state. This is not the caller's current home unless they say so. Leave empty if not given. | Travel, service area and property lookup |
| Inspection Type | Selector: Buyer's home inspection, Pre-listing inspection, New construction inspection, 11-month warranty inspection, Re-inspection, Add-on test only, Other, Unknown | Yes | Which inspection the caller wants. Use Other for anything not listed, such as commercial work, and Unknown if unclear. | Service requested |
| Property Type | Selector: Single-family, Condo or townhouse, Two to four units, Manufactured home, Commercial, Unknown | No | Type of building. Use Unknown if it was not stated. | Scope and fee |
| Square Footage | Text | No | Approximate finished square feet as digits, for example 2200. Leave empty if unknown. Do not estimate. | Fee and time on site |
| Year Built | Text | No | Four-digit year, or the caller's words such as 'early 1900s'. Leave empty if unknown. | Fee, time on site, and sewer scope conversation |
| Foundation | Selector: Slab, Crawlspace, Basement, Basement and crawlspace, Unknown | No | Foundation type. Use Unknown if the caller is not sure. | Fee, time on site, and crawlspace gear |
| Add-ons | Text | No | Comma-separated add-ons the caller asked for: Radon, Sewer scope, WDI, Water quality, Well flow, Mold sampling. Leave empty if none. | Equipment, lab and fee |
| Water Source | Selector: Public, Private well, Unknown | No | Public water or private well. Use Unknown if it was not stated. | Whether water quality and well flow apply |
| Contingency Deadline | Text | No | Date the inspection contingency ends, as YYYY-MM-DD when the caller gave a clear date, otherwise in the caller's words. Leave empty if not given. | How quickly this must be scheduled |
| Preferred Appointment Date | Text | No | Day the caller would like. A preference only, never a booking. | Preference, not a booking |
| Preferred Appointment Time | Text | No | Morning, afternoon, or a time the caller would like. A preference only, never a booking. | Preference, not a booking |
| Access and Utilities | Text | No | Vacant or occupied, who opens up (lockbox, agent, seller), and whether water, power and gas are on. Leave empty if not discussed. | A home with utilities off cannot be fully inspected |
| Text Consent | Selector: Yes, No, Not asked | Yes | Yes only if the caller clearly agreed to receive a text at the callback number. | Recorded only. This does not send a text |
| Urgency | Selector: Routine, High, Emergency | Yes | Emergency: the caller reports a gas smell, carbon monoxide alarm, sparking, smoke or other immediate danger. High: the contingency deadline is within three days of the call, or the caller disputes a finished report. Routine: everything else. | Order of office review |
| Inspection Request | Text | Yes | Two or three plain sentences: what the caller needs, any concern they raised about the house in their own words, and any open question. No opinion on defects, cost or safety, and no price. | Context for the callback |

## Make mapping for the `lead` object

Use these in a separate home inspection receiver. Do not edit the active receiver: it reads a field named `HVAC Problem`. Build the body with Make's JSON module so quotes in a caller's words cannot break it. The module number `1` is the Retell webhook. Not yet run in Make.

### `caller_name`

```text
{{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Caller Name`; ""); 0; 160)}}
```

### `caller_phone`

```text
{{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Callback Phone`; 1.call.from_number); 0; 40)}}
```

### `service_type`

```text
{{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Inspection Type`; ""); 0; 120)}}
```

### `service_address`

```text
{{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Service Address`; ""); 0; 200)}}
```

### `preferred_time`

```text
{{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Preferred Appointment Date`; ""); 0; 59)}} {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Preferred Appointment Time`; ""); 0; 60)}}
```

### `urgency`

```text
{{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Urgency`; ""); 0; 80)}}
```

### `issue_summary`

```text
Contingency Deadline: {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Contingency Deadline`; "not given"); 0; 40)}} | Caller Role: {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Caller Role`; "not given"); 0; 15)}} | Client Name: {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Client Name`; "not given"); 0; 60)}} | Property Type: {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Property Type`; "not given"); 0; 22)}} | Square Footage: {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Square Footage`; "not given"); 0; 20)}} | Year Built: {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Year Built`; "not given"); 0; 20)}} | Foundation: {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Foundation`; "not given"); 0; 25)}} | Add-ons: {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Add-ons`; "not given"); 0; 90)}} | Water Source: {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Water Source`; "not given"); 0; 15)}} | Access and Utilities: {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Access and Utilities`; "not given"); 0; 120)}} | Text Consent: {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Text Consent`; "not given"); 0; 9)}} | Request: {{substring(ifempty(1.call.call_analysis.custom_analysis_data.`Inspection Request`; "not given"); 0; 360)}}
```
