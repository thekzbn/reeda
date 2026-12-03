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

import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FORM_1_V1_2 } from "@/lib/research/questionnaire";
import { withdrawSurveyResponseFn } from "@/lib/research/research.functions";

export const Route = createFileRoute("/form/1/withdraw")({
  head: () => ({
    meta: [
      { title: `Withdraw response | ${FORM_1_V1_2.title}` },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: WithdrawResponsePage,
});

function WithdrawResponsePage() {
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "deleted" | "not_found" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setSubmitting(true);
    setStatus("idle");
    setErrorMessage(null);
    try {
      const res = await withdrawSurveyResponseFn({
        data: { studyId: 1, withdrawalCode: code.trim() },
      });
      setStatus(res.deleted ? "deleted" : "not_found");
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Could not process withdrawal.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-16">
      <Link
        to="/form/1"
        className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        &larr; Back to {FORM_1_V1_2.title}
      </Link>

      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-foreground">
        Withdraw your response
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Enter the withdrawal code you received at the end of the survey. This permanently deletes
        your response from the study database. If you lost your code, withdrawal is not possible.
      </p>

      <form onSubmit={(e) => void onSubmit(e)} className="mt-6 space-y-4">
        <div>
          <label htmlFor="withdrawal-code" className="block text-xs font-medium text-foreground">
            Withdrawal code
          </label>
          <Input
            id="withdrawal-code"
            className="mt-1.5 font-mono"
            placeholder="REEDA-XXXX-XXXX-XXXX"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
        </div>

        <Button type="submit" variant="destructive" className="squircle" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Deleting...
            </>
          ) : (
            "Delete my response"
          )}
        </Button>
      </form>

      {status === "deleted" && (
        <p className="mt-6 rounded-lg border border-border bg-surface p-4 text-sm text-foreground">
          Your response has been permanently deleted.
        </p>
      )}

      {status === "not_found" && (
        <p className="mt-6 rounded-lg border border-border bg-surface p-4 text-sm text-muted-foreground">
          No response matched that code. Check for typos, or the response may have already been
          deleted.
        </p>
      )}

      {status === "error" && errorMessage && (
        <p className="mt-6 text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      )}
    </main>
  );
}
