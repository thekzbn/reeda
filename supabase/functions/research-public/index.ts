import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const requestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("getStudyMeta"),
    studyId: z.number().int().positive(),
  }),
  z.object({
    action: z.literal("submitResponse"),
    studyId: z.number().int().positive(),
    version: z.string().min(1),
    answers: z.record(z.unknown()),
    durationSeconds: z.number().int().min(0).max(86400).nullable().optional(),
  }),
  z.object({
    action: z.literal("withdrawResponse"),
    studyId: z.number().int().positive(),
    withdrawalCode: z.string().trim().min(6).max(64),
  }),
]);

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function generateWithdrawalCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  let raw = "";
  for (let i = 0; i < 12; i++) {
    raw += alphabet[bytes[i]! % alphabet.length];
  }
  return `REEDA-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

async function hashWithdrawalCode(code: string): Promise<string> {
  const normalized = code.trim().toUpperCase();
  const data = new TextEncoder().encode(normalized);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: "Server configuration error." }, 500);
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body." }, 400);
  }

  const parsed = requestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonResponse({ error: "Invalid request payload." }, 400);
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const payload = parsed.data;

  if (payload.action === "getStudyMeta") {
    const { data: study, error } = await supabaseAdmin
      .from("research_studies")
      .select("id, title, active_version, status")
      .eq("id", payload.studyId)
      .maybeSingle();

    if (error || !study) {
      return jsonResponse({ error: "Study not found." }, 404);
    }

    return jsonResponse({
      id: study.id,
      title: study.title,
      activeVersion: study.active_version,
      status: study.status as "open" | "closed",
    });
  }

  if (payload.action === "submitResponse") {
    const { data: study, error: studyError } = await supabaseAdmin
      .from("research_studies")
      .select("id, status, active_version")
      .eq("id", payload.studyId)
      .maybeSingle();

    if (studyError || !study) {
      return jsonResponse({ error: "Study not found." }, 404);
    }
    if (study.status !== "open") {
      return jsonResponse(
        { error: "This survey is now closed and no longer accepting responses." },
        400,
      );
    }
    if (study.active_version !== payload.version) {
      return jsonResponse(
        { error: "This form version is no longer active. Please reload the page." },
        400,
      );
    }

    const withdrawalCode = generateWithdrawalCode();
    const tokenHash = await hashWithdrawalCode(withdrawalCode);

    const { error: insertError } = await supabaseAdmin.from("survey_responses").insert({
      study_id: payload.studyId,
      questionnaire_version: study.active_version,
      answers: payload.answers,
      duration_seconds: payload.durationSeconds ?? null,
      withdrawal_token_hash: tokenHash,
    });

    if (insertError) {
      return jsonResponse({ error: "Could not save your response. Please try again." }, 500);
    }

    return jsonResponse({ withdrawalCode });
  }

  // action === "withdrawResponse"
  const tokenHash = await hashWithdrawalCode(payload.withdrawalCode);
  const { data: deletedRows, error } = await supabaseAdmin
    .from("survey_responses")
    .delete()
    .eq("study_id", payload.studyId)
    .eq("withdrawal_token_hash", tokenHash)
    .select("id");

  if (error) {
    return jsonResponse({ error: "Could not process withdrawal right now." }, 500);
  }

  return jsonResponse({ deleted: (deletedRows?.length ?? 0) > 0 });
});
