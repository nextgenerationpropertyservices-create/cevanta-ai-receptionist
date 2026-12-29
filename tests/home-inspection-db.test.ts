import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

/** Runs the repository's real migrations in a throwaway in-memory database. */
const inspection = "51000000-0000-4000-8000-000000000001";
const hvac = "51000000-0000-4000-8000-000000000002";
const connection = "51000000-0000-4000-8002-000000000001";
let database: PGlite;

const ingest = async (agent: string, call: string, description: string, priority = "normal") => {
  const input = { connection_id: connection, provider_account_id: agent, provider_event_id: `call_analyzed:${call}`, provider_call_id: call, lead_name: "Fictional Caller", lead_phone: "+15555550101", lead_description: description, lead_priority: priority };
  const { rows } = await database.query<{ result: { status: string; tenant_id?: string; lead_id?: string } }>("select public.ingest_retell_call_lead($1::jsonb) as result", [JSON.stringify(input)]);
  return rows[0].result;
};

beforeAll(async () => {
  database = await PGlite.create();
  await database.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin; create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb not null default '{}', email_confirmed_at timestamptz, deleted_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema public, auth to anon, authenticated, service_role;
    grant execute on function auth.uid() to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated;
  `);
  for (const file of readdirSync("supabase/migrations").filter(name => name.endsWith(".sql")).sort()) await database.exec(readFileSync(`supabase/migrations/${file}`, "utf8"));
  await database.exec(`
    insert into public.tenants(id,name,trade,timezone) values ('${inspection}','Fictional Ridge Home Inspections','Home inspection','America/New_York'),('${hvac}','Fictional Neighbor HVAC','HVAC','America/New_York');
    insert into integration_private.retell_connections(tenant_id,connection_id,provider_account_id) values ('${inspection}','${connection}','agent_fictional_home_inspection'),('${hvac}','${connection}','agent_fictional_hvac');
  `);
  // Newer releases gate receptionist leads by plan. Free workspaces are refused.
  const { rows } = await database.query("select 1 from information_schema.columns where table_schema='public' and table_name='tenants' and column_name='plan'");
  if (rows.length) await database.exec("update public.tenants set plan='managed_receptionist'");
}, 60_000);
afterAll(async () => { await database?.close(); });

describe("home inspection and HVAC clients on the shared pipeline", () => {
  it("stores each call only in the workspace its agent belongs to", async () => {
    expect(await ingest("agent_fictional_home_inspection", "call_fictional_hi", "Service: Buyer's home inspection.", "high")).toMatchObject({ status: "applied", tenant_id: inspection });
    expect(await ingest("agent_fictional_hvac", "call_fictional_hvac", "Service: No cooling.")).toMatchObject({ status: "applied", tenant_id: hvac });
    const { rows } = await database.query("select tenant_id, description, priority, status from public.leads order by description");
    expect(rows).toEqual([
      { tenant_id: inspection, description: "Service: Buyer's home inspection.", priority: "high", status: "new" },
      { tenant_id: hvac, description: "Service: No cooling.", priority: "normal", status: "new" },
    ]);
  });

  it("does not create a second lead when the same call is retried", async () => {
    expect((await ingest("agent_fictional_home_inspection", "call_fictional_hi", "Service: Buyer's home inspection.")).status).toBe("duplicate");
    expect((await database.query("select 1 from public.leads")).rows).toHaveLength(2);
  });

  it("stores nothing for an agent that is not mapped", async () => {
    expect((await ingest("agent_fictional_unmapped", "call_fictional_x", "Service: Other.")).status).toBe("unmapped_tenant");
    expect((await database.query("select 1 from public.leads")).rows).toHaveLength(2);
  });

  it("prepares no notification, booking or job by default", async () => {
    for (const table of ["integration_private.office_notification_outbox", "public.appointments", "public.jobs"]) expect((await database.query(`select 1 from ${table}`)).rows, table).toHaveLength(0);
  });
});
