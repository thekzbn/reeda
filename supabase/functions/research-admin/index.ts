import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const requestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("deleteAllStudyData"),
    studyId: z.number().int().positive(),
    confirmText: z.literal("DELETE STUDY DATA"),
  }),
]);

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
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

  const authHeader = req.headers.get("authorization") ?? "";
  const match = /^Bearer ([^\s,]+)$/.exec(authHeader);
  const token = match?.[1];
  if (!token) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
  const userEmail = userData?.user?.email?.toLowerCase();
  if (userError || !userEmail) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  const { data: roleRow, error: roleError } = await supabaseAdmin
    .from("researcher_roles")
    .select("role")
    .eq("email", userEmail)
    .maybeSingle();

  if (roleError || !roleRow) {
    return jsonResponse({ error: "Forbidden: research access required" }, 403);
  }
  if (roleRow.role !== "owner") {
    return jsonResponse({ error: "Only the study owner can delete study data." }, 403);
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

  const { studyId } = parsed.data;
  const results = await Promise.all([
    supabaseAdmin.from("survey_responses").delete().eq("study_id", studyId),
    supabaseAdmin.from("finding_memos").delete().eq("study_id", studyId),
    supabaseAdmin.from("theme_codes").delete().eq("study_id", studyId),
    supabaseAdmin.from("research_export_log").delete().eq("study_id", studyId),
  ]);

  const failed = results.find((res) => res.error);
  if (failed?.error) {
    return jsonResponse({ error: failed.error.message }, 500);
  }

  return jsonResponse({ deleted: true });
});
