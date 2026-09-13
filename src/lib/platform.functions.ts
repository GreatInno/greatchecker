import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export interface PlatformStats {
  users: number;
  documents: number;
  reports: number;
  institutions: number;
}

export const getPlatformStats = createServerFn({ method: "GET" }).handler(
  async (): Promise<PlatformStats> => {
    const { createClient } = await import("@supabase/supabase-js");
    const client = createClient(
      process.env["SUPABASE_URL"]!,
      process.env["SUPABASE_PUBLISHABLE_KEY"]!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { data, error } = await client.rpc("platform_stats");
    if (error || !data) return { users: 0, documents: 0, reports: 0, institutions: 0 };
    const row = Array.isArray(data) ? data[0] : data;
    return {
      users: Number(row?.users ?? 0),
      documents: Number(row?.documents ?? 0),
      reports: Number(row?.reports ?? 0),
      institutions: Number(row?.institutions ?? 0),
    };
  },
);

const InstitutionInput = z.object({
  institution_name: z.string().min(2),
  institution_type: z.string().min(2),
  user_count: z.string().optional().default(""),
  expected_submissions: z.string().optional().default(""),
  contact_person: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional().default(""),
  department: z.string().optional().default(""),
  services: z.array(z.string()).default([]),
  requirements: z.string().optional().default(""),
});

export const submitInstitutionEnquiry = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => InstitutionInput.parse(i))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("institution_enquiries").insert(data);
    if (error) throw new Error("Could not submit your request. Please try again.");

    const { notifyInbox } = await import("@/lib/notify.server");
    await notifyInbox(
      `Institutional access request — ${data.institution_name}`,
      [
        `Institution: ${data.institution_name}`,
        `Type: ${data.institution_type}`,
        `Contact person: ${data.contact_person}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone || "—"}`,
        `Department: ${data.department || "—"}`,
        `Expected users: ${data.user_count || "—"}`,
        `Expected submissions: ${data.expected_submissions || "—"}`,
        `Services: ${data.services.join(", ") || "—"}`,
        "",
        "Requirements:",
        data.requirements || "—",
      ].join("\n"),
      data.email,
    );
    return { ok: true };
  });

const ContactInput = z.object({
  category: z.string().min(2),
  name: z.string().min(2),
  email: z.string().email(),
  subject: z.string().optional().default(""),
  message: z.string().min(10),
});

export const submitContactEnquiry = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => ContactInput.parse(i))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_enquiries").insert(data);
    if (error) throw new Error("Could not send your message. Please try again.");

    const { notifyInbox } = await import("@/lib/notify.server");
    await notifyInbox(
      `Contact form — ${data.category}${data.subject ? `: ${data.subject}` : ""}`,
      [
        `Category: ${data.category}`,
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Subject: ${data.subject || "—"}`,
        "",
        data.message,
      ].join("\n"),
      data.email,
    );
    return { ok: true };
  });
