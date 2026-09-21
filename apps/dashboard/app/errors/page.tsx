import Link from "next/link";
import {
  AlertCircle,
  Activity,
  Clock3,
  Layers3,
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
        <div className="rounded-lg border p-8">
          <h1 className="text-lg font-semibold">
            No project selected
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Create a project before viewing errors.
          </p>

          <Link
            href="/projects"
            className="mt-4 inline-flex rounded-md border px-3 py-2 text-xs font-medium transition-colors hover:bg-muted"
          >
            Go to projects
          </Link>
        </div>
      </div>
    );
  }

  const errors = await getErrorGroups(token);

  const totalOccurrences = errors.reduce(
    (total, error) =>
      total + error.occurrenceCount,
    0,
  );

  const latestError = errors[0];

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2">
            <AlertCircle className="size-5 text-destructive" />

            <h1 className="text-xl font-semibold tracking-tight">
              Errors
            </h1>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Track failures captured from your agent
            executions.
          </p>
        </div>

        <div className="rounded-md border px-3 py-2">
          <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            Project
          </p>

          <p className="mt-0.5 text-xs font-medium">
            {activeProject.name}
          </p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <span className="text-xs font-medium text-muted-foreground">
              Error groups
            </span>

            <Layers3 className="size-4 text-muted-foreground" />
          </div>

          <div className="px-4 py-4">
            <p className="text-2xl font-semibold tabular-nums">
              {errors.length}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Unique fingerprints
            </p>
          </div>
        </div>

        <div className="rounded-lg border">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <span className="text-xs font-medium text-muted-foreground">
              Total occurrences
            </span>

            <Activity className="size-4 text-muted-foreground" />
          </div>

          <div className="px-4 py-4">
            <p className="text-2xl font-semibold tabular-nums">
              {totalOccurrences.toLocaleString()}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Across all error groups
            </p>
          </div>
        </div>

        <div className="rounded-lg border">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <span className="text-xs font-medium text-muted-foreground">
              Latest error
            </span>

            <Clock3 className="size-4 text-muted-foreground" />
          </div>

          <div className="px-4 py-4">
            <p className="text-sm font-semibold">
              {latestError
                ? formatRelativeDate(
                    latestError.lastSeen,
                  )
                : "—"}
            </p>

            <p className="mt-1 truncate text-xs text-muted-foreground">
              {latestError?.spanName ?? "No errors"}
            </p>
          </div>
        </div>
      </div>

      {/* Error groups */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold">
              Error groups
            </h2>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Errors grouped by fingerprint.
            </p>
          </div>
        </div>

        <ErrorsTable errors={errors} />
      </section>
    </div>
  );
}