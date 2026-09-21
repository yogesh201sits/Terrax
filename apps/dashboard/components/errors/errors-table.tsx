"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";

import type { ErrorGroup } from "@/lib/api/errors";

type ErrorsTableProps = {
  errors: ErrorGroup[];
};

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function truncate(
  value: string | null,
  length: number,
): string {
  if (!value) return "Unknown error";

  if (value.length <= length) {
    return value;
  }

  return `${value.slice(0, length)}…`;
}

export function ErrorsTable({
  errors,
}: ErrorsTableProps) {
  if (errors.length === 0) {
    return (
      <div className="rounded-lg border">
        <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
          <div className="flex size-10 items-center justify-center rounded-full border">
            <AlertCircle className="size-4 text-muted-foreground" />
          </div>

          <h3 className="mt-4 text-sm font-semibold">
            No errors recorded
          </h3>

          <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
            Errors captured from OpenTelemetry spans will
            appear here once your agent starts reporting
            failures.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                Error
              </th>

              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                Span
              </th>

              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                Occurrences
              </th>

              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                First seen
              </th>

              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                Last seen
              </th>

              <th className="w-10 px-2 py-3" />
            </tr>
          </thead>

          <tbody>
            {errors.map((error) => (
              <tr
                key={error.id}
                className="group border-b last:border-b-0 transition-colors hover:bg-muted/30"
              >
                <td className="max-w-[420px] px-4 py-4">
                  <Link
                    href={`/errors/${error.id}`}
                    className="block"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border border-destructive/20 bg-destructive/5">
                        <AlertCircle className="size-3.5 text-destructive" />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {truncate(error.message, 100)}
                        </p>

                        <div className="mt-1 flex items-center gap-2">
                          {error.type && (
                            <span className="rounded border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                              {error.type}
                            </span>
                          )}

                          <span className="truncate text-xs text-muted-foreground">
                            {truncate(error.fingerprint, 70)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </td>

                <td className="px-4 py-4">
                  <span className="font-mono text-xs text-muted-foreground">
                    {error.spanName || "Unknown"}
                  </span>
                </td>

                <td className="px-4 py-4 text-right">
                  <span className="font-semibold tabular-nums">
                    {error.occurrenceCount.toLocaleString()}
                  </span>
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">
                  {formatDate(error.firstSeen)}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">
                  {formatDate(error.lastSeen)}
                </td>

                <td className="px-2 py-4">
                  <Link
                    href={`/errors/${error.id}`}
                    aria-label={`View error ${error.id}`}
                    className="flex size-7 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-all hover:bg-muted hover:text-foreground group-hover:opacity-100"
                  >
                    <ChevronRight className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t bg-muted/20 px-4 py-3">
        <p className="text-xs text-muted-foreground">
          {errors.length}{" "}
          {errors.length === 1 ? "error group" : "error groups"}
        </p>

        <ArrowUpRight className="size-3.5 text-muted-foreground" />
      </div>
    </div>
  );
}