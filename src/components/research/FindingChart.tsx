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

import type { ChartBarDatum } from "@/lib/research/analysis";

interface FindingChartProps {
  title: string;
  data: ChartBarDatum[];
  primaryLabel?: string | undefined;
  secondaryLabel?: string | undefined;
}

export function FindingChart({
  title,
  data,
  primaryLabel = "Count",
  secondaryLabel,
}: FindingChartProps) {
  const hasSecondary = Boolean(
    secondaryLabel && data.some((d) => typeof d.secondaryCount === "number"),
  );

  return (
    <div className="mt-4 rounded-lg border border-border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted-foreground">{title}</p>
        {hasSecondary && (
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-xs bg-primary" />
              {primaryLabel}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-xs bg-muted-foreground/35" />
              {secondaryLabel}
            </span>
          </div>
        )}
      </div>

      <div className="mt-3 space-y-2.5">
        {data.map((row) => {
          const primaryWidth = row.total > 0 ? Math.round((row.count / row.total) * 100) : 0;
          const secondaryTotal = row.total > 0 ? row.total : 1;
          const secondaryCount = row.secondaryCount ?? 0;
          const maxRef = Math.max(row.total, secondaryCount, 1);
          const secondaryWidth = Math.min(100, Math.round((secondaryCount / maxRef) * 100));

          return (
            <div key={row.label} className="space-y-1">
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="text-foreground">{row.label}</span>
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                  {row.count} of {row.total}
                  {hasSecondary ? ` vs ${secondaryCount}` : ""}
                </span>
              </div>
              <div className="space-y-1">
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${primaryWidth}%` }}
                  />
                </div>
                {hasSecondary && (
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/60">
                    <div
                      className="h-full rounded-full bg-muted-foreground/45 transition-all"
                      style={{
                        width: `${secondaryTotal > 0 ? secondaryWidth : 0}%`,
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
