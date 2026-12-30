import Link from "next/link";
import { ChevronRight } from "lucide-react";

import type { ErrorGroup } from "@/lib/api/errors";

type ErrorsTableProps = {
  errors: ErrorGroup[];
};

function formatRelativeDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60_000);

  if (minutes < 1) {
    return "just now";
  }

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 30) {
    return `${days}d ago`;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getErrorTitle(error: ErrorGroup): string {
  if (error.type) {
    return error.type;
  }

  if (error.message) {
    const firstLine = error.message.split("\n")[0]?.trim();

    if (firstLine) {
      return firstLine.length > 90
        ? `${firstLine.slice(0, 90)}…`
        : firstLine;
    }
  }

  return "Unknown error";
}

function getErrorMessage(error: ErrorGroup): string {
  if (!error.message) {
    return "No error message available";
  }

  const firstLine = error.message
    .split("\n")
    .map((line) => line.trim())
    .find(Boolean);

  return firstLine || "No error message available";
}

export function ErrorsTable({
  errors,
}: ErrorsTableProps) {
  return (
    <div className="w-full">
      {errors.map((error, index) => {
        const title = getErrorTitle(error);
        const message = getErrorMessage(error);

        return (
          <Link
            key={error.id}
            href={`/errors/${error.id}`}
            className="
              group relative flex min-h-[72px] items-center
              px-4 transition-colors
              hover:bg-muted/30
            "
          >
            {/* Row separator */}
            {index > 0 && (
              <div className="absolute inset-x-0 top-0 h-px bg-border" />
            )}

            {/* Checkbox / selection indicator */}
            <div className="flex w-8 shrink-0 items-center">
              <span
                className="
                  size-3.5 rounded-[3px] border border-muted-foreground/30
                  bg-background
                  transition-colors
                  group-hover:border-muted-foreground/60
                "
              />
            </div>

            {/* Issue */}
            <div className="min-w-0 flex-1 py-3 pr-4">
              <div className="flex min-w-0 items-center gap-2">
                {/* Error status */}
                <span
                  className="
                    size-2 shrink-0 rounded-full
                    bg-red-500
                  "
                />

                <span className="truncate text-[13px] font-medium">
                  {title}
                </span>
              </div>

              <p className="mt-1 truncate pl-4 text-xs text-muted-foreground">
                {message}
              </p>

              {error.spanName && (
                <div className="mt-1.5 pl-4">
                  <span
                    className="
                      inline-flex max-w-[220px] truncate
                      rounded bg-muted/60 px-1.5 py-0.5
                      font-mono text-[10px]
                      text-muted-foreground
                    "
                  >
                    {error.spanName}
                  </span>
                </div>
              )}
            </div>

            {/* Events */}
            <div className="hidden w-[130px] shrink-0 text-right md:block">
              <span className="text-xs font-medium tabular-nums">
                {error.occurrenceCount.toLocaleString()}
              </span>

              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {error.occurrenceCount === 1
                  ? "event"
                  : "events"}
              </p>
            </div>

            {/* Last seen */}
            <div className="hidden w-[130px] shrink-0 text-right sm:block">
              <span className="text-xs text-muted-foreground">
                {formatRelativeDate(error.lastSeen)}
              </span>
            </div>

            {/* Arrow */}
            <div className="flex w-6 shrink-0 justify-end">
              <ChevronRight
                className="
                  size-3.5 text-muted-foreground/40
                  transition-transform
                  group-hover:translate-x-0.5
                  group-hover:text-muted-foreground
                "
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
}