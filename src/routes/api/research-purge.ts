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

import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/research-purge")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const supabaseUrl =
          import.meta.env["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"];
        const publishableKey =
          import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
          process.env["SUPABASE_PUBLISHABLE_KEY"];

        if (!supabaseUrl || !publishableKey) {
          return new Response(
            JSON.stringify({ ok: false, error: "Supabase URL or publishable key is missing." }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            },
          );
        }

        const headers = new Headers({
          "Content-Type": "application/json",
          apikey: publishableKey,
        });
        const authHeader = request.headers.get("authorization");
        if (authHeader) {
          headers.set("Authorization", authHeader);
        }

        const response = await fetch(`${supabaseUrl}/functions/v1/research-purge`, {
          method: "POST",
          headers,
        });

        const body = await response.text();
        return new Response(body, {
          status: response.status,
          headers: {
            "Content-Type": response.headers.get("content-type") ?? "application/json",
          },
        });
      },
    },
  },
});
