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

import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Copy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  FORM_1_V1_2,
  NOT_SURE_OPTION,
  Q21_ITEMS,
  getSingleSelectChoices,
  isOtherSelected,
  isQuestionVisible,
  otherTextKey,
  type QuestionDefinition,
  type SurveyAnswers,
} from "@/lib/research/questionnaire";
import { getPublicStudyMetaFn, submitSurveyResponseFn } from "@/lib/research/research.functions";

const DRAFT_STORAGE_KEY = "reeda_research_form_1_v1_2_draft";

interface DraftState {
  started: boolean;
  stepIndex: number;
  q21SubIndex: number;
  startedAtMs: number | null;
  answers: SurveyAnswers;
}

const DEFAULT_DRAFT: DraftState = {
  started: false,
  stepIndex: 0,
  q21SubIndex: 0,
  startedAtMs: null,
  answers: {},
};

export const Route = createFileRoute("/form/1/")({
  head: () => ({
    meta: [{ title: FORM_1_V1_2.title }, { name: "robots", content: "noindex, nofollow" }],
  }),
  loader: async () => {
    return await getPublicStudyMetaFn({ data: { studyId: 1 } });
  },
  component: SurveyFormPage,
});

function useIsMobile(breakpoint = 768): boolean {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [breakpoint]);
  return isMobile;
}

function isQuestionAnswered(q: QuestionDefinition, answers: SurveyAnswers): boolean {
  if (q.optional) return true;
  const val = answers[q.id];
  if (q.type === "single_select" || q.type === "scale_5") {
    return typeof val === "string" && val.length > 0;
  }
  if (q.type === "multi_select") {
    return Array.isArray(val) && val.length > 0;
  }
  if (q.type === "matrix_5") {
    if (!val || typeof val !== "object" || Array.isArray(val)) return false;
    const map = val as Record<string, unknown>;
    return (q.matrixItems ?? []).every((item) => map[item.id] !== undefined && map[item.id] !== "");
  }
  return true;
}

function SurveyFormPage() {
  const study = Route.useLoaderData();
  const isMobile = useIsMobile();

  const [draft, setDraft] = useState<DraftState>(DEFAULT_DRAFT);
  const [hydrated, setHydrated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [withdrawalCode, setWithdrawalCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Hydrate draft from localStorage on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DraftState>;
        setDraft({
          started: Boolean(parsed.started),
          stepIndex: typeof parsed.stepIndex === "number" ? parsed.stepIndex : 0,
          q21SubIndex: typeof parsed.q21SubIndex === "number" ? parsed.q21SubIndex : 0,
          startedAtMs: typeof parsed.startedAtMs === "number" ? parsed.startedAtMs : null,
          answers: parsed.answers && typeof parsed.answers === "object" ? parsed.answers : {},
        });
      }
    } catch {
      // Ignore malformed local draft
    }
    setHydrated(true);
  }, []);

  // Persist draft locally whenever it changes
  useEffect(() => {
    if (!hydrated || withdrawalCode) return;
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota errors
    }
  }, [draft, hydrated, withdrawalCode]);

  const visibleQuestions = useMemo(
    () => FORM_1_V1_2.questions.filter((q) => isQuestionVisible(q, draft.answers)),
    [draft.answers],
  );

  const safeStepIndex = Math.min(draft.stepIndex, Math.max(0, visibleQuestions.length - 1));
  const currentQuestion = visibleQuestions[safeStepIndex];

  const updateAnswer = useCallback((question: QuestionDefinition, value: SurveyAnswers[string]) => {
    setSubmitError(null);
    setDraft((prev) => {
      const nextAnswers: SurveyAnswers = { ...prev.answers, [question.id]: value };

      // Clear conditional answers when trigger changes away from condition
      for (const q of FORM_1_V1_2.questions) {
        if (q.condition && q.condition.questionId === question.id) {
          if (!isQuestionVisible(q, nextAnswers)) {
            delete nextAnswers[q.id];
            delete nextAnswers[otherTextKey(q.id)];
          }
        }
      }

      // Clear _other text if Other is deselected
      if (question.otherOption) {
        const otherSelected =
          typeof value === "string"
            ? value === question.otherOption
            : Array.isArray(value)
              ? value.includes(question.otherOption)
              : false;
        if (!otherSelected) {
          delete nextAnswers[otherTextKey(question.id)];
        }
      }

      return { ...prev, answers: nextAnswers };
    });
  }, []);

  const updateOtherText = useCallback((questionId: string, text: string) => {
    setDraft((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [otherTextKey(questionId)]: text,
      },
    }));
  }, []);

  const updateMatrixItem = useCallback((itemId: string, value: number | "Not sure") => {
    setSubmitError(null);
    setDraft((prev) => {
      const existing =
        prev.answers["Q21"] &&
        typeof prev.answers["Q21"] === "object" &&
        !Array.isArray(prev.answers["Q21"])
          ? (prev.answers["Q21"] as Record<string, number | "Not sure">)
          : {};
      return {
        ...prev,
        answers: {
          ...prev.answers,
          Q21: { ...existing, [itemId]: value },
        },
      };
    });
  }, []);

  const canGoNext = useMemo(() => {
    if (!currentQuestion) return false;
    if (currentQuestion.id === "Q21" && isMobile) {
      const item = Q21_ITEMS[draft.q21SubIndex];
      const matrix = (draft.answers["Q21"] ?? {}) as Record<string, unknown>;
      return Boolean(item && matrix[item.id] !== undefined && matrix[item.id] !== "");
    }
    return isQuestionAnswered(currentQuestion, draft.answers);
  }, [currentQuestion, draft.answers, draft.q21SubIndex, isMobile]);

  const isLastStep = useMemo(() => {
    if (!currentQuestion) return false;
    const atLastQuestion = safeStepIndex === visibleQuestions.length - 1;
    if (currentQuestion.id === "Q21" && isMobile) {
      return atLastQuestion && draft.q21SubIndex === Q21_ITEMS.length - 1;
    }
    return atLastQuestion;
  }, [currentQuestion, safeStepIndex, visibleQuestions.length, isMobile, draft.q21SubIndex]);

  const handleSubmit = useCallback(async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const elapsedSeconds =
        draft.startedAtMs !== null
          ? Math.max(0, Math.round((Date.now() - draft.startedAtMs) / 1000))
          : null;

      const res = await submitSurveyResponseFn({
        data: {
          studyId: 1,
          version: FORM_1_V1_2.version,
          answers: draft.answers,
          durationSeconds: elapsedSeconds,
        },
      });
      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore
      }
      setWithdrawalCode(res.withdrawalCode);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not submit your response.");
    } finally {
      setSubmitting(false);
    }
  }, [draft.answers, draft.startedAtMs]);

  const goNext = useCallback(() => {
    if (!currentQuestion || !canGoNext) return;
    if (currentQuestion.id === "Q21" && isMobile && draft.q21SubIndex < Q21_ITEMS.length - 1) {
      setDraft((prev) => ({ ...prev, q21SubIndex: prev.q21SubIndex + 1 }));
      return;
    }
    if (safeStepIndex < visibleQuestions.length - 1) {
      setDraft((prev) => ({
        ...prev,
        stepIndex: safeStepIndex + 1,
        q21SubIndex: 0,
      }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      void handleSubmit();
    }
  }, [
    currentQuestion,
    canGoNext,
    isMobile,
    draft.q21SubIndex,
    safeStepIndex,
    visibleQuestions.length,
    handleSubmit,
  ]);

  const goBack = useCallback(() => {
    setSubmitError(null);
    if (currentQuestion?.id === "Q21" && isMobile && draft.q21SubIndex > 0) {
      setDraft((prev) => ({ ...prev, q21SubIndex: prev.q21SubIndex - 1 }));
      return;
    }
    if (safeStepIndex > 0) {
      const prevQ = visibleQuestions[safeStepIndex - 1];
      setDraft((prev) => ({
        ...prev,
        stepIndex: safeStepIndex - 1,
        q21SubIndex: prevQ?.id === "Q21" && isMobile ? Q21_ITEMS.length - 1 : 0,
      }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setDraft((prev) => ({ ...prev, started: false }));
    }
  }, [currentQuestion?.id, isMobile, draft.q21SubIndex, safeStepIndex, visibleQuestions]);

  // Desktop keyboard shortcuts: 1-5 for scales, Enter to continue
  useEffect(() => {
    if (!draft.started || withdrawalCode || !currentQuestion) return;
    const activeQuestion = currentQuestion;
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      const inTextInput = tag === "input" || tag === "textarea";

      if (!inTextInput && activeQuestion.type === "scale_5" && /^[1-5]$/.test(e.key)) {
        e.preventDefault();
        updateAnswer(activeQuestion, e.key);
        return;
      }

      if (e.key === "Enter" && tag !== "textarea" && canGoNext && !submitting) {
        e.preventDefault();
        goNext();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [draft.started, withdrawalCode, currentQuestion, updateAnswer, canGoNext, submitting, goNext]);

  // Progress calculation
  const progressPercent = useMemo(() => {
    if (!draft.started || visibleQuestions.length === 0) return 0;
    const base = safeStepIndex / visibleQuestions.length;
    const sub =
      currentQuestion?.id === "Q21" && isMobile
        ? (draft.q21SubIndex / Q21_ITEMS.length) * (1 / visibleQuestions.length)
        : 0;
    return Math.min(100, Math.round((base + sub) * 100));
  }, [
    draft.started,
    visibleQuestions.length,
    safeStepIndex,
    currentQuestion?.id,
    isMobile,
    draft.q21SubIndex,
  ]);

  if (!hydrated) return null;

  // Closed study screen
  if (study.status === "closed" && !withdrawalCode) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-16">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{study.title}</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          This survey is now closed and is no longer accepting new responses.
        </p>
        <div className="mt-8">
          <Link
            to="/form/1/withdraw"
            className="text-sm text-primary underline underline-offset-4 hover:opacity-80"
          >
            Withdraw a previously submitted response
          </Link>
        </div>
      </main>
    );
  }

  // Thank-you screen (Reeda appears only here, after answers are submitted)
  if (withdrawalCode) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-16">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Response recorded
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
          Thank you for taking part
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Your answers have been saved anonymously. Save the withdrawal code below if you ever want
          to remove your response. If you lose this code, withdrawal is not possible.
        </p>

        <div className="mt-6 flex items-center justify-between gap-3 rounded-lg border border-border bg-surface p-4">
          <code className="font-mono text-sm font-medium tracking-wide text-foreground">
            {withdrawalCode}
          </code>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="squircle shrink-0"
            onClick={() => {
              void navigator.clipboard?.writeText(withdrawalCode);
              setCopiedCode(true);
              setTimeout(() => setCopiedCode(false), 2000);
            }}
          >
            {copiedCode ? (
              <>
                <Check className="mr-1.5 h-3.5 w-3.5" /> Copied
              </>
            ) : (
              <>
                <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy
              </>
            )}
          </Button>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <Link
            to="/form/1/withdraw"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Withdraw a response
          </Link>
        </div>

        <div className="mt-12 border-t border-border pt-6">
          <p className="text-xs text-muted-foreground">
            This study was run by{" "}
            <Link
              to="/welcome"
              className="font-medium text-foreground underline underline-offset-4"
            >
              Reeda
            </Link>
            , a quiet reading workspace for PDFs and notes.
          </p>
        </div>
      </main>
    );
  }

  // Consent & introduction screen
  if (!draft.started) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-14">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Exploratory study · {FORM_1_V1_2.estimatedMinutes}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {study.title}
        </h1>

        <div className="mt-6 space-y-4 text-sm leading-relaxed text-foreground/90">
          <p>
            I&apos;m conducting a small exploratory study into how people read and learn from
            written material, whether studying or working.
          </p>
          <p>
            I&apos;m interested in understanding people&apos;s actual reading habits, the tools they
            use, the difficulties they encounter, and how they approach learning from written
            materials. There are no right or wrong answers. I&apos;m interested in your honest
            experiences, not what you think you should be doing.
          </p>
        </div>

        <div className="mt-6 space-y-2.5 rounded-lg border border-border bg-surface p-4 text-xs leading-relaxed text-muted-foreground">
          <p className="font-medium text-foreground">Before you start</p>
          <p>This survey is for people aged 18 and over. Participation is voluntary.</p>
          <p>
            Your responses are anonymous and are not connected to any user account. You do not need
            to provide your name, email address, or student ID.
          </p>
          <p>
            Responses are shared only with a small research team and kept for 36 months from the day
            the study closes, after which they are deleted, including any copies the team has
            downloaded.
          </p>
          <p>
            At the end, you will receive a code you can use to withdraw your response. If you lose
            that code, withdrawal is not possible.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <Button
            type="button"
            size="lg"
            className="squircle"
            onClick={() =>
              setDraft((prev) => ({
                ...prev,
                started: true,
                startedAtMs: prev.startedAtMs ?? Date.now(),
              }))
            }
          >
            Start survey
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Link
            to="/form/1/withdraw"
            className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Withdraw a previous response
          </Link>
        </div>
      </main>
    );
  }

  if (!currentQuestion) return null;

  const currentMatrixItem =
    currentQuestion.id === "Q21" && isMobile ? Q21_ITEMS[draft.q21SubIndex] : null;
  const q21Values = (draft.answers["Q21"] ?? {}) as Record<string, number | "Not sure">;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top progress bar */}
      <div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="h-1 w-full bg-muted">
          <div
            className="h-full bg-primary transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-3 text-xs text-muted-foreground">
          <span>{currentQuestion.part}</span>
          <span>
            {safeStepIndex + 1} of {visibleQuestions.length}
            {currentQuestion.id === "Q21" && isMobile
              ? ` · ${draft.q21SubIndex + 1} of ${Q21_ITEMS.length}`
              : ""}
          </span>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-10">
        {currentQuestion.partIntro && (
          <p className="mb-6 rounded-lg border border-border bg-surface px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            {currentQuestion.partIntro}
          </p>
        )}

        <h1 className="text-xl font-semibold leading-snug tracking-tight text-foreground sm:text-2xl">
          {currentQuestion.prompt}
        </h1>

        {currentQuestion.helperText && (
          <p className="mt-2 text-xs text-muted-foreground">{currentQuestion.helperText}</p>
        )}

        {/* Single-select */}
        {currentQuestion.type === "single_select" && (
          <div className="mt-6 space-y-2.5" role="radiogroup" aria-label={currentQuestion.prompt}>
            {getSingleSelectChoices(currentQuestion).map((option) => {
              const selected = draft.answers[currentQuestion.id] === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => updateAnswer(currentQuestion, option)}
                  className={`squircle flex w-full items-center justify-between border px-4 py-3.5 text-left text-sm transition-colors ${
                    selected
                      ? "border-primary bg-accent text-accent-foreground"
                      : "border-border bg-background text-foreground hover:bg-surface"
                  }`}
                >
                  <span>{option}</span>
                  {selected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                </button>
              );
            })}
          </div>
        )}

        {/* Multi-select */}
        {currentQuestion.type === "multi_select" && (
          <div className="mt-6 space-y-2.5">
            {currentQuestion.maxSelections && (
              <p className="text-xs font-medium text-muted-foreground">
                {(() => {
                  const picked = Array.isArray(draft.answers[currentQuestion.id])
                    ? (draft.answers[currentQuestion.id] as string[])
                    : [];
                  if (
                    currentQuestion.exclusiveOption &&
                    picked.includes(currentQuestion.exclusiveOption)
                  ) {
                    return `${currentQuestion.exclusiveOption} selected`;
                  }
                  const left = Math.max(0, currentQuestion.maxSelections - picked.length);
                  return `${picked.length} of ${currentQuestion.maxSelections} selected (${left} left)`;
                })()}
              </p>
            )}

            {(currentQuestion.options ?? []).map((option) => {
              const currentArr = Array.isArray(draft.answers[currentQuestion.id])
                ? (draft.answers[currentQuestion.id] as string[])
                : [];
              const selected = currentArr.includes(option);
              const isExclusive = currentQuestion.exclusiveOption === option;
              const atCap =
                Boolean(currentQuestion.maxSelections) &&
                !selected &&
                !isExclusive &&
                !(
                  currentQuestion.exclusiveOption &&
                  currentArr.includes(currentQuestion.exclusiveOption)
                ) &&
                currentArr.length >= (currentQuestion.maxSelections ?? 99);

              return (
                <button
                  key={option}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  disabled={atCap}
                  onClick={() => {
                    if (selected) {
                      updateAnswer(
                        currentQuestion,
                        currentArr.filter((x) => x !== option),
                      );
                      return;
                    }
                    if (isExclusive) {
                      updateAnswer(currentQuestion, [option]);
                      return;
                    }
                    const withoutExclusive = currentQuestion.exclusiveOption
                      ? currentArr.filter((x) => x !== currentQuestion.exclusiveOption)
                      : currentArr;
                    if (
                      currentQuestion.maxSelections &&
                      withoutExclusive.length >= currentQuestion.maxSelections
                    ) {
                      return;
                    }
                    updateAnswer(currentQuestion, [...withoutExclusive, option]);
                  }}
                  className={`squircle flex w-full items-center justify-between border px-4 py-3.5 text-left text-sm transition-colors ${
                    selected
                      ? "border-primary bg-accent text-accent-foreground"
                      : atCap
                        ? "cursor-not-allowed border-border/50 bg-muted/40 text-muted-foreground opacity-60"
                        : "border-border bg-background text-foreground hover:bg-surface"
                  }`}
                >
                  <span>{option}</span>
                  {selected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                </button>
              );
            })}
          </div>
        )}

        {/* Revealed Other / Something else input */}
        {isOtherSelected(currentQuestion, draft.answers) && (
          <div className="mt-4">
            <label
              htmlFor={`${currentQuestion.id}-other`}
              className="block text-xs font-medium text-muted-foreground"
            >
              Please specify (optional)
            </label>
            <Input
              id={`${currentQuestion.id}-other`}
              className="mt-1.5"
              placeholder="Write a brief note..."
              value={String(draft.answers[otherTextKey(currentQuestion.id)] ?? "")}
              onChange={(e) => updateOtherText(currentQuestion.id, e.target.value)}
            />
          </div>
        )}

        {/* Five-point scale */}
        {currentQuestion.type === "scale_5" && (
          <div className="mt-6 space-y-2.5" role="radiogroup" aria-label={currentQuestion.prompt}>
            {(currentQuestion.scalePoints ?? []).map((pt) => {
              const selected = draft.answers[currentQuestion.id] === String(pt.value);
              return (
                <button
                  key={pt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => updateAnswer(currentQuestion, String(pt.value))}
                  className={`squircle flex w-full items-center justify-between border px-4 py-3.5 text-left text-sm transition-colors ${
                    selected
                      ? "border-primary bg-accent text-accent-foreground"
                      : "border-border bg-background text-foreground hover:bg-surface"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-border text-xs font-medium">
                      {pt.value}
                    </span>
                    <span>{pt.label}</span>
                  </span>
                  {selected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                </button>
              );
            })}

            {(currentQuestion.extraSingleOptions ?? []).map((extra) => {
              const selected = draft.answers[currentQuestion.id] === extra;
              return (
                <button
                  key={extra}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => updateAnswer(currentQuestion, extra)}
                  className={`squircle flex w-full items-center justify-between border px-4 py-3.5 text-left text-sm transition-colors ${
                    selected
                      ? "border-primary bg-accent text-accent-foreground"
                      : "border-border bg-background text-foreground hover:bg-surface"
                  }`}
                >
                  <span>{extra}</span>
                  {selected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                </button>
              );
            })}

            {currentQuestion.includeNotSure && (
              <button
                type="button"
                role="radio"
                aria-checked={draft.answers[currentQuestion.id] === NOT_SURE_OPTION}
                onClick={() => updateAnswer(currentQuestion, NOT_SURE_OPTION)}
                className={`squircle flex w-full items-center justify-between border px-4 py-3.5 text-left text-sm transition-colors ${
                  draft.answers[currentQuestion.id] === NOT_SURE_OPTION
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border bg-background text-foreground hover:bg-surface"
                }`}
              >
                <span>{NOT_SURE_OPTION}</span>
                {draft.answers[currentQuestion.id] === NOT_SURE_OPTION && (
                  <Check className="h-4 w-4 shrink-0 text-primary" />
                )}
              </button>
            )}

            <p className="hidden pt-1 text-xs text-muted-foreground sm:block">
              Tip: press keys 1 to 5 on your keyboard.
            </p>
          </div>
        )}

        {/* Q21 Matrix: stepped on phone, grid on desktop */}
        {currentQuestion.type === "matrix_5" && isMobile && currentMatrixItem && (
          <div className="mt-6">
            <div className="rounded-lg border border-border bg-surface p-4">
              <p className="text-xs font-medium text-muted-foreground">
                Item {draft.q21SubIndex + 1} of {Q21_ITEMS.length}
              </p>
              <p className="mt-1 text-base font-medium text-foreground">
                {currentMatrixItem.label}
              </p>
            </div>
            <div className="mt-4 space-y-2">
              {[
                { value: 1, label: "1 · Not important" },
                { value: 2, label: "2" },
                { value: 3, label: "3 · Moderately important" },
                { value: 4, label: "4" },
                { value: 5, label: "5 · Very important" },
              ].map((pt) => {
                const selected = q21Values[currentMatrixItem.id] === pt.value;
                return (
                  <button
                    key={pt.value}
                    type="button"
                    onClick={() => updateMatrixItem(currentMatrixItem.id, pt.value)}
                    className={`squircle flex w-full items-center justify-between border px-4 py-3 text-left text-sm ${
                      selected
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border bg-background hover:bg-surface"
                    }`}
                  >
                    <span>{pt.label}</span>
                    {selected && <Check className="h-4 w-4 text-primary" />}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => updateMatrixItem(currentMatrixItem.id, NOT_SURE_OPTION)}
                className={`squircle flex w-full items-center justify-between border px-4 py-3 text-left text-sm ${
                  q21Values[currentMatrixItem.id] === NOT_SURE_OPTION
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border bg-background hover:bg-surface"
                }`}
              >
                <span>{NOT_SURE_OPTION}</span>
                {q21Values[currentMatrixItem.id] === NOT_SURE_OPTION && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </button>
            </div>
          </div>
        )}

        {currentQuestion.type === "matrix_5" && !isMobile && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-2 pr-4 text-left font-medium">Feature</th>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <th key={n} className="px-2 py-2 text-center font-medium">
                      {n}
                    </th>
                  ))}
                  <th className="pl-2 py-2 text-center font-medium">Not sure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {Q21_ITEMS.map((item) => {
                  const val = q21Values[item.id];
                  return (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 text-foreground">{item.label}</td>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <td key={n} className="px-1.5 py-2 text-center">
                          <button
                            type="button"
                            aria-label={`${item.label} rating ${n}`}
                            aria-pressed={val === n}
                            onClick={() => updateMatrixItem(item.id, n)}
                            className={`h-8 w-8 rounded-md border text-xs font-medium transition-colors ${
                              val === n
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background text-foreground hover:bg-surface"
                            }`}
                          >
                            {n}
                          </button>
                        </td>
                      ))}
                      <td className="pl-2 py-2 text-center">
                        <button
                          type="button"
                          aria-label={`${item.label} Not sure`}
                          aria-pressed={val === NOT_SURE_OPTION}
                          onClick={() => updateMatrixItem(item.id, NOT_SURE_OPTION)}
                          className={`rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
                            val === NOT_SURE_OPTION
                              ? "border-primary bg-accent text-accent-foreground"
                              : "border-border bg-background text-muted-foreground hover:bg-surface"
                          }`}
                        >
                          Not sure
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Free text */}
        {currentQuestion.type === "free_text" && (
          <div className="mt-6">
            <Textarea
              rows={5}
              placeholder="Write your thoughts here (optional)..."
              value={String(draft.answers[currentQuestion.id] ?? "")}
              onChange={(e) => updateAnswer(currentQuestion, e.target.value)}
            />
          </div>
        )}

        {submitError && (
          <p className="mt-4 text-sm text-destructive" role="alert">
            {submitError}
          </p>
        )}

        {/* Navigation footer */}
        <div className="mt-8 flex items-center justify-between gap-4 border-t border-border pt-6">
          <Button type="button" variant="ghost" onClick={goBack} disabled={submitting}>
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back
          </Button>

          <Button
            type="button"
            className="squircle"
            disabled={!canGoNext || submitting}
            onClick={goNext}
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : isLastStep ? (
              "Submit response"
            ) : (
              <>
                Next
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </main>
    </div>
  );
}
