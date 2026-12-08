<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

---

# AGENTS.md

Instructions for AI agents and contributors working on Reeda. `CLAUDE.md` imports this file, so edit this one only.

## What this project is

Reeda is a web app for reading PDFs with your own notes beside them: the document on one side, a Markdown notes editor on the other. It is built with TanStack Start, React 19, Tailwind CSS 4 and Supabase (through Lovable Cloud), and is developed alongside a study of how people read digitally.

## Documentation rule

Every change updates the documentation it affects: the README, technical references, setup steps, the changelog and these agent instructions. If a change has no documentation impact, say so in the pull request and explain why. Do not make filler documentation edits to satisfy this rule.

## Commit and pull request format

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

## Writing rules

Follow [WRITING.md](WRITING.md) for all prose: docs, commit messages, pull requests and interface copy. In particular, never use em dashes.

## Product and architecture rules

- Reeda is intentionally narrow: a good place to read and think. Do not turn it into a chatbot, dashboard, reference manager or document suite. Every element in the interface should earn its place.
- Use existing Radix UI primitives and the Tailwind CSS variables (`var(--foreground)`, `var(--muted)`, `var(--border)`) instead of new ad hoc styles.
- TypeScript is strict. Avoid `any`; prefer explicit interfaces and type guards.
- Routing is file-based under `src/routes/` (see [src/routes/README.md](src/routes/README.md)). `routeTree.gen.ts` is generated; do not edit it.
- Row-level security protects every user table and the storage bucket. Never trust a client-submitted user ID for data access. Research tables stay behind role-checked RLS policies and server functions.
- Schema changes go in `supabase/migrations/`.

## How to verify a change

```bash
bun run lint
bun run typecheck
bun run build
bun run test:e2e
```

CI runs these on every pull request. For reading features, also check the `/test` fixture (and `/test?fixture=long`), which works without signing in.

## Repository and release safety

- Work on a branch and deliver through a pull request. Do not commit directly to `main`.
- Do not force-push or rewrite history that has already been pushed.
- Do not change repository visibility or create duplicate repositories.
- Do not deploy, publish a release or announce a launch without the owner's explicit approval.
- This repository syncs with Lovable. Keep `main` in a working state, because every push to it appears in the Lovable editor.
