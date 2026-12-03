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

export const NOT_SURE_OPTION = "Not sure";

export type QuestionType = "single_select" | "multi_select" | "scale_5" | "matrix_5" | "free_text";

export interface QuestionCondition {
  questionId: string;
  oneOf: string[];
}

export interface ScalePoint {
  value: number;
  label: string;
}

export interface MatrixItem {
  id: string;
  label: string;
}

export interface QuestionDefinition {
  id: string;
  part: string;
  partIntro?: string;
  prompt: string;
  helperText?: string;
  type: QuestionType;
  optional?: boolean;
  options?: string[];
  extraSingleOptions?: string[];
  scalePoints?: ScalePoint[];
  includeNotSure?: boolean;
  maxSelections?: number;
  exclusiveOption?: string;
  otherOption?: string;
  matrixItems?: MatrixItem[];
  condition?: QuestionCondition;
}

export interface QuestionnaireDefinition {
  studyId: number;
  version: string;
  title: string;
  estimatedMinutes: string;
  questions: QuestionDefinition[];
}

export type AnswerValue = string | string[] | Record<string, number | "Not sure">;
export type SurveyAnswers = Record<string, AnswerValue>;

const PART_1 = "Part 1: Your Reading Habits";
const PART_2 = "Part 2: How You Read";
const PART_3 = "Part 3: Your Difficulties";
const PART_4 = "Part 4: Reflection";
const PART_5 = "Part 5: Your Ideal Reading Environment";
const PART_6 = "Part 6: Anything Else?";

export const Q21_ITEMS: MatrixItem[] = [
  { id: "ease_of_use", label: "Ease of use." },
  { id: "reading_comfort", label: "Reading comfort and readability." },
  { id: "speed", label: "Speed and responsiveness." },
  { id: "note_taking", label: "Note-taking capabilities." },
  { id: "annotation", label: "Annotation capabilities." },
  { id: "organisation", label: "Document organisation." },
  { id: "search", label: "Search capabilities." },
  { id: "offline_access", label: "Offline access." },
  { id: "privacy_security", label: "Privacy and security." },
  { id: "cross_device_sync", label: "Cross-device synchronisation." },
  { id: "export_portability", label: "Exporting and portability." },
  { id: "accessibility", label: "Accessibility features." },
];

export const FORM_1_V1_2: QuestionnaireDefinition = {
  studyId: 1,
  version: "1.2",
  title: "Reading and Study Habits Survey",
  estimatedMinutes: "8 to 10 minutes",
  questions: [
    {
      id: "Q1",
      part: PART_1,
      prompt:
        "How often do you read to learn or for work, outside classes, lectures or work tasks?",
      type: "single_select",
      includeNotSure: true,
      options: [
        "Every day",
        "Several times a week",
        "About once a week",
        "A few times a month",
        "Only when necessary (e.g. exams or deadlines)",
        "Almost never",
      ],
    },
    {
      id: "Q2",
      part: PART_1,
      prompt: "What materials do you regularly read to learn or for work?",
      helperText: "Select all that apply.",
      type: "multi_select",
      otherOption: "Other",
      options: [
        "Lecture notes",
        "Textbooks",
        "Research papers and academic journals",
        "PDF documents and handouts",
        "Online articles and documentation",
        "Presentation slides",
        "Other",
      ],
    },
    {
      id: "Q3",
      part: PART_1,
      prompt: "How do you typically access the material you read to learn or for work?",
      helperText: "Select all that apply.",
      type: "multi_select",
      options: ["Smartphone", "Laptop", "Desktop computer", "Tablet", "Printed books or papers"],
    },
    {
      id: "Q4",
      part: PART_1,
      prompt: "When you need to study a lengthy document, what do you usually do?",
      type: "single_select",
      includeNotSure: true,
      options: [
        "Read it from beginning to end.",
        "Read only the sections relevant to what I'm studying.",
        "Skim through it and return to important sections.",
        "Search for specific keywords or topics.",
        "Read summaries or rely on other people's explanations.",
        "It depends on the material.",
      ],
    },
    {
      id: "Q5",
      part: PART_2,
      prompt: "When reading something important, how often do you annotate or mark the material?",
      type: "scale_5",
      includeNotSure: true,
      scalePoints: [
        { value: 1, label: "Never" },
        { value: 2, label: "Rarely" },
        { value: 3, label: "Sometimes" },
        { value: 4, label: "Often" },
        { value: 5, label: "Almost always" },
      ],
    },
    {
      id: "Q6",
      part: PART_2,
      prompt: "What do you typically do when you encounter an important piece of information?",
      helperText: "Select all that apply.",
      type: "multi_select",
      exclusiveOption: "Nothing in particular.",
      options: [
        "Highlight it.",
        "Underline it.",
        "Write a note beside it.",
        "Copy it into separate notes.",
        "Bookmark or save the page.",
        "Memorise it without marking anything.",
        "Nothing in particular.",
      ],
    },
    {
      id: "Q7",
      part: PART_2,
      prompt: "What do you do when you encounter something you don't understand while reading?",
      type: "single_select",
      includeNotSure: true,
      otherOption: "Something else.",
      options: [
        "Read the passage again.",
        "Search the internet for an explanation.",
        "Consult another textbook or resource.",
        "Ask a teacher, lecturer or colleague.",
        "Skip it and continue reading.",
        "Make a note to revisit it later.",
        "Something else.",
      ],
    },
    {
      id: "Q8",
      part: PART_2,
      prompt: "How do you usually take notes while reading?",
      type: "single_select",
      includeNotSure: true,
      options: [
        "Directly on the document.",
        "In a separate notes application.",
        "In a physical notebook.",
        "In a document editor (Word, Google Docs, etc.).",
        "I don't usually take notes.",
        "A combination of these.",
      ],
    },
    {
      id: "Q9",
      part: PART_2,
      prompt:
        "Do you ever switch between applications or windows while studying because your reading material and notes are in different places?",
      type: "single_select",
      includeNotSure: true,
      options: ["Frequently", "Sometimes", "Rarely", "Never"],
    },
    {
      id: "Q9a",
      part: PART_2,
      prompt: "How disruptive is this switching to your reading or concentration?",
      type: "scale_5",
      includeNotSure: true,
      condition: {
        questionId: "Q9",
        oneOf: ["Frequently", "Sometimes"],
      },
      scalePoints: [
        { value: 1, label: "Not disruptive" },
        { value: 2, label: "Slightly disruptive" },
        { value: 3, label: "Moderately disruptive" },
        { value: 4, label: "Very disruptive" },
        { value: 5, label: "Extremely disruptive" },
      ],
    },
    {
      id: "Q10",
      part: PART_3,
      prompt: "What do you find most frustrating about reading or studying from digital materials?",
      helperText: "Select up to 3.",
      type: "multi_select",
      maxSelections: 3,
      exclusiveOption: "Nothing in particular.",
      otherOption: "Other.",
      options: [
        "Difficulty concentrating for extended periods.",
        "Finding relevant information in lengthy documents.",
        "Keeping track of important information.",
        "Taking notes while reading.",
        "Organising notes from different materials.",
        "Switching between applications.",
        "Understanding unfamiliar concepts.",
        "Reading on a small screen.",
        "Poor document formatting or readability.",
        "Nothing in particular.",
        "Other.",
      ],
    },
    {
      id: "Q11",
      part: PART_3,
      prompt:
        "Have you ever lost track of something important you read because you forgot to highlight it, write it down or save it?",
      type: "single_select",
      includeNotSure: true,
      options: ["Frequently", "Sometimes", "Rarely", "Never"],
    },
    {
      id: "Q12",
      part: PART_3,
      prompt:
        "If you could change one thing about your current reading or studying process, what would it be?",
      helperText: "Optional.",
      type: "free_text",
      optional: true,
    },
    {
      id: "Q13",
      part: PART_4,
      prompt: "Which of these best describes your relationship with reading to learn or for work?",
      type: "single_select",
      includeNotSure: true,
      options: [
        "I genuinely enjoy reading to understand things.",
        "I enjoy reading when the subject interests me.",
        "I read because I need to learn or pass examinations.",
        "I find reading difficult to sustain.",
        "I generally avoid reading unless necessary.",
        "None of these describes me.",
      ],
    },
    {
      id: "Q14",
      part: PART_4,
      prompt: "How confident are you that you retain information from materials you read?",
      type: "scale_5",
      includeNotSure: true,
      scalePoints: [
        { value: 1, label: "Not confident at all" },
        { value: 2, label: "Slightly confident" },
        { value: 3, label: "Moderately confident" },
        { value: 4, label: "Very confident" },
        { value: 5, label: "Extremely confident" },
      ],
    },
    {
      id: "Q15",
      part: PART_5,
      partIntro:
        "The following questions explore what you would want from a digital reading environment, regardless of which applications you currently use.",
      prompt:
        "What devices would you prefer to use for reading lengthy documents you read to learn or for work?",
      helperText: "Select all that apply.",
      type: "multi_select",
      exclusiveOption: "No particular preference",
      options: [
        "Smartphone",
        "Laptop",
        "Desktop computer",
        "Tablet",
        "E-reader",
        "Printed materials",
        "No particular preference",
      ],
    },
    {
      id: "Q16",
      part: PART_5,
      prompt:
        "When reading a digital document, what would you like to be able to do without leaving the document?",
      helperText: "Select all that apply.",
      type: "multi_select",
      exclusiveOption: "Nothing in particular.",
      otherOption: "Other.",
      options: [
        "Highlight and annotate text.",
        "Write notes.",
        "Look up unfamiliar words.",
        "Search for information within the document.",
        "Search for information on the internet.",
        "Bookmark important pages or sections.",
        "Copy quotations and references.",
        "View related materials.",
        "Nothing in particular.",
        "Other.",
      ],
    },
    {
      id: "Q17",
      part: PART_5,
      prompt: "How would you prefer your reading notes to be organised?",
      type: "single_select",
      includeNotSure: true,
      options: [
        "Attached to individual documents.",
        "Organised separately by subject, course or project.",
        "Organised by topic or concept.",
        "Organised by date.",
        "One continuous notebook.",
        "No particular preference.",
        "I don't take reading notes.",
      ],
    },
    {
      id: "Q18",
      part: PART_5,
      prompt: "What would you expect to happen to your notes when you revisit a document?",
      helperText: "Select all that apply.",
      type: "multi_select",
      exclusiveOption: "I don't have any particular expectations.",
      options: [
        "They should appear alongside the document.",
        "They should appear at the relevant page or passage.",
        "I should be able to search through them.",
        "I should be able to edit them independently.",
        "I should be able to export them.",
        "I don't have any particular expectations.",
      ],
    },
    {
      id: "Q19",
      part: PART_5,
      prompt:
        "How important is it to access your reading materials and notes without an internet connection?",
      type: "scale_5",
      includeNotSure: true,
      scalePoints: [
        { value: 1, label: "Not important" },
        { value: 2, label: "Slightly important" },
        { value: 3, label: "Moderately important" },
        { value: 4, label: "Very important" },
        { value: 5, label: "Essential" },
      ],
    },
    {
      id: "Q20",
      part: PART_5,
      prompt:
        "What would make you comfortable storing your documents and notes in a reading application?",
      helperText: "Select all that apply.",
      type: "multi_select",
      otherOption: "Other.",
      options: [
        "Knowing that my documents are private.",
        "Knowing that my documents aren't used to train AI models.",
        "Being able to export and download everything.",
        "Being able to delete my documents permanently.",
        "Having control over where my documents are stored.",
        "Being able to use the application without creating an account.",
        "Having offline access.",
        "Other.",
      ],
    },
    {
      id: "Q21",
      part: PART_5,
      prompt: "How important are the following when choosing a digital reading application?",
      helperText: "Rate each from 1 (Not important) to 5 (Very important), or choose Not sure.",
      type: "matrix_5",
      includeNotSure: true,
      matrixItems: Q21_ITEMS,
    },
    {
      id: "Q22",
      part: PART_5,
      prompt: "What is something you wish your current reading applications could do, but cannot?",
      helperText: "Optional.",
      type: "free_text",
      optional: true,
    },
    {
      id: "Q22b",
      part: PART_5,
      prompt: "How satisfied are you with the reading and note-taking tools you use now?",
      type: "scale_5",
      includeNotSure: true,
      extraSingleOptions: ["I don't use any particular tools"],
      scalePoints: [
        { value: 1, label: "Very dissatisfied" },
        { value: 2, label: "Dissatisfied" },
        { value: 3, label: "Neither satisfied nor dissatisfied" },
        { value: 4, label: "Satisfied" },
        { value: 5, label: "Very satisfied" },
      ],
    },
    {
      id: "Q23",
      part: PART_5,
      prompt:
        "Have you ever abandoned a reading or note-taking application because it didn't meet your needs?",
      type: "single_select",
      includeNotSure: true,
      options: [
        "Yes, several times.",
        "Yes, once.",
        "No.",
        "I've never used a dedicated reading or note-taking application.",
      ],
    },
    {
      id: "Q23a",
      part: PART_5,
      prompt: "What made you stop using it?",
      helperText: "Optional.",
      type: "free_text",
      optional: true,
      condition: {
        questionId: "Q23",
        oneOf: ["Yes, several times.", "Yes, once."],
      },
    },
    {
      id: "Q24",
      part: PART_5,
      prompt:
        "Is there anything that would make you actively avoid using a digital reading application?",
      helperText: "Select all that apply.",
      type: "multi_select",
      exclusiveOption: "Nothing in particular.",
      otherOption: "Other.",
      options: [
        "Too many unnecessary features.",
        "Complicated interface.",
        "Slow performance.",
        "Excessive notifications.",
        "Mandatory internet connection.",
        "Mandatory account registration.",
        "Subscription fees or paywalls.",
        "Privacy concerns.",
        "Limited document compatibility.",
        "Poor mobile experience.",
        "Difficulty exporting my data.",
        "Nothing in particular.",
        "Other.",
      ],
    },
    {
      id: "Q25",
      part: PART_5,
      prompt:
        "If you could design your ideal digital reading environment, what would it look like or allow you to do?",
      helperText: "Optional.",
      type: "free_text",
      optional: true,
    },
    {
      id: "Q26",
      part: PART_6,
      prompt:
        "Is there anything about the way you read, study or take notes that you think I should know?",
      helperText: "Optional.",
      type: "free_text",
      optional: true,
    },
    {
      id: "Q27",
      part: PART_6,
      prompt: "Which best describes you right now?",
      helperText: "Optional.",
      type: "single_select",
      optional: true,
      includeNotSure: false,
      options: [
        "Secondary school",
        "Undergraduate",
        "Postgraduate",
        "Working",
        "Other",
        "Prefer not to say",
      ],
    },
    {
      id: "Q27a",
      part: PART_6,
      prompt: "What broad field do you study or work in?",
      helperText: "Optional.",
      type: "single_select",
      optional: true,
      includeNotSure: false,
      options: [
        "Sciences",
        "Engineering and technology",
        "Health and medicine",
        "Social sciences",
        "Arts and humanities",
        "Business and law",
        "Other",
        "Prefer not to say",
      ],
    },
  ],
};

export function getSingleSelectChoices(q: QuestionDefinition): string[] {
  const base = q.options ?? [];
  return q.includeNotSure ? [...base, NOT_SURE_OPTION] : base;
}

export function isQuestionVisible(q: QuestionDefinition, answers: SurveyAnswers): boolean {
  if (!q.condition) return true;
  const trigger = answers[q.condition.questionId];
  return typeof trigger === "string" && q.condition.oneOf.includes(trigger);
}

export function otherTextKey(questionId: string): string {
  return `${questionId}_other`;
}

export function isOtherSelected(q: QuestionDefinition, answers: SurveyAnswers): boolean {
  if (!q.otherOption) return false;
  const val = answers[q.id];
  if (typeof val === "string") return val === q.otherOption;
  if (Array.isArray(val)) return val.includes(q.otherOption);
  return false;
}

export function sanitizeAndValidateSubmission(
  definition: QuestionnaireDefinition,
  rawAnswers: unknown,
): { ok: true; answers: SurveyAnswers } | { ok: false; error: string; questionId?: string } {
  if (!rawAnswers || typeof rawAnswers !== "object" || Array.isArray(rawAnswers)) {
    return { ok: false, error: "Invalid answers payload." };
  }

  const input = rawAnswers as Record<string, unknown>;
  const cleaned: SurveyAnswers = {};

  for (const q of definition.questions) {
    if (!isQuestionVisible(q, cleaned)) {
      continue;
    }

    const raw = input[q.id];

    if (q.type === "single_select") {
      const allowed = getSingleSelectChoices(q);
      if (raw === undefined || raw === null || raw === "") {
        if (q.optional) continue;
        return { ok: false, error: `Please answer ${q.id}.`, questionId: q.id };
      }
      if (typeof raw !== "string" || !allowed.includes(raw)) {
        return { ok: false, error: `Invalid choice for ${q.id}.`, questionId: q.id };
      }
      cleaned[q.id] = raw;

      if (q.otherOption && raw === q.otherOption) {
        const otherRaw = input[otherTextKey(q.id)];
        if (typeof otherRaw === "string" && otherRaw.trim().length > 0) {
          cleaned[otherTextKey(q.id)] = otherRaw.trim().slice(0, 500);
        }
      }
      continue;
    }

    if (q.type === "multi_select") {
      const allowed = q.options ?? [];
      if (!Array.isArray(raw) || raw.length === 0) {
        if (q.optional) continue;
        return {
          ok: false,
          error: `Please select at least one option for ${q.id}.`,
          questionId: q.id,
        };
      }
      const unique = Array.from(
        new Set(
          raw.filter((item): item is string => typeof item === "string" && allowed.includes(item)),
        ),
      );
      if (unique.length === 0) {
        return { ok: false, error: `Invalid selection for ${q.id}.`, questionId: q.id };
      }
      if (q.exclusiveOption && unique.includes(q.exclusiveOption) && unique.length > 1) {
        return {
          ok: false,
          error: `${q.exclusiveOption} cannot be combined with other options in ${q.id}.`,
          questionId: q.id,
        };
      }
      if (q.maxSelections && unique.length > q.maxSelections) {
        return {
          ok: false,
          error: `Please select at most ${q.maxSelections} options for ${q.id}.`,
          questionId: q.id,
        };
      }
      cleaned[q.id] = unique;

      if (q.otherOption && unique.includes(q.otherOption)) {
        const otherRaw = input[otherTextKey(q.id)];
        if (typeof otherRaw === "string" && otherRaw.trim().length > 0) {
          cleaned[otherTextKey(q.id)] = otherRaw.trim().slice(0, 500);
        }
      }
      continue;
    }

    if (q.type === "scale_5") {
      const allowedExtra = [
        ...(q.extraSingleOptions ?? []),
        ...(q.includeNotSure ? [NOT_SURE_OPTION] : []),
      ];
      if (raw === undefined || raw === null || raw === "") {
        if (q.optional) continue;
        return { ok: false, error: `Please answer ${q.id}.`, questionId: q.id };
      }
      if (typeof raw === "string") {
        if (/^[1-5]$/.test(raw)) {
          cleaned[q.id] = raw;
          continue;
        }
        if (allowedExtra.includes(raw)) {
          cleaned[q.id] = raw;
          continue;
        }
      }
      if (typeof raw === "number" && Number.isInteger(raw) && raw >= 1 && raw <= 5) {
        cleaned[q.id] = String(raw);
        continue;
      }
      return { ok: false, error: `Invalid scale value for ${q.id}.`, questionId: q.id };
    }

    if (q.type === "matrix_5") {
      const items = q.matrixItems ?? [];
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        return { ok: false, error: `Please rate all items in ${q.id}.`, questionId: q.id };
      }
      const rawMap = raw as Record<string, unknown>;
      const matrixCleaned: Record<string, number | "Not sure"> = {};
      for (const item of items) {
        const val = rawMap[item.id];
        if (typeof val === "number" && Number.isInteger(val) && val >= 1 && val <= 5) {
          matrixCleaned[item.id] = val;
        } else if (typeof val === "string" && /^[1-5]$/.test(val)) {
          matrixCleaned[item.id] = Number(val);
        } else if (q.includeNotSure && val === NOT_SURE_OPTION) {
          matrixCleaned[item.id] = NOT_SURE_OPTION;
        } else {
          return { ok: false, error: `Please rate "${item.label}" in ${q.id}.`, questionId: q.id };
        }
      }
      cleaned[q.id] = matrixCleaned;
      continue;
    }

    if (q.type === "free_text") {
      if (typeof raw === "string" && raw.trim().length > 0) {
        cleaned[q.id] = raw.trim().slice(0, 4000);
      } else if (!q.optional) {
        return { ok: false, error: `Please answer ${q.id}.`, questionId: q.id };
      }
    }
  }

  return { ok: true, answers: cleaned };
}
