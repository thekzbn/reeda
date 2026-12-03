# Reeda research platform

## Outcome
Build a real anonymous Form 1 survey at `/form/1` and a private research workspace at `/dashboard`, extending Reeda without changing its reader, notes, storage, or sign-in flows. The existing annotation and citation JSON type errors have already been repaired; the current preview build is green.

## What will be built
- A phone-first, single-question survey for version 1.2, driven by one structured questionnaire definition. It will include consent, progress and back navigation, browser-only drafts, keyboard-friendly scales, Q9a/Q23a conditions, exclusive “none” choices, “Other” text fields, Q10’s three-choice cap, and the 12-item Q21 rating flow on phones.
- Anonymous submission, a thank-you screen with a one-time withdrawal code, and a small withdrawal page. Responses will not contain account IDs, IP addresses, or analytics identifiers; response content will not be written to logs. The form will not show Reeda branding until submission and will be noindex.
- A sign-in-protected research workspace with Findings, Compare, Tensions, Voices, Respondents, and owner-only Study settings. Findings will use counts, small-group warnings, the stated personal-network sampling limitation, and the specified analysis plan. Memos stay attached to current findings; open-text coding is shared and manual, with no AI processing.
- Owner/researcher access management, audited raw CSV exports, study closure with an exact 36-month deletion date, withdrawal by code, and a daily scheduled deletion after the retention period.

## Implementation approach
1. Add the versioned survey definition and validation helpers, then build the participant flow and withdrawal screen using Reeda’s existing design tokens.
2. Add isolated research tables and database policies, anonymous validated submission/withdrawal functions, and protected researcher functions. Browser code will not be able to read response rows.
3. Build the dashboard views and owner controls from the same survey definition; keep respondent data separate from profiles, documents, notes, and citations.
4. Add focused tests for questionnaire rules and verify anonymous draft/submit/withdraw, researcher gating, dashboard views, CSV audit, closure, and retention behavior. Check the production build and live preview afterward.

## Technical details
- Keep `/form/1` and its withdrawal page public; put `/dashboard` under Reeda’s existing authenticated layout and enforce research roles in server functions and database policies.
- Use the existing TanStack Start server-function patterns and Lovable Cloud migration tool. Keep questionnaire version `1.2` immutable once stored, and use a daily SQL-only retention job based on the study’s `closed_at` date.
- Skip account-profile loading on the participant form so a signed-in visitor’s Reeda profile is not queried while answering. Keep private routes out of the sitemap and mark them noindex.

## Needed before granting access
The initial owner email is not in the brief. I have asked which existing Reeda sign-in should receive owner access; role assignment will wait for that answer, while the survey and dashboard can be built safely.
