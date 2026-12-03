/*
 * Reeda - a reading environment for PDFs.
 * Copyright (C) 2026 Quing (thekzbn)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabase as publicSupabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import {
  FORM_1_V1_2,
  Q21_ITEMS,
  sanitizeAndValidateSubmission,
  type SurveyAnswers,
} from "./questionnaire";
import type { SurveyResponseRecord } from "./analysis";

export type ResearcherRole = "owner" | "researcher";

export interface StudyRecord {
  id: number;
  title: string;
  active_version: string;
  status: "open" | "closed";
  closed_at: string | null;
  scheduled_deletion_at: string | null;
}

export interface FindingMemoRecord {
  id: string;
  study_id: number;
  finding_key: string;
  content: string;
  updated_by_email: string | null;
  updated_at: string;
}

export interface ThemeCodeRecord {
  id: string;
  study_id: number;
  name: string;
  created_by_email: string | null;
  created_at: string;
}

export interface ResponseThemeTagRecord {
  id: string;
  response_id: string;
  question_id: string;
  code_id: string;
  applied_by_email: string;
  applied_at: string;
}

export interface ResearcherRoleRecord {
  email: string;
  role: ResearcherRole;
  added_by_email: string | null;
  created_at: string;
}

export interface ExportLogRecord {
  id: string;
  study_id: number;
  exported_by_email: string;
  export_format: string;
  response_count: number;
  exported_at: string;
}

export interface DashboardPayload {
  role: ResearcherRole;
  email: string;
  study: StudyRecord;
  responses: SurveyResponseRecord[];
  memos: FindingMemoRecord[];
  themeCodes: ThemeCodeRecord[];
  themeTags: ResponseThemeTagRecord[];
  previousVisitedAt: string | null;
  roles: ResearcherRoleRecord[];
  exportLog: ExportLogRecord[];
}

async function invokeEdgeFunction<T>(
  client: SupabaseClient<Database>,
  functionName: string,
  body: Record<string, unknown>,
): Promise<T> {
  const { data, error } = await client.functions.invoke<T & { error?: string }>(functionName, {
    body,
  });

  if (error) {
    let message = error.message || "Request failed.";
    const context = (error as { context?: unknown }).context;
    if (context && typeof (context as Response).json === "function") {
      try {
        const errBody = (await (context as Response).clone().json()) as { error?: unknown };
        if (typeof errBody?.error === "string" && errBody.error) {
          message = errBody.error;
        }
      } catch {
        // Ignore non-JSON error bodies
      }
    }
    throw new Error(message);
  }

  if (!data) {
    throw new Error("Empty response from edge function.");
  }
  if (typeof (data as { error?: unknown }).error === "string") {
    throw new Error((data as { error: string }).error);
  }

  return data;
}

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

async function requireResearcherContext(
  supabase: SupabaseClient<Database>,
): Promise<{ role: ResearcherRole; email: string }> {
  const [{ data: roleData, error: roleError }, { data: userData, error: userError }] =
    await Promise.all([supabase.rpc("get_researcher_role"), supabase.auth.getUser()]);

  if (userError || !userData?.user?.email) {
    throw new Error("Unauthorized");
  }
  if (roleError || (roleData !== "owner" && roleData !== "researcher")) {
    throw new Error("Forbidden: research access required");
  }

  return {
    role: roleData,
    email: userData.user.email.toLowerCase(),
  };
}

// --- Public anonymous participant endpoints ---
// Intentionally do NOT use requireSupabaseAuth, cookies, or request headers.

export const getPublicStudyMetaFn = createServerFn({ method: "GET" })
  .validator(z.object({ studyId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    return invokeEdgeFunction<{
      id: number;
      title: string;
      activeVersion: string;
      status: "open" | "closed";
    }>(publicSupabase, "research-public", {
      action: "getStudyMeta",
      studyId: data.studyId,
    });
  });

export const submitSurveyResponseFn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      studyId: z.number().int().positive(),
      version: z.string().min(1),
      answers: z.record(z.unknown()),
      durationSeconds: z.number().int().min(0).max(86400).nullable().optional(),
    }),
  )
  .handler(async ({ data }) => {
    if (data.studyId !== FORM_1_V1_2.studyId || data.version !== FORM_1_V1_2.version) {
      throw new Error("This form version is no longer active. Please reload the page.");
    }

    const validated = sanitizeAndValidateSubmission(FORM_1_V1_2, data.answers);
    if (!validated.ok) {
      throw new Error(validated.error);
    }

    return invokeEdgeFunction<{ withdrawalCode: string }>(publicSupabase, "research-public", {
      action: "submitResponse",
      studyId: data.studyId,
      version: data.version,
      answers: validated.answers,
      durationSeconds: data.durationSeconds ?? null,
    });
  });

export const withdrawSurveyResponseFn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      studyId: z.number().int().positive(),
      withdrawalCode: z.string().trim().min(6).max(64),
    }),
  )
  .handler(async ({ data }) => {
    return invokeEdgeFunction<{ deleted: boolean }>(publicSupabase, "research-public", {
      action: "withdrawResponse",
      studyId: data.studyId,
      withdrawalCode: data.withdrawalCode,
    });
  });

// --- Authenticated researcher endpoints ---

export const getMyResearchRoleFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [{ data: roleData }, { data: userData }] = await Promise.all([
      context.supabase.rpc("get_researcher_role"),
      context.supabase.auth.getUser(),
    ]);

    const role =
      roleData === "owner" || roleData === "researcher" ? (roleData as ResearcherRole) : null;
    return {
      role,
      email: userData?.user?.email?.toLowerCase() ?? null,
    };
  });

export const getResearchDashboardDataFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ studyId: z.number().int().positive() }))
  .handler(async ({ context, data }): Promise<DashboardPayload> => {
    const { role, email } = await requireResearcherContext(context.supabase);

    const [studyRes, responsesRes, memosRes, codesRes, tagsRes, visitRes] = await Promise.all([
      context.supabase.from("research_studies").select("*").eq("id", data.studyId).single(),
      context.supabase
        .from("survey_responses")
        .select("id, study_id, questionnaire_version, answers, duration_seconds, submitted_at")
        .eq("study_id", data.studyId)
        .order("submitted_at", { ascending: false }),
      context.supabase.from("finding_memos").select("*").eq("study_id", data.studyId),
      context.supabase
        .from("theme_codes")
        .select("*")
        .eq("study_id", data.studyId)
        .order("name", { ascending: true }),
      context.supabase.from("response_theme_tags").select("*"),
      context.supabase
        .from("researcher_visits")
        .select("last_visited_at")
        .eq("study_id", data.studyId)
        .eq("email", email)
        .maybeSingle(),
    ]);

    if (studyRes.error || !studyRes.data) {
      throw new Error("Could not load study.");
    }
    if (responsesRes.error) {
      throw new Error("Could not load survey responses.");
    }

    let roles: ResearcherRoleRecord[] = [];
    let exportLog: ExportLogRecord[] = [];
    if (role === "owner") {
      const [rolesRes, logRes] = await Promise.all([
        context.supabase
          .from("researcher_roles")
          .select("*")
          .order("created_at", { ascending: true }),
        context.supabase
          .from("research_export_log")
          .select("*")
          .eq("study_id", data.studyId)
          .order("exported_at", { ascending: false })
          .limit(50),
      ]);
      roles = (rolesRes.data ?? []) as ResearcherRoleRecord[];
      exportLog = (logRes.data ?? []) as ExportLogRecord[];
    }

    return {
      role,
      email,
      study: studyRes.data as StudyRecord,
      responses: (responsesRes.data ?? []).map((r) => ({
        ...r,
        answers: (r.answers ?? {}) as SurveyAnswers,
      })),
      memos: (memosRes.data ?? []) as FindingMemoRecord[],
      themeCodes: (codesRes.data ?? []) as ThemeCodeRecord[],
      themeTags: (tagsRes.data ?? []) as ResponseThemeTagRecord[],
      previousVisitedAt: visitRes.data?.last_visited_at ?? null,
      roles,
      exportLog,
    };
  });

export const markResearchVisitedFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ studyId: z.number().int().positive() }))
  .handler(async ({ context, data }) => {
    const { email } = await requireResearcherContext(context.supabase);
    const nowIso = new Date().toISOString();
    const { error } = await context.supabase.from("researcher_visits").upsert(
      {
        study_id: data.studyId,
        email,
        last_visited_at: nowIso,
      },
      { onConflict: "study_id,email" },
    );
    if (error) throw new Error("Could not update visit timestamp.");
    return { lastVisitedAt: nowIso };
  });

export const saveFindingMemoFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    z.object({
      studyId: z.number().int().positive(),
      findingKey: z.string().min(1).max(120),
      content: z.string().max(4000),
    }),
  )
  .handler(async ({ context, data }) => {
    const { email } = await requireResearcherContext(context.supabase);
    const nowIso = new Date().toISOString();
    const { data: memo, error } = await context.supabase
      .from("finding_memos")
      .upsert(
        {
          study_id: data.studyId,
          finding_key: data.findingKey,
          content: data.content.trim(),
          updated_by_email: email,
          updated_at: nowIso,
        },
        { onConflict: "study_id,finding_key" },
      )
      .select("*")
      .single();

    if (error || !memo) throw new Error("Could not save memo.");
    return memo as FindingMemoRecord;
  });

export const createThemeCodeFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    z.object({
      studyId: z.number().int().positive(),
      name: z.string().trim().min(1).max(80),
    }),
  )
  .handler(async ({ context, data }) => {
    const { email } = await requireResearcherContext(context.supabase);
    const { data: code, error } = await context.supabase
      .from("theme_codes")
      .insert({
        study_id: data.studyId,
        name: data.name.trim(),
        created_by_email: email,
      })
      .select("*")
      .single();

    if (error || !code) {
      throw new Error("Could not create theme code (it may already exist).");
    }
    return code as ThemeCodeRecord;
  });

export const toggleResponseThemeTagFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    z.object({
      responseId: z.string().uuid(),
      questionId: z.string().min(1).max(16),
      codeId: z.string().uuid(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { email } = await requireResearcherContext(context.supabase);

    const { data: existing } = await context.supabase
      .from("response_theme_tags")
      .select("id")
      .eq("response_id", data.responseId)
      .eq("question_id", data.questionId)
      .eq("code_id", data.codeId)
      .maybeSingle();

    if (existing) {
      const { error } = await context.supabase
        .from("response_theme_tags")
        .delete()
        .eq("id", existing.id);
      if (error) throw new Error("Could not remove theme tag.");
      return { action: "removed" as const, id: existing.id };
    }

    const { data: inserted, error } = await context.supabase
      .from("response_theme_tags")
      .insert({
        response_id: data.responseId,
        question_id: data.questionId,
        code_id: data.codeId,
        applied_by_email: email,
      })
      .select("*")
      .single();

    if (error || !inserted) throw new Error("Could not apply theme tag.");
    return { action: "added" as const, tag: inserted as ResponseThemeTagRecord };
  });

export const exportResponsesCsvFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ studyId: z.number().int().positive() }))
  .handler(async ({ context, data }) => {
    const { email } = await requireResearcherContext(context.supabase);

    const { data: responses, error } = await context.supabase
      .from("survey_responses")
      .select("id, questionnaire_version, duration_seconds, submitted_at, answers")
      .eq("study_id", data.studyId)
      .order("submitted_at", { ascending: true });

    if (error) throw new Error("Could not export responses.");

    const rows = responses ?? [];
    const questionColumns: string[] = [];
    for (const q of FORM_1_V1_2.questions) {
      if (q.type === "matrix_5") {
        for (const item of Q21_ITEMS) {
          questionColumns.push(`${q.id}_${item.id}`);
        }
      } else {
        questionColumns.push(q.id);
        if (q.otherOption) {
          questionColumns.push(`${q.id}_other`);
        }
      }
    }

    const headers = [
      "response_id",
      "questionnaire_version",
      "submitted_at",
      "duration_seconds",
      ...questionColumns,
    ];

    const lines = [headers.map(csvEscape).join(",")];
    for (const r of rows) {
      const ans = (r.answers ?? {}) as SurveyAnswers;
      const q21 = (
        ans["Q21"] && typeof ans["Q21"] === "object" && !Array.isArray(ans["Q21"]) ? ans["Q21"] : {}
      ) as Record<string, unknown>;

      const values = [
        r.id,
        r.questionnaire_version,
        r.submitted_at,
        r.duration_seconds !== null ? String(r.duration_seconds) : "",
        ...questionColumns.map((col) => {
          if (col.startsWith("Q21_")) {
            const itemKey = col.slice(4);
            const v = q21[itemKey];
            return v === undefined || v === null ? "" : String(v);
          }
          const val = ans[col];
          if (Array.isArray(val)) return val.join("; ");
          if (typeof val === "string" || typeof val === "number") return String(val);
          return "";
        }),
      ];
      lines.push(values.map(csvEscape).join(","));
    }

    await context.supabase.from("research_export_log").insert({
      study_id: data.studyId,
      exported_by_email: email,
      export_format: "csv",
      response_count: rows.length,
    });

    const datePart = new Date().toISOString().slice(0, 10);
    return {
      csv: lines.join("\n"),
      filename: `reeda-study-${data.studyId}-responses-${datePart}.csv`,
      count: rows.length,
    };
  });

// --- Owner-only functions ---

export const addResearcherRoleFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    z.object({
      email: z.string().trim().email(),
      role: z.enum(["owner", "researcher"]),
    }),
  )
  .handler(async ({ context, data }) => {
    const { role, email: actorEmail } = await requireResearcherContext(context.supabase);
    if (role !== "owner") throw new Error("Only the study owner can manage access.");

    const targetEmail = data.email.trim().toLowerCase();
    const { error } = await context.supabase.from("researcher_roles").upsert(
      {
        email: targetEmail,
        role: data.role,
        added_by_email: actorEmail,
      },
      { onConflict: "email" },
    );

    if (error) throw new Error("Could not update researcher access.");
    return { email: targetEmail, role: data.role };
  });

export const removeResearcherRoleFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ email: z.string().trim().email() }))
  .handler(async ({ context, data }) => {
    const { role } = await requireResearcherContext(context.supabase);
    if (role !== "owner") throw new Error("Only the study owner can manage access.");

    const targetEmail = data.email.trim().toLowerCase();
    const { data: owners } = await context.supabase
      .from("researcher_roles")
      .select("email")
      .eq("role", "owner");

    if ((owners ?? []).length <= 1 && owners?.some((o) => o.email === targetEmail)) {
      throw new Error("Cannot remove the last study owner.");
    }

    const { error } = await context.supabase
      .from("researcher_roles")
      .delete()
      .eq("email", targetEmail);

    if (error) throw new Error("Could not remove researcher.");
    return { removed: targetEmail };
  });

export const closeResearchStudyFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ studyId: z.number().int().positive() }))
  .handler(async ({ context, data }) => {
    const { role } = await requireResearcherContext(context.supabase);
    if (role !== "owner") throw new Error("Only the study owner can close the study.");

    const closedAt = new Date();
    const deletionAt = new Date(closedAt);
    deletionAt.setUTCMonth(deletionAt.getUTCMonth() + 36);

    const { data: updated, error } = await context.supabase
      .from("research_studies")
      .update({
        status: "closed",
        closed_at: closedAt.toISOString(),
        scheduled_deletion_at: deletionAt.toISOString(),
      })
      .eq("id", data.studyId)
      .select("*")
      .single();

    if (error || !updated) throw new Error("Could not close the study.");
    return updated as StudyRecord;
  });

export const deleteAllStudyDataFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    z.object({
      studyId: z.number().int().positive(),
      confirmText: z.literal("DELETE STUDY DATA"),
    }),
  )
  .handler(async ({ context, data }) => {
    const { role } = await requireResearcherContext(context.supabase);
    if (role !== "owner") throw new Error("Only the study owner can delete study data.");

    return invokeEdgeFunction<{ deleted: boolean }>(context.supabase, "research-admin", {
      action: "deleteAllStudyData",
      studyId: data.studyId,
      confirmText: data.confirmText,
    });
  });
