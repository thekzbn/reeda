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

import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, Loader2 } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import {
  CompareView,
  FindingsView,
  RespondentsView,
  StudySettingsView,
  TensionsView,
  VoicesView,
} from "@/components/research/DashboardViews";
import type { SegmentId } from "@/lib/research/analysis";
import {
  addResearcherRoleFn,
  closeResearchStudyFn,
  createThemeCodeFn,
  deleteAllStudyDataFn,
  exportResponsesCsvFn,
  getResearchDashboardDataFn,
  markResearchVisitedFn,
  removeResearcherRoleFn,
  saveFindingMemoFn,
  toggleResponseThemeTagFn,
} from "@/lib/research/research.functions";

type TabId = "findings" | "compare" | "tensions" | "voices" | "respondents" | "settings";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex, nofollow" }, { title: "Research | Reeda" }],
  }),
  component: ResearchDashboardPage,
});

function ResearchDashboardPage() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<TabId>("findings");
  const [compareSegmentId, setCompareSegmentId] = useState<SegmentId>("frequent_readers");
  const [selectedRespondentId, setSelectedRespondentId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const dashboardQuery = useQuery({
    queryKey: ["research-dashboard", 1],
    queryFn: () => getResearchDashboardDataFn({ data: { studyId: 1 } }),
    retry: false,
  });

  async function refreshDashboard() {
    await queryClient.invalidateQueries({ queryKey: ["research-dashboard", 1] });
  }

  async function handleExportCsv() {
    setExporting(true);
    try {
      const res = await exportResponsesCsvFn({ data: { studyId: 1 } });
      const blob = new Blob([res.csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${res.count} responses.`);
      await refreshDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not export CSV.");
    } finally {
      setExporting(false);
    }
  }

  if (dashboardQuery.isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader email={user.email} />
        <main className="mx-auto flex max-w-3xl items-center gap-2 px-6 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading research workspace...
        </main>
      </div>
    );
  }

  if (dashboardQuery.isError || !dashboardQuery.data) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader email={user.email} />
        <main className="mx-auto max-w-3xl px-6 py-12">
          <Link
            to="/"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            &larr; Back to library
          </Link>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
            Research access required
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account ({user.email}) does not have permission to view this research workspace.
          </p>
        </main>
      </div>
    );
  }

  const payload = dashboardQuery.data;
  const tabs: Array<{ id: TabId; label: string; ownerOnly?: boolean }> = [
    { id: "findings", label: "Findings" },
    { id: "compare", label: "Compare" },
    { id: "tensions", label: "Tensions" },
    { id: "voices", label: "Voices" },
    { id: "respondents", label: `Respondents (${payload.responses.length})` },
    { id: "settings", label: "Study settings", ownerOnly: true },
  ];

  return (
    <div className="min-h-screen bg-background">
      <AppHeader email={user.email} />

      <main className="mx-auto max-w-3xl px-6 py-12">
        <div>
          <Link
            to="/"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            &larr; Back to library
          </Link>

          <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {payload.study.title}
              </h1>
              <p className="mt-1 text-xs text-muted-foreground">
                Study 1 · v{payload.study.active_version} · {payload.study.status}
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="squircle h-9 text-xs font-medium"
              disabled={exporting}
              onClick={() => void handleExportCsv()}
            >
              <Download className="mr-1.5 h-3.5 w-3.5" />
              {exporting ? "Exporting..." : "Export CSV"}
            </Button>
          </div>
        </div>

        <nav
          aria-label="Research dashboard views"
          className="mt-6 flex flex-wrap gap-1 border-b border-border pb-3"
        >
          {tabs
            .filter((t) => !t.ownerOnly || payload.role === "owner")
            .map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`squircle px-3 py-1.5 text-xs font-medium transition-colors ${
                  tab === t.id
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-surface hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
        </nav>

        <div className="mt-8">
          {tab === "findings" && (
            <FindingsView
              payload={payload}
              onSaveMemo={async (findingKey, content) => {
                await saveFindingMemoFn({ data: { studyId: 1, findingKey, content } });
                await refreshDashboard();
                toast.success("Memo saved.");
              }}
              onOpenCompare={(segId) => {
                setCompareSegmentId(segId);
                setTab("compare");
              }}
              onMarkCaughtUp={async () => {
                await markResearchVisitedFn({ data: { studyId: 1 } });
                await refreshDashboard();
                toast.success("Marked as caught up.");
              }}
            />
          )}

          {tab === "compare" && (
            <CompareView responses={payload.responses} initialSegmentId={compareSegmentId} />
          )}

          {tab === "tensions" && (
            <TensionsView
              responses={payload.responses}
              onInspectRespondent={(id) => {
                setSelectedRespondentId(id);
                setTab("respondents");
              }}
            />
          )}

          {tab === "voices" && (
            <VoicesView
              payload={payload}
              onCreateCode={async (name) => {
                await createThemeCodeFn({ data: { studyId: 1, name } });
                await refreshDashboard();
                toast.success(`Added theme "${name}".`);
              }}
              onToggleTag={async (responseId, questionId, codeId) => {
                await toggleResponseThemeTagFn({ data: { responseId, questionId, codeId } });
                await refreshDashboard();
              }}
            />
          )}

          {tab === "respondents" && (
            <RespondentsView
              responses={payload.responses}
              selectedId={selectedRespondentId}
              onSelectId={setSelectedRespondentId}
            />
          )}

          {tab === "settings" && (
            <StudySettingsView
              payload={payload}
              onExportCsv={handleExportCsv}
              onAddRole={async (email, role) => {
                await addResearcherRoleFn({ data: { email, role } });
                await refreshDashboard();
                toast.success(`Updated access for ${email}.`);
              }}
              onRemoveRole={async (email) => {
                await removeResearcherRoleFn({ data: { email } });
                await refreshDashboard();
                toast.success(`Removed ${email}.`);
              }}
              onCloseStudy={async () => {
                await closeResearchStudyFn({ data: { studyId: 1 } });
                await refreshDashboard();
                toast.success("Study closed.");
              }}
              onDeleteAllData={async () => {
                await deleteAllStudyDataFn({
                  data: { studyId: 1, confirmText: "DELETE STUDY DATA" },
                });
                await refreshDashboard();
                toast.success("All study data deleted.");
              }}
            />
          )}
        </div>
      </main>
    </div>
  );
}
