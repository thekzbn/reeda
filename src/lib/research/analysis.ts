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

import {
  FORM_1_V1_2,
  NOT_SURE_OPTION,
  Q21_ITEMS,
  type QuestionDefinition,
  type SurveyAnswers,
} from "./questionnaire";

export interface SurveyResponseRecord {
  id: string;
  study_id: number;
  questionnaire_version: string;
  answers: SurveyAnswers;
  duration_seconds: number | null;
  submitted_at: string;
}

export interface ChartBarDatum {
  label: string;
  count: number;
  total: number;
  secondaryCount?: number;
}

export interface FindingResult {
  key: string;
  group: "central" | "supporting";
  title: string;
  sentence: string;
  note?: string | undefined;
  chartTitle: string;
  chartData: ChartBarDatum[];
  primaryLabel?: string | undefined;
  secondaryLabel?: string | undefined;
  compareSegmentId?: SegmentId | undefined;
  changedSinceLastVisit: boolean;
}

export interface TensionResult {
  key: string;
  title: string;
  sentence: string;
  sayLabel: string;
  doLabel: string;
  bothCount: number;
  sayCount: number;
  total: number;
  matchingResponseIds: string[];
}

export interface Q21SummaryRow {
  id: string;
  label: string;
  meanRating: number | null;
  meanRank: number | null;
  ratedCount: number;
  notSureCount: number;
}

export type SegmentId =
  | "frequent_readers"
  | "annotators"
  | "print_preferring"
  | "notes_alongside"
  | "confident_retainers"
  | "dissatisfied_abandoners"
  | "students_vs_working";

export interface SegmentDefinition {
  id: SegmentId;
  label: string;
  groupALabel: string;
  groupBLabel: string;
  predicate: (answers: SurveyAnswers) => "A" | "B" | null;
}

export const SMALL_GROUP_THRESHOLD = 5;

export function getStringAnswer(answers: SurveyAnswers, questionId: string): string | null {
  const v = answers[questionId];
  return typeof v === "string" ? v : null;
}

export function getArrayAnswer(answers: SurveyAnswers, questionId: string): string[] {
  const v = answers[questionId];
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}

export function getScaleNumber(answers: SurveyAnswers, questionId: string): number | null {
  const v = answers[questionId];
  if (typeof v === "number" && Number.isInteger(v)) return v;
  if (typeof v === "string" && /^[1-5]$/.test(v)) return Number(v);
  return null;
}

export function getMatrixAnswer(
  answers: SurveyAnswers,
  questionId: string,
): Record<string, number | "Not sure"> {
  const v = answers[questionId];
  if (v && typeof v === "object" && !Array.isArray(v)) {
    return v as Record<string, number | "Not sure">;
  }
  return {};
}

export function formatCount(part: number, total: number): string {
  return `${part} of ${total}`;
}

export const COMPARISON_SEGMENTS: SegmentDefinition[] = [
  {
    id: "frequent_readers",
    label: "Frequent readers vs less frequent",
    groupALabel: "Frequent readers (daily / several times a week)",
    groupBLabel: "Less frequent readers",
    predicate: (a) => {
      const q1 = getStringAnswer(a, "Q1");
      if (!q1 || q1 === NOT_SURE_OPTION) return null;
      return q1 === "Every day" || q1 === "Several times a week" ? "A" : "B";
    },
  },
  {
    id: "annotators",
    label: "Regular annotators vs occasional/rare",
    groupALabel: "Often or almost always annotate",
    groupBLabel: "Never, rarely, or sometimes annotate",
    predicate: (a) => {
      const q5 = getScaleNumber(a, "Q5");
      if (q5 === null) return null;
      return q5 >= 4 ? "A" : "B";
    },
  },
  {
    id: "print_preferring",
    label: "Print-preferring vs digital-only",
    groupALabel: "Includes printed materials in Q15",
    groupBLabel: "Digital-only preferences",
    predicate: (a) => {
      const q15 = getArrayAnswer(a, "Q15");
      if (q15.length === 0) return null;
      return q15.includes("Printed materials") ? "A" : "B";
    },
  },
  {
    id: "notes_alongside",
    label: "Notes on document vs separate tools",
    groupALabel: "Takes notes directly on the document",
    groupBLabel: "Uses separate notes app, notebook, editor, or mix",
    predicate: (a) => {
      const q8 = getStringAnswer(a, "Q8");
      if (!q8 || q8 === NOT_SURE_OPTION || q8 === "I don't usually take notes.") return null;
      return q8 === "Directly on the document." ? "A" : "B";
    },
  },
  {
    id: "confident_retainers",
    label: "Confident retainers vs less confident",
    groupALabel: "Very or extremely confident (self-reported)",
    groupBLabel: "Not, slightly, or moderately confident",
    predicate: (a) => {
      const q14 = getScaleNumber(a, "Q14");
      if (q14 === null) return null;
      return q14 >= 4 ? "A" : "B";
    },
  },
  {
    id: "dissatisfied_abandoners",
    label: "Dissatisfied or abandoned tools vs satisfied",
    groupALabel: "Dissatisfied (Q22b 1-2) or abandoned a tool (Q23 Yes)",
    groupBLabel: "Satisfied / neutral and never abandoned",
    predicate: (a) => {
      const q22b = getScaleNumber(a, "Q22b");
      const q23 = getStringAnswer(a, "Q23");
      if (q22b === null && !q23) return null;
      const dissatisfied = q22b !== null && q22b <= 2;
      const abandoned = q23 === "Yes, several times." || q23 === "Yes, once.";
      return dissatisfied || abandoned ? "A" : "B";
    },
  },
  {
    id: "students_vs_working",
    label: "Students vs working readers",
    groupALabel: "Students (Secondary, Undergraduate, Postgraduate)",
    groupBLabel: "Working readers",
    predicate: (a) => {
      const q27 = getStringAnswer(a, "Q27");
      if (!q27 || q27 === "Prefer not to say" || q27 === "Other") return null;
      if (q27 === "Working") return "B";
      if (q27 === "Secondary school" || q27 === "Undergraduate" || q27 === "Postgraduate") {
        return "A";
      }
      return null;
    },
  },
];

export function computeResponseFlags(r: SurveyResponseRecord): {
  isFast: boolean;
  isStraightLine: boolean;
} {
  const isFast = r.duration_seconds !== null && r.duration_seconds < 120;
  const q21 = getMatrixAnswer(r.answers, "Q21");
  const numericRatings = Q21_ITEMS.map((item) => q21[item.id]).filter(
    (v): v is number => typeof v === "number",
  );
  const isStraightLine =
    numericRatings.length >= 8 && numericRatings.every((v) => v === numericRatings[0]);
  return { isFast, isStraightLine };
}

function buildCoreFindings(
  responses: SurveyResponseRecord[],
): Omit<FindingResult, "changedSinceLastVisit">[] {
  const total = responses.length;
  if (total === 0) return [];

  const findings: Omit<FindingResult, "changedSinceLastVisit">[] = [];

  // 1. Reading frequency and reading approach: Q1 x Q4
  const frequent = responses.filter((r) => {
    const q1 = getStringAnswer(r.answers, "Q1");
    return q1 === "Every day" || q1 === "Several times a week";
  });
  const freqTargeted = frequent.filter((r) => {
    const q4 = getStringAnswer(r.answers, "Q4");
    return (
      q4 === "Read only the sections relevant to what I'm studying." ||
      q4 === "Skim through it and return to important sections." ||
      q4 === "Search for specific keywords or topics."
    );
  });
  const q4Options = FORM_1_V1_2.questions.find((q) => q.id === "Q4")?.options ?? [];
  findings.push({
    key: "central:q1_q4",
    group: "central",
    title: "Reading frequency and reading approach (Q1 x Q4)",
    sentence:
      frequent.length > 0
        ? `${formatCount(freqTargeted.length, frequent.length)} frequent readers use selective or skimming strategies on lengthy documents rather than reading end to end.`
        : `No frequent readers recorded yet among ${total} responses.`,
    note:
      frequent.length > 0 && frequent.length < SMALL_GROUP_THRESHOLD
        ? `Small group (${frequent.length} respondents).`
        : undefined,
    chartTitle: "How respondents approach lengthy documents (Q4)",
    primaryLabel: "Frequent readers",
    secondaryLabel: "Other readers",
    compareSegmentId: "frequent_readers",
    chartData: q4Options.map((opt) => ({
      label: opt.replace(/\.$/, ""),
      count: frequent.filter((r) => getStringAnswer(r.answers, "Q4") === opt).length,
      total: frequent.length,
      secondaryCount: responses.filter(
        (r) => !frequent.includes(r) && getStringAnswer(r.answers, "Q4") === opt,
      ).length,
    })),
  });

  // 2. Annotation habits and self-reported retention: Q5, Q6 against Q14 and Q11
  const annotators = responses.filter((r) => {
    const q5 = getScaleNumber(r.answers, "Q5");
    return q5 !== null && q5 >= 4;
  });
  const nonAnnotators = responses.filter((r) => {
    const q5 = getScaleNumber(r.answers, "Q5");
    return q5 !== null && q5 <= 3;
  });
  const annotatorsConfident = annotators.filter(
    (r) => (getScaleNumber(r.answers, "Q14") ?? 0) >= 4,
  );
  const nonAnnotatorsConfident = nonAnnotators.filter(
    (r) => (getScaleNumber(r.answers, "Q14") ?? 0) >= 4,
  );
  const lostTrackAll = responses.filter((r) => {
    const q11 = getStringAnswer(r.answers, "Q11");
    return q11 === "Frequently" || q11 === "Sometimes";
  });

  findings.push({
    key: "central:q5_q14_q11",
    group: "central",
    title: "Annotation habits and self-reported retention (Q5, Q6 vs Q14, Q11)",
    sentence: `${formatCount(annotatorsConfident.length, annotators.length)} regular annotators report being very or extremely confident in retention, compared with ${formatCount(nonAnnotatorsConfident.length, nonAnnotators.length)} less frequent annotators; ${formatCount(lostTrackAll.length, total)} respondents overall still lose track of important details.`,
    note: "Q14 measures self-reported confidence, not tested comprehension or recall.",
    chartTitle: "Self-reported retention confidence (Q14)",
    primaryLabel: "Regular annotators (Q5 4-5)",
    secondaryLabel: "Never / rarely / sometimes (Q5 1-3)",
    compareSegmentId: "annotators",
    chartData: [1, 2, 3, 4, 5].map((score) => ({
      label: `${score}`,
      count: annotators.filter((r) => getScaleNumber(r.answers, "Q14") === score).length,
      total: annotators.length,
      secondaryCount: nonAnnotators.filter((r) => getScaleNumber(r.answers, "Q14") === score)
        .length,
    })),
  });

  // 3. Note-taking method and switching disruption: Q8 x Q9 / Q9a
  const switchers = responses.filter((r) => {
    const q9 = getStringAnswer(r.answers, "Q9");
    return q9 === "Frequently" || q9 === "Sometimes";
  });
  const switchersSeparate = switchers.filter((r) => {
    const q8 = getStringAnswer(r.answers, "Q8");
    return (
      q8 !== null && q8 !== "Directly on the document." && q8 !== "I don't usually take notes."
    );
  });
  const disruptiveSwitchers = switchers.filter((r) => (getScaleNumber(r.answers, "Q9a") ?? 0) >= 4);
  const q8Options = FORM_1_V1_2.questions.find((q) => q.id === "Q8")?.options ?? [];

  findings.push({
    key: "central:q8_q9",
    group: "central",
    title: "Note-taking method and switching disruption (Q8 x Q9 / Q9a)",
    sentence: `${formatCount(switchersSeparate.length, switchers.length)} respondents who switch windows frequently or sometimes take notes outside the document; ${formatCount(disruptiveSwitchers.length, switchers.length)} of those switchers rate the interruption 4 or 5 out of 5.`,
    chartTitle: "Where notes are taken (Q8) vs window switching (Q9)",
    primaryLabel: "Switches frequently / sometimes",
    secondaryLabel: "Switches rarely / never",
    compareSegmentId: "notes_alongside",
    chartData: q8Options.map((opt) => ({
      label: opt.replace(/\.$/, ""),
      count: switchers.filter((r) => getStringAnswer(r.answers, "Q8") === opt).length,
      total: switchers.length,
      secondaryCount: responses.filter(
        (r) => !switchers.includes(r) && getStringAnswer(r.answers, "Q8") === opt,
      ).length,
    })),
  });

  // 4. Satisfaction and desired improvements: Q22b and Q23 against Q16, Q24
  const abandoners = responses.filter((r) => {
    const q23 = getStringAnswer(r.answers, "Q23");
    return q23 === "Yes, several times." || q23 === "Yes, once.";
  });
  const dissatisfied = responses.filter((r) => {
    const q22b = getScaleNumber(r.answers, "Q22b");
    return q22b !== null && q22b <= 2;
  });
  const q16Options = (FORM_1_V1_2.questions.find((q) => q.id === "Q16")?.options ?? []).filter(
    (o) => o !== "Nothing in particular." && o !== "Other.",
  );

  findings.push({
    key: "central:q22b_q23_q16",
    group: "central",
    title: "Satisfaction, tool abandonment, and in-document needs (Q22b, Q23, Q16)",
    sentence: `${formatCount(abandoners.length, total)} respondents have abandoned a reading or note-taking app, and ${formatCount(dissatisfied.length, total)} are dissatisfied with their current tools.`,
    chartTitle: "What respondents want without leaving the document (Q16)",
    primaryLabel: "Abandoned a tool",
    secondaryLabel: "Did not abandon",
    compareSegmentId: "dissatisfied_abandoners",
    chartData: q16Options.map((opt) => ({
      label: opt.replace(/\.$/, ""),
      count: abandoners.filter((r) => getArrayAnswer(r.answers, "Q16").includes(opt)).length,
      total: abandoners.length,
      secondaryCount: responses.filter(
        (r) => !abandoners.includes(r) && getArrayAnswer(r.answers, "Q16").includes(opt),
      ).length,
    })),
  });

  // Supporting: Devices current vs preferred (Q3 vs Q15)
  const devices = ["Smartphone", "Laptop", "Desktop computer", "Tablet", "Printed materials"];
  const smallScreenFrustrated = responses.filter((r) =>
    getArrayAnswer(r.answers, "Q10").includes("Reading on a small screen."),
  );
  const phoneReaders = responses.filter((r) =>
    getArrayAnswer(r.answers, "Q3").includes("Smartphone"),
  );
  const phonePreferred = responses.filter((r) =>
    getArrayAnswer(r.answers, "Q15").includes("Smartphone"),
  );
  findings.push({
    key: "supporting:devices",
    group: "supporting",
    title: "Current devices vs preferred devices (Q3 vs Q15)",
    sentence: `${formatCount(phoneReaders.length, total)} currently read on a smartphone, while ${formatCount(phonePreferred.length, total)} prefer it for lengthy documents; ${formatCount(smallScreenFrustrated.length, total)} list small screens as a top frustration.`,
    chartTitle: "Current (Q3) vs preferred (Q15) reading devices",
    primaryLabel: "Current (Q3)",
    secondaryLabel: "Preferred (Q15)",
    compareSegmentId: "print_preferring",
    chartData: devices.map((dev) => {
      const q3Key = dev === "Printed materials" ? "Printed books or papers" : dev;
      return {
        label: dev,
        count: responses.filter((r) => getArrayAnswer(r.answers, "Q3").includes(q3Key)).length,
        total,
        secondaryCount: responses.filter((r) => getArrayAnswer(r.answers, "Q15").includes(dev))
          .length,
      };
    }),
  });

  // Supporting: Trust, privacy and offline (Q19, Q20, Q24)
  const offlineEssential = responses.filter((r) => (getScaleNumber(r.answers, "Q19") ?? 0) >= 4);
  const q20Options = (FORM_1_V1_2.questions.find((q) => q.id === "Q20")?.options ?? []).filter(
    (o) => o !== "Other.",
  );
  const noAiTraining = responses.filter((r) =>
    getArrayAnswer(r.answers, "Q20").includes(
      "Knowing that my documents aren't used to train AI models.",
    ),
  );
  findings.push({
    key: "supporting:trust_offline",
    group: "supporting",
    title: "Trust, privacy, and offline access (Q19, Q20, Q24)",
    sentence: `${formatCount(offlineEssential.length, total)} call offline access very important or essential; ${formatCount(noAiTraining.length, total)} want assurance that their documents are not used to train AI models.`,
    chartTitle: "What makes respondents comfortable storing documents (Q20)",
    primaryLabel: "Selected",
    chartData: q20Options.map((opt) => ({
      label: opt.replace(/\.$/, ""),
      count: responses.filter((r) => getArrayAnswer(r.answers, "Q20").includes(opt)).length,
      total,
    })),
  });

  // Supporting: Reading attitude (Q13 with Q1, Q14)
  const q13Options = FORM_1_V1_2.questions.find((q) => q.id === "Q13")?.options ?? [];
  const genuineEnjoy = responses.filter(
    (r) => getStringAnswer(r.answers, "Q13") === "I genuinely enjoy reading to understand things.",
  );
  findings.push({
    key: "supporting:attitude",
    group: "supporting",
    title: "Attitude to reading (Q13)",
    sentence: `${formatCount(genuineEnjoy.length, total)} say they genuinely enjoy reading to understand things.`,
    chartTitle: "Relationship with reading to learn or for work (Q13)",
    primaryLabel: "Respondents",
    chartData: q13Options.map((opt) => ({
      label: opt.replace(/\.$/, ""),
      count: responses.filter((r) => getStringAnswer(r.answers, "Q13") === opt).length,
      total,
    })),
  });

  // Supporting: Dealbreakers (Q24)
  const q24Options = (FORM_1_V1_2.questions.find((q) => q.id === "Q24")?.options ?? []).filter(
    (o) => o !== "Nothing in particular." && o !== "Other.",
  );
  const topDealbreaker = [...q24Options]
    .map((opt) => ({
      opt,
      c: responses.filter((r) => getArrayAnswer(r.answers, "Q24").includes(opt)).length,
    }))
    .sort((a, b) => b.c - a.c)[0];

  findings.push({
    key: "supporting:dealbreakers",
    group: "supporting",
    title: "What makes people avoid a reading app (Q24)",
    sentence: topDealbreaker
      ? `The most cited dealbreaker is "${topDealbreaker.opt.replace(/\.$/, "")}" (${formatCount(topDealbreaker.c, total)}).`
      : `No dealbreakers recorded yet.`,
    chartTitle: "Reasons to actively avoid a digital reading app (Q24)",
    primaryLabel: "Selected",
    chartData: q24Options.map((opt) => ({
      label: opt.replace(/\.$/, ""),
      count: responses.filter((r) => getArrayAnswer(r.answers, "Q24").includes(opt)).length,
      total,
    })),
  });

  return findings;
}

export function computeFindings(
  responses: SurveyResponseRecord[],
  lastVisitedAt: string | null,
): FindingResult[] {
  const current = buildCoreFindings(responses);
  if (!lastVisitedAt) {
    return current.map((f) => ({ ...f, changedSinceLastVisit: false }));
  }

  const visitMs = Date.parse(lastVisitedAt);
  if (Number.isNaN(visitMs)) {
    return current.map((f) => ({ ...f, changedSinceLastVisit: false }));
  }

  const priorResponses = responses.filter((r) => Date.parse(r.submitted_at) <= visitMs);
  if (priorResponses.length === responses.length) {
    return current.map((f) => ({ ...f, changedSinceLastVisit: false }));
  }

  const priorMap = new Map(buildCoreFindings(priorResponses).map((f) => [f.key, f]));
  return current.map((f) => {
    const prev = priorMap.get(f.key);
    const changed =
      !prev ||
      prev.sentence !== f.sentence ||
      JSON.stringify(prev.chartData) !== JSON.stringify(f.chartData);
    return { ...f, changedSinceLastVisit: changed };
  });
}

export function computeTensions(responses: SurveyResponseRecord[]): TensionResult[] {
  const total = responses.length;
  const specs: Array<{
    key: string;
    title: string;
    sayLabel: string;
    doLabel: string;
    say: (a: SurveyAnswers) => boolean;
    act: (a: SurveyAnswers) => boolean;
    formatSentence: (both: number, say: number, tot: number) => string;
  }> = [
    {
      key: "tension:highlight_vs_annotate",
      title: "Wants in-document highlighting vs rarely annotates",
      sayLabel: "Q16 wants highlighting/annotating",
      doLabel: "Q5 annotates Never or Rarely (1-2)",
      say: (a) => getArrayAnswer(a, "Q16").includes("Highlight and annotate text."),
      act: (a) => {
        const q5 = getScaleNumber(a, "Q5");
        return q5 !== null && q5 <= 2;
      },
      formatSentence: (both, say) =>
        `${formatCount(both, say)} people who want in-document highlighting and annotation currently annotate never or rarely (Q5 = 1 or 2).`,
    },
    {
      key: "tension:offline_vs_mandatory_internet",
      title: "Calls offline essential vs does not flag mandatory internet",
      sayLabel: "Q19 rates offline Very important or Essential (4-5)",
      doLabel: "Q24 does not select Mandatory internet connection",
      say: (a) => (getScaleNumber(a, "Q19") ?? 0) >= 4,
      act: (a) => {
        const q24 = getArrayAnswer(a, "Q24");
        return q24.length > 0 && !q24.includes("Mandatory internet connection.");
      },
      formatSentence: (both, say) =>
        `${formatCount(both, say)} people who rate offline access 4 or 5 do not list mandatory internet as an explicit dealbreaker in Q24.`,
    },
    {
      key: "tension:enjoy_vs_only_necessary",
      title: "Enjoys reading vs reads only when necessary",
      sayLabel: "Q13 says they enjoy reading (genuinely or when interested)",
      doLabel: "Q1 reads only when necessary or almost never",
      say: (a) => {
        const q13 = getStringAnswer(a, "Q13");
        return (
          q13 === "I genuinely enjoy reading to understand things." ||
          q13 === "I enjoy reading when the subject interests me."
        );
      },
      act: (a) => {
        const q1 = getStringAnswer(a, "Q1");
        return q1 === "Only when necessary (e.g. exams or deadlines)" || q1 === "Almost never";
      },
      formatSentence: (both, say) =>
        `${formatCount(both, say)} people who say they enjoy reading read outside classes or tasks only when necessary or almost never.`,
    },
    {
      key: "tension:notes_attached_vs_separate",
      title: "Prefers notes attached to documents vs uses separate tools",
      sayLabel: "Q17 prefers notes attached to individual documents",
      doLabel: "Q8 currently takes notes in a separate app, notebook, or editor",
      say: (a) => getStringAnswer(a, "Q17") === "Attached to individual documents.",
      act: (a) => {
        const q8 = getStringAnswer(a, "Q8");
        return (
          q8 === "In a separate notes application." ||
          q8 === "In a physical notebook." ||
          q8 === "In a document editor (Word, Google Docs, etc.)."
        );
      },
      formatSentence: (both, say) =>
        `${formatCount(both, say)} people who want notes attached to individual documents currently take notes in a separate tool.`,
    },
    {
      key: "tension:confident_vs_loses_track",
      title: "Confident in retention vs loses track of important details",
      sayLabel: "Q14 very or extremely confident (4-5)",
      doLabel: "Q11 loses track Frequently or Sometimes",
      say: (a) => (getScaleNumber(a, "Q14") ?? 0) >= 4,
      act: (a) => {
        const q11 = getStringAnswer(a, "Q11");
        return q11 === "Frequently" || q11 === "Sometimes";
      },
      formatSentence: (both, say) =>
        `${formatCount(both, say)} people who feel very or extremely confident in retention still lose track of important details frequently or sometimes.`,
    },
  ];

  return specs.map((spec) => {
    const sayResponses = responses.filter((r) => spec.say(r.answers));
    const bothResponses = sayResponses.filter((r) => spec.act(r.answers));
    return {
      key: spec.key,
      title: spec.title,
      sentence:
        sayResponses.length > 0
          ? spec.formatSentence(bothResponses.length, sayResponses.length, total)
          : `No respondents match "${spec.sayLabel}" yet.`,
      sayLabel: spec.sayLabel,
      doLabel: spec.doLabel,
      bothCount: bothResponses.length,
      sayCount: sayResponses.length,
      total,
      matchingResponseIds: bothResponses.map((r) => r.id),
    };
  });
}

export function computeQ21Summary(responses: SurveyResponseRecord[]): Q21SummaryRow[] {
  const sums: Record<string, number> = {};
  const counts: Record<string, number> = {};
  const notSureCounts: Record<string, number> = {};
  const rankSums: Record<string, number> = {};
  const rankCounts: Record<string, number> = {};

  for (const item of Q21_ITEMS) {
    sums[item.id] = 0;
    counts[item.id] = 0;
    notSureCounts[item.id] = 0;
    rankSums[item.id] = 0;
    rankCounts[item.id] = 0;
  }

  for (const r of responses) {
    const matrix = getMatrixAnswer(r.answers, "Q21");
    const ratedEntries: Array<{ id: string; score: number }> = [];

    for (const item of Q21_ITEMS) {
      const val = matrix[item.id];
      if (typeof val === "number" && val >= 1 && val <= 5) {
        sums[item.id] = (sums[item.id] ?? 0) + val;
        counts[item.id] = (counts[item.id] ?? 0) + 1;
        ratedEntries.push({ id: item.id, score: val });
      } else if (val === NOT_SURE_OPTION) {
        notSureCounts[item.id] = (notSureCounts[item.id] ?? 0) + 1;
      }
    }

    // Within-person average-tie ranking (1 = highest priority for this respondent)
    if (ratedEntries.length > 0) {
      const sorted = [...ratedEntries].sort((a, b) => b.score - a.score);
      let i = 0;
      while (i < sorted.length) {
        const currentScore = sorted[i]!.score;
        let j = i;
        while (j + 1 < sorted.length && sorted[j + 1]!.score === currentScore) {
          j += 1;
        }
        const avgRank = (i + 1 + (j + 1)) / 2;
        for (let k = i; k <= j; k++) {
          const id = sorted[k]!.id;
          rankSums[id] = (rankSums[id] ?? 0) + avgRank;
          rankCounts[id] = (rankCounts[id] ?? 0) + 1;
        }
        i = j + 1;
      }
    }
  }

  return Q21_ITEMS.map((item) => {
    const c = counts[item.id] ?? 0;
    const rc = rankCounts[item.id] ?? 0;
    const s = sums[item.id] ?? 0;
    const rs = rankSums[item.id] ?? 0;
    return {
      id: item.id,
      label: item.label.replace(/\.$/, ""),
      meanRating: c > 0 ? Number((s / c).toFixed(2)) : null,
      meanRank: rc > 0 ? Number((rs / rc).toFixed(2)) : null,
      ratedCount: c,
      notSureCount: notSureCounts[item.id] ?? 0,
    };
  }).sort((a, b) => (a.meanRank ?? 999) - (b.meanRank ?? 999));
}

export function computeQuestionComparison(
  question: QuestionDefinition,
  groupA: SurveyResponseRecord[],
  groupB: SurveyResponseRecord[],
): ChartBarDatum[] {
  if (question.type === "single_select") {
    const choices = [
      ...(question.options ?? []),
      ...(question.includeNotSure ? [NOT_SURE_OPTION] : []),
    ];
    return choices.map((opt) => ({
      label: opt.replace(/\.$/, ""),
      count: groupA.filter((r) => getStringAnswer(r.answers, question.id) === opt).length,
      total: groupA.length,
      secondaryCount: groupB.filter((r) => getStringAnswer(r.answers, question.id) === opt).length,
    }));
  }

  if (question.type === "multi_select") {
    return (question.options ?? []).map((opt) => ({
      label: opt.replace(/\.$/, ""),
      count: groupA.filter((r) => getArrayAnswer(r.answers, question.id).includes(opt)).length,
      total: groupA.length,
      secondaryCount: groupB.filter((r) => getArrayAnswer(r.answers, question.id).includes(opt))
        .length,
    }));
  }

  if (question.type === "scale_5") {
    const points = [
      ...(question.scalePoints ?? []).map((p) => ({
        key: String(p.value),
        label: `${p.value}. ${p.label}`,
      })),
      ...(question.extraSingleOptions ?? []).map((o) => ({ key: o, label: o })),
      ...(question.includeNotSure ? [{ key: NOT_SURE_OPTION, label: NOT_SURE_OPTION }] : []),
    ];
    return points.map((p) => ({
      label: p.label,
      count: groupA.filter((r) => String(r.answers[question.id] ?? "") === p.key).length,
      total: groupA.length,
      secondaryCount: groupB.filter((r) => String(r.answers[question.id] ?? "") === p.key).length,
    }));
  }

  return [];
}
