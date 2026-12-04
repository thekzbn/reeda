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

import { useMemo, useState, type FormEvent } from "react";
import { AlertTriangle, Check, Download, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  COMPARISON_SEGMENTS,
  SMALL_GROUP_THRESHOLD,
  computeFindings,
  computeQ21Summary,
  computeQuestionComparison,
  computeResponseFlags,
  computeTensions,
  getArrayAnswer,
  getMatrixAnswer,
  getStringAnswer,
  type SegmentId,
  type SurveyResponseRecord,
} from "@/lib/research/analysis";
import {
  FORM_1_V1_2,
  NOT_SURE_OPTION,
  Q21_ITEMS,
  getSingleSelectChoices,
  otherTextKey,
} from "@/lib/research/questionnaire";
import type { DashboardPayload } from "@/lib/research/research.functions";
import { FindingChart } from "./FindingChart";

function MarginMemo({
  findingKey,
  initialContent,
  updatedBy,
  updatedAt,
  onSave,
}: {
  findingKey: string;
  initialContent: string;
  updatedBy?: string | null | undefined;
  updatedAt?: string | null | undefined;
  onSave: (findingKey: string, content: string) => Promise<void>;
}) {
  const [text, setText] = useState(initialContent);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const dirty = text !== initialContent;

  return (
    <aside className="border-t border-border/60 pt-4 lg:border-t-0 lg:border-l lg:border-border lg:pt-0 lg:pl-6">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">Margin memo</span>
        {updatedBy && updatedAt && (
          <span className="text-[11px] text-muted-foreground">
            {updatedBy.split("@")[0]} · {new Date(updatedAt).toLocaleDateString()}
          </span>
        )}
      </div>
      <Textarea
        rows={4}
        className="squircle mt-2 bg-background text-xs"
        placeholder="Note what stands out, caveats, or follow-up questions..."
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setSaved(false);
        }}
      />
      <div className="mt-2 flex items-center justify-end gap-2">
        {saved && (
          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Check className="h-3 w-3" /> Saved
          </span>
        )}
        <Button
          type="button"
          size="sm"
          variant={dirty ? "default" : "outline"}
          className="squircle h-7 px-2.5 text-xs"
          disabled={saving || !dirty}
          onClick={async () => {
            setSaving(true);
            try {
              await onSave(findingKey, text);
              setSaved(true);
            } finally {
              setSaving(false);
            }
          }}
        >
          {saving ? "Saving..." : "Save memo"}
        </Button>
      </div>
    </aside>
  );
}

export function FindingsView({
  payload,
  onSaveMemo,
  onOpenCompare,
  onMarkCaughtUp,
}: {
  payload: DashboardPayload;
  onSaveMemo: (findingKey: string, content: string) => Promise<void>;
  onOpenCompare: (segmentId: SegmentId) => void;
  onMarkCaughtUp: () => Promise<void>;
}) {
  const findings = useMemo(
    () => computeFindings(payload.responses, payload.previousVisitedAt),
    [payload.responses, payload.previousVisitedAt],
  );
  const q21Summary = useMemo(() => computeQ21Summary(payload.responses), [payload.responses]);
  const memoMap = useMemo(
    () => new Map(payload.memos.map((m) => [m.finding_key, m])),
    [payload.memos],
  );

  const anyChanged = findings.some((f) => f.changedSinceLastVisit);
  const central = findings.filter((f) => f.group === "central");
  const supporting = findings.filter((f) => f.group === "supporting");

  if (payload.responses.length === 0) {
    return (
      <div className="squircle-lg border-2 border-dashed border-border p-12 text-center">
        <p className="text-[15px] font-medium text-foreground">No responses yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Share <code className="font-mono text-xs">/form/1</code> to begin collecting responses.
          Findings will appear here as soon as the first response arrives.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6 text-xs leading-relaxed text-muted-foreground">
        <p className="max-w-2xl">
          Exploratory sample ({payload.responses.length}{" "}
          {payload.responses.length === 1 ? "response" : "responses"}). Participants come from a
          personal network, so these findings describe the people reached rather than students or
          readers in general. Patterns show correlations, not causation.
        </p>
        {anyChanged && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="squircle h-8 shrink-0 text-xs"
            onClick={() => void onMarkCaughtUp()}
          >
            Mark caught up
          </Button>
        )}
      </div>

      {[
        { heading: "Central relationships", items: central },
        { heading: "Supporting themes", items: supporting },
      ].map((section) => (
        <section key={section.heading}>
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            {section.heading}
          </h2>

          <div className="mt-4 divide-y divide-border border-y border-border">
            {section.items.map((finding) => {
              const memo = memoMap.get(finding.key);
              return (
                <div key={finding.key} className="grid gap-6 py-7 lg:grid-cols-[1fr_240px]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        {finding.title}
                      </span>
                      {finding.changedSinceLastVisit && (
                        <span className="rounded-md bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
                          Updated since last visit
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-base font-medium leading-snug text-foreground">
                      {finding.sentence}
                    </p>

                    {finding.note && (
                      <p className="mt-1.5 text-xs text-muted-foreground">{finding.note}</p>
                    )}

                    <FindingChart
                      title={finding.chartTitle}
                      data={finding.chartData}
                      primaryLabel={finding.primaryLabel}
                      secondaryLabel={finding.secondaryLabel}
                    />

                    {finding.compareSegmentId && (
                      <div className="mt-4">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="squircle -ml-2 h-7 px-2 text-xs text-primary"
                          onClick={() => onOpenCompare(finding.compareSegmentId!)}
                        >
                          Open in Compare &rarr;
                        </Button>
                      </div>
                    )}
                  </div>

                  <MarginMemo
                    findingKey={finding.key}
                    initialContent={memo?.content ?? ""}
                    updatedBy={memo?.updated_by_email}
                    updatedAt={memo?.updated_at}
                    onSave={onSaveMemo}
                  />
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {/* Q21 feature importance: raw rating + within-person rank */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          Feature priorities (Q21): raw rating and within-person rank
        </h2>
        <p className="text-xs text-muted-foreground">
          Because respondents often rate many items 4 or 5, within-person rank (1 = highest rated
          for that person, excluding Not sure) separates relative priorities.
        </p>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-surface/60 text-muted-foreground">
                <th className="px-4 py-2.5 font-medium">Feature</th>
                <th className="px-4 py-2.5 font-medium">Mean rank (lower = higher priority)</th>
                <th className="px-4 py-2.5 font-medium">Mean rating (1-5)</th>
                <th className="px-4 py-2.5 font-medium">Rated</th>
                <th className="px-4 py-2.5 font-medium">Not sure</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {q21Summary.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-2.5 font-medium text-foreground">{row.label}</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums">{row.meanRank ?? "-"}</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums">{row.meanRating ?? "-"}</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums text-muted-foreground">
                    {row.ratedCount}
                  </td>
                  <td className="px-4 py-2.5 font-mono tabular-nums text-muted-foreground">
                    {row.notSureCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function CompareView({
  responses,
  initialSegmentId,
}: {
  responses: SurveyResponseRecord[];
  initialSegmentId: SegmentId;
}) {
  const [lensMode, setLensMode] = useState<"segment" | "answer">("segment");
  const [segmentId, setSegmentId] = useState<SegmentId>(initialSegmentId);
  const [answerQuestionId, setAnswerQuestionId] = useState<string>("Q1");
  const [answerOption, setAnswerOption] = useState<string>("Every day");

  const filterableQuestions = useMemo(
    () =>
      FORM_1_V1_2.questions.filter(
        (q) => q.type === "single_select" || q.type === "multi_select" || q.type === "scale_5",
      ),
    [],
  );

  const selectedAnswerQuestion = useMemo(
    () => filterableQuestions.find((q) => q.id === answerQuestionId) ?? filterableQuestions[0]!,
    [filterableQuestions, answerQuestionId],
  );

  const availableOptions = useMemo(() => {
    if (selectedAnswerQuestion.type === "single_select") {
      return getSingleSelectChoices(selectedAnswerQuestion);
    }
    if (selectedAnswerQuestion.type === "multi_select") {
      return selectedAnswerQuestion.options ?? [];
    }
    return [
      ...(selectedAnswerQuestion.scalePoints ?? []).map((p) => String(p.value)),
      ...(selectedAnswerQuestion.extraSingleOptions ?? []),
      ...(selectedAnswerQuestion.includeNotSure ? [NOT_SURE_OPTION] : []),
    ];
  }, [selectedAnswerQuestion]);

  const { groupA, groupB, labelA, labelB } = useMemo(() => {
    if (lensMode === "segment") {
      const seg = COMPARISON_SEGMENTS.find((s) => s.id === segmentId) ?? COMPARISON_SEGMENTS[0]!;
      const a: SurveyResponseRecord[] = [];
      const b: SurveyResponseRecord[] = [];
      for (const r of responses) {
        const res = seg.predicate(r.answers);
        if (res === "A") a.push(r);
        else if (res === "B") b.push(r);
      }
      return { groupA: a, groupB: b, labelA: seg.groupALabel, labelB: seg.groupBLabel };
    }

    const a: SurveyResponseRecord[] = [];
    const b: SurveyResponseRecord[] = [];
    for (const r of responses) {
      const val = r.answers[selectedAnswerQuestion.id];
      const matches = Array.isArray(val)
        ? val.includes(answerOption)
        : String(val ?? "") === answerOption;
      if (matches) a.push(r);
      else b.push(r);
    }
    return {
      groupA: a,
      groupB: b,
      labelA: `${selectedAnswerQuestion.id} = ${answerOption}`,
      labelB: "Everyone else",
    };
  }, [lensMode, segmentId, responses, selectedAnswerQuestion, answerOption]);

  const tooSmallA = groupA.length < SMALL_GROUP_THRESHOLD;
  const tooSmallB = groupB.length < SMALL_GROUP_THRESHOLD;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center rounded-lg border border-border p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setLensMode("segment")}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              lensMode === "segment"
                ? "bg-accent font-semibold text-accent-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Segments
          </button>
          <button
            type="button"
            onClick={() => setLensMode("answer")}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              lensMode === "answer"
                ? "bg-accent font-semibold text-accent-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Any answer
          </button>
        </div>

        {lensMode === "segment" ? (
          <select
            aria-label="Comparison segment"
            value={segmentId}
            onChange={(e) => setSegmentId(e.target.value as SegmentId)}
            className="squircle h-9 border border-border bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {COMPARISON_SEGMENTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter question"
              value={selectedAnswerQuestion.id}
              onChange={(e) => {
                const nextId = e.target.value;
                setAnswerQuestionId(nextId);
                const q = filterableQuestions.find((x) => x.id === nextId);
                if (q) {
                  const firstOpt =
                    q.type === "single_select"
                      ? getSingleSelectChoices(q)[0]
                      : q.type === "multi_select"
                        ? q.options?.[0]
                        : String(q.scalePoints?.[0]?.value ?? "1");
                  if (firstOpt) setAnswerOption(firstOpt);
                }
              }}
              className="squircle h-9 border border-border bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {filterableQuestions.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.id}: {q.prompt.slice(0, 52)}...
                </option>
              ))}
            </select>

            <select
              aria-label="Filter option"
              value={answerOption}
              onChange={(e) => setAnswerOption(e.target.value)}
              className="squircle h-9 max-w-xs border border-border bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {availableOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs">
        <span className="font-medium text-foreground">
          Group A: {labelA} ({groupA.length})
        </span>
        <span className="text-muted-foreground">vs</span>
        <span className="font-medium text-foreground">
          Group B: {labelB} ({groupB.length})
        </span>
        {(tooSmallA || tooSmallB) && (
          <span className="squircle flex items-center gap-1.5 bg-accent px-2.5 py-1 text-accent-foreground">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            At least one group has fewer than {SMALL_GROUP_THRESHOLD} respondents; read with
            caution.
          </span>
        )}
      </div>

      <div className="divide-y divide-border border-t border-border">
        {filterableQuestions.map((q) => {
          const data = computeQuestionComparison(q, groupA, groupB);
          return (
            <div key={q.id} className="py-6">
              <p className="text-xs font-medium text-muted-foreground">{q.id}</p>
              <p className="mt-1 text-sm font-medium text-foreground">{q.prompt}</p>
              <FindingChart
                title="Counts by group"
                data={data}
                primaryLabel={`Group A (${groupA.length})`}
                secondaryLabel={`Group B (${groupB.length})`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TensionsView({
  responses,
  onInspectRespondent,
}: {
  responses: SurveyResponseRecord[];
  onInspectRespondent: (responseId: string) => void;
}) {
  const tensions = useMemo(() => computeTensions(responses), [responses]);

  if (responses.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No responses yet to compare say/do pairs.</p>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-xs text-muted-foreground">
        Pairs where stated preferences or habits diverge from reported behaviour.
      </p>
      <div className="divide-y divide-border border-y border-border">
        {tensions.map((t) => (
          <div key={t.key} className="py-6">
            <p className="text-xs font-medium text-muted-foreground">{t.title}</p>
            <p className="mt-1.5 text-base font-medium leading-snug text-foreground">
              {t.sentence}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
              <span>Say: {t.sayLabel}</span>
              <span>Do: {t.doLabel}</span>
            </div>
            {t.matchingResponseIds.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs text-muted-foreground">Inspect matching responses:</span>
                {t.matchingResponseIds.slice(0, 8).map((id, idx) => (
                  <Button
                    key={id}
                    type="button"
                    size="sm"
                    variant="outline"
                    className="squircle h-7 px-2.5 text-xs"
                    onClick={() => onInspectRespondent(id)}
                  >
                    #{idx + 1}
                  </Button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function VoicesView({
  payload,
  onCreateCode,
  onToggleTag,
}: {
  payload: DashboardPayload;
  onCreateCode: (name: string) => Promise<void>;
  onToggleTag: (responseId: string, questionId: string, codeId: string) => Promise<void>;
}) {
  const freeTextQuestions = useMemo(
    () => FORM_1_V1_2.questions.filter((q) => q.type === "free_text"),
    [],
  );
  const [questionFilter, setQuestionFilter] = useState<string>("ALL");
  const [codeFilter, setCodeFilter] = useState<string>("ALL");
  const [newCodeName, setNewCodeName] = useState("");
  const [creatingCode, setCreatingCode] = useState(false);
  const [showTagger, setShowTagger] = useState(false);

  const entries = useMemo(() => {
    const out: Array<{
      responseId: string;
      questionId: string;
      prompt: string;
      text: string;
      submittedAt: string;
    }> = [];
    for (const r of payload.responses) {
      for (const q of freeTextQuestions) {
        if (questionFilter !== "ALL" && q.id !== questionFilter) continue;
        const text = getStringAnswer(r.answers, q.id);
        if (text && text.trim().length > 0) {
          out.push({
            responseId: r.id,
            questionId: q.id,
            prompt: q.prompt,
            text,
            submittedAt: r.submitted_at,
          });
        }
      }
    }
    return out;
  }, [payload.responses, freeTextQuestions, questionFilter]);

  const codeCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const tag of payload.themeTags) {
      map.set(tag.code_id, (map.get(tag.code_id) ?? 0) + 1);
    }
    return map;
  }, [payload.themeTags]);

  const filteredEntries = useMemo(() => {
    if (codeFilter === "ALL") return entries;
    return entries.filter((e) =>
      payload.themeTags.some(
        (t) =>
          t.response_id === e.responseId &&
          t.question_id === e.questionId &&
          t.code_id === codeFilter,
      ),
    );
  }, [entries, codeFilter, payload.themeTags]);

  async function handleCreateCode(e: FormEvent) {
    e.preventDefault();
    if (!newCodeName.trim()) return;
    setCreatingCode(true);
    try {
      await onCreateCode(newCodeName.trim());
      setNewCodeName("");
    } finally {
      setCreatingCode(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 border-b border-border pb-6 md:grid-cols-2">
        <div>
          <p className="text-xs font-medium text-foreground">Shared theme codes</p>
          <form onSubmit={(e) => void handleCreateCode(e)} className="mt-2 flex gap-2">
            <Input
              placeholder="New theme code..."
              value={newCodeName}
              onChange={(e) => setNewCodeName(e.target.value)}
              className="squircle h-9 text-xs"
            />
            <Button
              type="submit"
              size="sm"
              className="squircle h-9 text-xs"
              disabled={creatingCode}
            >
              <Plus className="mr-1 h-3.5 w-3.5" /> Add
            </Button>
          </form>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCodeFilter("ALL")}
              className={`squircle border px-2.5 py-1 text-xs transition-colors ${
                codeFilter === "ALL"
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              All ({entries.length})
            </button>
            {payload.themeCodes.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCodeFilter(codeFilter === c.id ? "ALL" : c.id)}
                className={`squircle border px-2.5 py-1 text-xs transition-colors ${
                  codeFilter === c.id
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border bg-background text-foreground hover:bg-surface"
                }`}
              >
                {c.name} ({codeCounts.get(c.id) ?? 0})
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3">
          <div>
            <label htmlFor="voice-q-filter" className="block text-xs font-medium text-foreground">
              Filter by question
            </label>
            <select
              id="voice-q-filter"
              value={questionFilter}
              onChange={(e) => setQuestionFilter(e.target.value)}
              className="squircle mt-2 h-9 w-full border border-border bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="ALL">All free-text questions</option>
              {freeTextQuestions.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.id}: {q.prompt}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              className="accent-primary"
              checked={showTagger}
              onChange={(e) => setShowTagger(e.target.checked)}
            />
            Show who applied each tag
          </label>
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <p className="py-6 text-sm text-muted-foreground">
          No free-text answers match this filter.
        </p>
      ) : (
        <div className="divide-y divide-border border-b border-border">
          {filteredEntries.map((entry) => {
            const tagsForEntry = payload.themeTags.filter(
              (t) => t.response_id === entry.responseId && t.question_id === entry.questionId,
            );
            return (
              <div key={`${entry.responseId}-${entry.questionId}`} className="py-6 first:pt-0">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    {entry.questionId} · {entry.prompt}
                  </span>
                  <span className="shrink-0">
                    {new Date(entry.submittedAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-foreground">
                  {entry.text}
                </p>

                {payload.themeCodes.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {payload.themeCodes.map((code) => {
                      const tag = tagsForEntry.find((t) => t.code_id === code.id);
                      return (
                        <button
                          key={code.id}
                          type="button"
                          onClick={() =>
                            void onToggleTag(entry.responseId, entry.questionId, code.id)
                          }
                          className={`squircle border px-2.5 py-0.5 text-[11px] transition-colors ${
                            tag
                              ? "border-primary bg-accent text-accent-foreground"
                              : "border-border bg-background text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {code.name}
                          {showTagger && tag ? ` (${tag.applied_by_email.split("@")[0]})` : ""}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function RespondentsView({
  responses,
  selectedId,
  onSelectId,
}: {
  responses: SurveyResponseRecord[];
  selectedId: string | null;
  onSelectId: (id: string) => void;
}) {
  const active = useMemo(
    () => responses.find((r) => r.id === selectedId) ?? responses[0] ?? null,
    [responses, selectedId],
  );

  if (responses.length === 0) {
    return <p className="text-sm text-muted-foreground">No responses recorded yet.</p>;
  }

  return (
    <div className="grid gap-8 md:grid-cols-[220px_1fr]">
      <div className="divide-y divide-border border-y border-border self-start">
        {responses.map((r, idx) => {
          const flags = computeResponseFlags(r);
          const isSelected = active?.id === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectId(r.id)}
              className={`w-full px-3 py-3 text-left text-xs transition-colors ${
                isSelected
                  ? "bg-accent text-accent-foreground"
                  : "bg-background text-foreground hover:bg-surface"
              }`}
            >
              <div className="flex items-center justify-between font-medium">
                <span>Response #{responses.length - idx}</span>
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {r.duration_seconds !== null ? `${Math.round(r.duration_seconds / 60)}m` : "-"}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-muted-foreground">
                {new Date(r.submitted_at).toLocaleString()}
              </div>
              {(flags.isFast || flags.isStraightLine) && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {flags.isFast && (
                    <span className="rounded bg-destructive/15 px-1.5 py-0.5 text-[10px] text-destructive">
                      Fast (&lt;2m)
                    </span>
                  )}
                  {flags.isStraightLine && (
                    <span className="rounded bg-destructive/15 px-1.5 py-0.5 text-[10px] text-destructive">
                      Straight-line Q21
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {active && (
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 text-xs text-muted-foreground">
            <span>Version {active.questionnaire_version}</span>
            <span className="tabular-nums">
              Submitted {new Date(active.submitted_at).toLocaleString()}
              {active.duration_seconds !== null ? ` · ${active.duration_seconds}s` : ""}
            </span>
          </div>

          <div className="divide-y divide-border">
            {FORM_1_V1_2.questions.map((q) => {
              if (q.type === "matrix_5") {
                const matrix = getMatrixAnswer(active.answers, q.id);
                return (
                  <div key={q.id} className="py-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      {q.id}. {q.prompt}
                    </p>
                    <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                      {Q21_ITEMS.map((item) => (
                        <div
                          key={item.id}
                          className="squircle flex items-center justify-between bg-surface px-3 py-2 text-xs"
                        >
                          <span>{item.label}</span>
                          <span className="font-mono font-medium tabular-nums">
                            {matrix[item.id] ?? "-"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              const raw = active.answers[q.id];
              const other = getStringAnswer(active.answers, otherTextKey(q.id));
              const display = Array.isArray(raw)
                ? raw.join(", ")
                : typeof raw === "string"
                  ? raw
                  : null;

              return (
                <div key={q.id} className="py-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    {q.id}. {q.prompt}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                    {display ?? <span className="text-muted-foreground">Not answered</span>}
                  </p>
                  {other && (
                    <p className="mt-1 text-xs text-muted-foreground">Other note: {other}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function StudySettingsView({
  payload,
  onExportCsv,
  onAddRole,
  onRemoveRole,
  onCloseStudy,
  onDeleteAllData,
}: {
  payload: DashboardPayload;
  onExportCsv: () => Promise<void>;
  onAddRole: (email: string, role: "owner" | "researcher") => Promise<void>;
  onRemoveRole: (email: string) => Promise<void>;
  onCloseStudy: () => Promise<void>;
  onDeleteAllData: () => Promise<void>;
}) {
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<"owner" | "researcher">("researcher");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [downloadedBeforeDelete, setDownloadedBeforeDelete] = useState(false);

  if (payload.role !== "owner") {
    return (
      <p className="text-sm text-muted-foreground">
        Study settings are restricted to the study owner.
      </p>
    );
  }

  return (
    <div className="divide-y divide-border border-y border-border">
      {/* Study lifecycle & 36-month deletion */}
      <section className="py-6">
        <h2 className="text-sm font-medium text-foreground">Study lifecycle &amp; retention</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Status: <strong className="font-medium text-foreground">{payload.study.status}</strong> ·
          Active version: {payload.study.active_version}
        </p>

        {payload.study.status === "open" ? (
          <div className="mt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="squircle h-9 text-xs font-medium"
              onClick={() => void onCloseStudy()}
            >
              Close study to new responses
            </Button>
            <p className="mt-2 text-xs text-muted-foreground">
              Closing stops <code className="font-mono">/form/1</code> from accepting new responses
              and sets the 36-month automatic deletion date.
            </p>
          </div>
        ) : (
          <div className="mt-3 space-y-1 text-xs text-muted-foreground">
            <p>
              Closed on:{" "}
              {payload.study.closed_at
                ? new Date(payload.study.closed_at).toLocaleDateString()
                : "-"}
            </p>
            <p>
              Scheduled automatic deletion:{" "}
              <strong className="font-medium text-foreground">
                {payload.study.scheduled_deletion_at
                  ? new Date(payload.study.scheduled_deletion_at).toLocaleDateString()
                  : "-"}
              </strong>
            </p>
          </div>
        )}
      </section>

      {/* Researcher access */}
      <section className="py-6">
        <h2 className="text-sm font-medium text-foreground">Researcher access</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Invite collaborators as researchers or owners.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newEmail.trim()) return;
            await onAddRole(newEmail.trim(), newRole);
            setNewEmail("");
          }}
          className="mt-3 flex flex-wrap gap-2"
        >
          <Input
            type="email"
            placeholder="person@example.com"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="squircle h-9 max-w-xs text-xs"
            required
          />
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as "owner" | "researcher")}
            className="squircle h-9 border border-border bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="researcher">Researcher</option>
            <option value="owner">Owner</option>
          </select>
          <Button type="submit" size="sm" className="squircle h-9 text-xs font-medium">
            Grant access
          </Button>
        </form>

        <div className="mt-4 divide-y divide-border/70">
          {payload.roles.map((r) => (
            <div key={r.email} className="flex items-center justify-between py-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">{r.email}</span>
                <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
                  {r.role}
                </span>
              </div>
              {r.email !== payload.email && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="squircle h-7 px-2 text-destructive"
                  onClick={() => void onRemoveRole(r.email)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Export audit log */}
      <section className="py-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-medium text-foreground">CSV export audit log</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Record of raw response exports for this study.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="squircle h-9 text-xs font-medium"
            onClick={() => void onExportCsv()}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> Export raw CSV
          </Button>
        </div>

        {payload.exportLog.length === 0 ? (
          <p className="mt-3 text-xs text-muted-foreground">No exports recorded yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-border/70 text-xs">
            {payload.exportLog.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between py-2.5">
                <span className="text-foreground">{entry.exported_by_email}</span>
                <span className="tabular-nums text-muted-foreground">
                  {entry.response_count} rows · {new Date(entry.exported_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Delete all data */}
      <section className="py-6">
        <h2 className="text-sm font-medium text-destructive">Delete all study data</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Download a CSV backup first if you need one. Deleting removes all responses, memos, theme
          codes, and export logs permanently and cannot be undone.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="squircle h-9 text-xs font-medium"
            onClick={async () => {
              await onExportCsv();
              setDownloadedBeforeDelete(true);
            }}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> Download CSV first
          </Button>
          {downloadedBeforeDelete && (
            <span className="text-xs text-muted-foreground">CSV downloaded.</span>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Input
            placeholder='Type "DELETE STUDY DATA" to confirm'
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            className="squircle h-9 max-w-xs text-xs"
          />
          <Button
            type="button"
            size="sm"
            variant="destructive"
            className="squircle h-9 text-xs font-medium"
            disabled={deleteConfirm !== "DELETE STUDY DATA"}
            onClick={() => void onDeleteAllData()}
          >
            Delete study data permanently
          </Button>
        </div>
      </section>
    </div>
  );
}
