import Link from "next/link";
import {
  Activity,
  Clock3,
  Layers3,
  ChevronRight,
} from "lucide-react";
import { auth } from "@clerk/nextjs/server";

import { getProjects } from "@/lib/api/projects";
import { getErrorGroups } from "@/lib/api/errors";

import { ErrorsTable } from "@/components/errors/errors-table";

type ErrorsPageProps = {
  searchParams: Promise<{
    projectId?: string;
  }>;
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

export default async function ErrorsPage({
  searchParams,
}: ErrorsPageProps) {
  const { getToken } = await auth();
  const token = await getToken();

  if (!token) {
    return null;
  }

  const params = await searchParams;
  const { projects } = await getProjects(token);

  const activeProject =
    projects.find(
      (project) => project.id === params.projectId,
    ) ?? projects[0];

  if (!activeProject) {
    return (
      <div className="p-6">
        <div className="mx-auto max-w-xl border bg-background p-8">
          <div className="flex items-start gap-3">
            <span className="mt-1.5 size-2 rounded-full bg-red-500" />

            <div>
              <h1 className="text-sm font-semibold">
                No project selected
              </h1>

              <p className="mt-1 text-xs text-muted-foreground">
                Create a project before viewing errors.
              </p>

              <Link
                href="/projects"
                className="mt-4 inline-flex items-center border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
              >
                Go to projects
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const errors = await getErrorGroups(token);

  const totalOccurrences = errors.reduce(
    (total, error) => total + error.occurrenceCount,
    0,
  );

  const latestError = errors[0];

  return (
    <main className="min-h-full bg-background">
      <div className="mx-auto max-w-[1500px] px-6 py-7">
        {/* ============================================================ */}
        {/* HEADER                                                       */}
        {/* ============================================================ */}

        <header className="flex flex-col gap-5 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="
                  size-2 rounded-full bg-red-500
                  shadow-[0_0_0_3px_rgba(239,68,68,0.10)]
                "
              />

              <h1 className="text-xl font-semibold tracking-tight">
                Errors
              </h1>
            </div>

            <p className="mt-1.5 max-w-xl text-[13px] leading-5 text-muted-foreground">
              Track and investigate failures across your agent
              executions.
            </p>
          </div>
        </header>

        {/* ============================================================ */}
        {/* METRICS                                                      */}
        {/* ============================================================ */}

        <div className="mt-6 flex flex-wrap items-center border-y bg-background">
          {/* Error groups */}
          <div className="flex min-w-[180px] flex-1 items-center gap-3 border-b px-5 py-4 sm:border-b-0 sm:border-r">
            <div className="flex size-7 items-center justify-center rounded-md bg-muted/60">
              <Layers3 className="size-3.5 text-muted-foreground" />
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-semibold tabular-nums">
                  {errors.length}
                </span>

                <span className="text-xs text-muted-foreground">
                  groups
                </span>
              </div>

              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Unique fingerprints
              </p>
            </div>
          </div>

          {/* Total occurrences */}
          <div className="flex min-w-[200px] flex-1 items-center gap-3 border-b px-5 py-4 sm:border-b-0 sm:border-r">
            <div className="flex size-7 items-center justify-center rounded-md bg-muted/60">
              <Activity className="size-3.5 text-muted-foreground" />
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-semibold tabular-nums">
                  {totalOccurrences.toLocaleString()}
                </span>

                <span className="text-xs text-muted-foreground">
                  events
                </span>
              </div>

              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Total occurrences
              </p>
            </div>
          </div>

          {/* Last seen */}
          <div className="flex min-w-[180px] flex-1 items-center gap-3 px-5 py-4">
            <div className="flex size-7 items-center justify-center rounded-md bg-muted/60">
              <Clock3 className="size-3.5 text-muted-foreground" />
            </div>

            <div>
              <p className="text-sm font-semibold">
                {latestError
                  ? formatRelativeDate(latestError.lastSeen)
                  : "—"}
              </p>

              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Last seen
              </p>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* ISSUES                                                        */}
        {/* ============================================================ */}

        <section className="mt-8">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <h2 className="text-sm font-semibold">
                Issues
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Errors grouped by fingerprint.
              </p>
            </div>

            <span className="text-xs text-muted-foreground">
              {errors.length}{" "}
              {errors.length === 1 ? "issue" : "issues"}
            </span>
          </div>

          <div className="border bg-background">
            {/* Table header */}
            <div className="flex h-10 items-center border-b bg-muted/20 px-4">
              <div className="flex w-8 shrink-0 items-center">
                <div className="size-3.5 rounded-[3px] border bg-background" />
              </div>

              <div className="min-w-0 flex-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Issue
              </div>

              <div className="hidden w-[130px] shrink-0 text-right text-[10px] font-semibold uppercase tracking-wider text-muted-foreground md:block">
                Events
              </div>

              <div className="hidden w-[130px] shrink-0 text-right text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:block">
                Last seen
              </div>

              <div className="w-6 shrink-0" />
            </div>

            {errors.length === 0 ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center">
                <div className="flex size-9 items-center justify-center rounded-md border bg-muted/20">
                  <span className="size-2 rounded-full bg-muted-foreground/40" />
                </div>

                <p className="mt-3 text-sm font-medium">
                  No errors found
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Errors captured from your agents will appear here.
                </p>
              </div>
            ) : (
              <ErrorsTable errors={errors} />
            )}
          </div>
        </section>

        {/* ============================================================ */}
        {/* FOOTER                                                       */}
        {/* ============================================================ */}

        {errors.length > 0 && (
          <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>
              Showing {errors.length}{" "}
              {errors.length === 1 ? "issue" : "issues"}
            </span>

            <span className="flex items-center gap-1">
              Open an issue for details
              <ChevronRight className="size-3" />
            </span>
          </div>
        )}
      </div>
    </main>
  );
}