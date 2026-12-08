# Contributing to Reeda

Thank you for your interest in contributing to Reeda! We welcome bug fixes, documentation improvements, feature contributions, and performance enhancements that align with Reeda's minimalist, distraction-free reading experience.

---

## 1. Local Development Setup

Reeda is built with [TanStack Start](https://tanstack.com/start), [Vite](https://vite.dev), [React 19](https://react.dev), and [Tailwind CSS](https://tailwindcss.com), using [Bun](https://bun.sh) as the package manager and runtime.

### Prerequisites

- **Bun** (v1.3+ recommended): [Install Bun](https://bun.sh)
- **Node.js** (v20+ or v22+ LTS)
- **Git**

### Installation & Starting the Dev Server

1. **Clone the repository:**

   ```bash
   git clone https://github.com/thekzbn/reeda.git
   cd reeda
   ```

2. **Install dependencies:**

   ```bash
   bun install
   ```

3. **Start the local development server:**

   ```bash
   bun run dev
   ```

   Open [http://localhost:8080](http://localhost:8080) in your browser.

4. **Run static analysis & checks:**
   ```bash
   bun run lint        # ESLint check
   bun run typecheck   # TypeScript type check
   bun run format      # Prettier formatting
   bun run build       # Production build verification
   ```

---

## 2. Lovable Cloud & Backend Migrations

Reeda integrates with [Lovable Cloud](https://lovable.dev) and Supabase for authentication and database synchronization.

- **Supabase / Postgres Migrations:** Database schema definitions and migrations are managed in `supabase/migrations/`.
- **Local Fallback:** When running without backend credentials, local storage adapters automatically handle state (notes, tags, offline annotations) so features remain testable locally.
- **Git History Standards with Lovable:** Do not force push or rewrite commits on published branches synced with Lovable, as this can desynchronize project history. Keep branch states clean and working before pushing.

---

## 3. Testing with the `/test` Fixture Environment

Reeda includes a dedicated development test fixture route at `/test` to exercise reading features, text layers, annotations, and plugin host capabilities without requiring authentication or backend setup:

- **Default Fixture:** `http://localhost:8080/test` loads `sample-document.pdf` with sample text layers, annotation overlays, and enabled plugin slots.
- **Long Document Fixture:** `http://localhost:8080/test?fixture=long` loads a multi-page PDF fixture for scrolling and long-form selection testing.
- **Research routes:** The anonymous participant survey is at `/form/1` (withdrawal at `/form/1/withdraw`), and the role-gated `/dashboard` is where findings are reviewed. Both need `SUPABASE_SERVICE_ROLE_KEY` on the server (see the README's environment variables).
- **Plugin Testing:** Plugins such as _Publish & Report_ (`plugin-publish-report`) are automatically activated on `/test` to enable full verification of note templates (Cornell, Executive Summary) and PDF/HTML exports.

### Running End-to-End Tests

Reeda uses [Playwright](https://playwright.dev) for automated browser testing:

```bash
# Run Playwright end-to-end tests
bun run test:e2e

# Run tests in UI mode
bunx playwright test --ui
```

---

## 4. Code Conventions

- **TypeScript:** Strict type checking is enforced across all components and utilities (`bun run typecheck`). Avoid `any` types; prefer explicit interfaces and type guards.
- **Design & UI:** Reeda adheres to an essentialist, typographic design aesthetic. Use existing Radix UI primitives and Tailwind CSS variables (`var(--foreground)`, `var(--muted)`, `var(--border)`).
- **Formatting:** Code formatting is enforced with Prettier (`bun run format`).

---

## 5. Documentation and Commit Standards

Every change updates the documentation it affects: the README, technical references, setup steps, the changelog and these agent instructions. If a change has no documentation impact, say so in the pull request and explain why. Do not make filler documentation edits to satisfy this rule.

User-facing changes also get an entry under `Unreleased` in [CHANGELOG.md](CHANGELOG.md). Write docs, commits and interface copy following [WRITING.md](WRITING.md).

Every commit and pull request uses this format:

```text
<type>(<scope>): <short outcome summary>

Why this change was made:
<One or two paragraphs: the problem, root cause or request, and what the change achieves for the user or the project.>

Changes made:
<One sentence on the approach.>
- <What changed and why> ([+] path/to/added-file)
- <What changed and why> ([:] path/to/changed-file)
- <What changed and why> ([-] path/to/removed-file)
```

`[+]` marks an added file, `[:]` a changed file and `[-]` a removed file. Each item says what changed and why, not just the path.

Types: `feat` (new capability), `fix` (bug fix), `docs` (documentation only), `style` (visual or formatting changes with no behaviour change), `refactor` (code changes with no behaviour change), `test` (tests only), `ci` (workflows and automation), `chore` (tooling and maintenance).

Pull requests use the same headings, plus a **Verification** section that lists exactly what was run and what was checked by hand.

---

## 6. Pull Request Expectations

When opening a pull request:

1. **Use the PR Template:** Fill in the outcome-first explanation, motivation, and changes list.
2. **Pass All CI Checks:** Ensure `bun run lint`, `bun run typecheck`, `bun run build`, and `bun run test:e2e` pass locally.
3. **Include Verification Evidence:** Describe how the changes were verified on `/test` or in production builds, including screenshots or console logs when applicable.
4. **Update the Docs:** Tick the documentation box in the template, or explain why no docs needed to change.

Report security problems privately as described in [SECURITY.md](SECURITY.md), not in a public issue.
