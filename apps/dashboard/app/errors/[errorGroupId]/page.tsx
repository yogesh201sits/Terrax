import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  FileWarning,
  Layers3,
  Clock3,
} from "lucide-react";
import { auth } from "@clerk/nextjs/server";

import {
  getErrorGroup,
  type ErrorEvent,
} from "@/lib/api/errors";

type ErrorDetailPageProps = {
  params: Promise<{
    errorGroupId: string;
  }>;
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
    second: "2-digit",
  }).format(date);
}

function truncate(
  value: string,
  length: number,
): string {
  if (value.length <= length) {
    return value;
  }

  return `${value.slice(0, length)}…`;
}

function getTraceHref(traceId: string): string {
  const encoded = Buffer.from(traceId).toString(
    "base64",
  );

  return `/traces/${encodeURIComponent(encoded)}`;
}

function EventRow({
  event,
}: {
  event: ErrorEvent;
}) {
  return (
    <div className="border-b px-5 py-4 last:border-b-0">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-destructive" />

            <span className="font-mono text-xs font-medium">
              {event.spanName}
            </span>
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            {formatDate(event.timestamp)}
          </p>
        </div>

        <Link
          href={getTraceHref(event.traceId)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
        >
          View trace
          <ExternalLink className="size-3" />
        </Link>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-md border bg-muted/20 p-3">
          <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            Trace ID
          </p>

          <p className="mt-1 break-all font-mono text-[11px]">
            {event.traceId}
          </p>
        </div>

        <div className="rounded-md border bg-muted/20 p-3">
          <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            Span ID
          </p>

          <p className="mt-1 break-all font-mono text-[11px]">
            {event.spanId}
          </p>
        </div>
      </div>
    </div>
  );
}

export default async function ErrorDetailPage({
  params,
}: ErrorDetailPageProps) {
  const { getToken } = await auth();
  const token = await getToken();

  if (!token) {
    return null;
  }

  const { errorGroupId } = await params;

  let errorGroup;

  try {
    errorGroup = await getErrorGroup(
      token,
      errorGroupId,
    );
  } catch {
    return (
      <div className="p-6">
        <Link
          href="/errors"
          className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to errors
        </Link>

        <div className="mt-6 rounded-lg border p-8">
          <div className="flex size-9 items-center justify-center rounded-md border border-destructive/20 bg-destructive/5">
            <FileWarning className="size-4 text-destructive" />
          </div>

          <h1 className="mt-4 text-lg font-semibold">
            Error group not found
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            This error group may have been removed or does
            not belong to the current project.
          </p>
        </div>
      </div>
    );
  }

  const latestEvent = errorGroup.events[0];

  const stacktrace =
    latestEvent?.stacktrace ?? null;

  return (
    <div className="space-y-6 p-6">
      {/* Breadcrumb */}
      <Link
        href="/errors"
        className="inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Back to errors
      </Link>

      {/* Header */}
      <div className="rounded-lg border">
        <div className="border-b px-5 py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-destructive/20 bg-destructive/5">
                  <AlertCircle className="size-4 text-destructive" />
                </div>

                <span className="rounded-full border border-destructive/20 bg-destructive/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-destructive">
                  Error
                </span>

                {errorGroup.type && (
                  <span className="rounded-full border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {errorGroup.type}
                  </span>
                )}
              </div>

              <h1 className="mt-4 break-words text-lg font-semibold">
                {errorGroup.message ||
                  "Unknown error"}
              </h1>

              <p className="mt-2 break-all font-mono text-[11px] text-muted-foreground">
                {errorGroup.fingerprint}
              </p>
            </div>

            <div className="shrink-0">
              <p className="text-right text-2xl font-semibold tabular-nums">
                {errorGroup.occurrenceCount.toLocaleString()}
              </p>

              <p className="mt-1 text-right text-xs text-muted-foreground">
                occurrences
              </p>
            </div>
          </div>
        </div>

        {/* Metadata */}
        <div className="grid divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Layers3 className="size-3.5" />
              Span
            </div>

            <p className="mt-2 font-mono text-xs font-medium">
              {errorGroup.spanName || "Unknown"}
            </p>
          </div>

          <div className="px-5 py-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock3 className="size-3.5" />
              First seen
            </div>

            <p className="mt-2 text-xs font-medium">
              {formatDate(errorGroup.firstSeen)}
            </p>
          </div>

          <div className="px-5 py-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock3 className="size-3.5" />
              Last seen
            </div>

            <p className="mt-2 text-xs font-medium">
              {formatDate(errorGroup.lastSeen)}
            </p>
          </div>
        </div>
      </div>

      {/* Stack trace */}
      <section>
        <div className="mb-3">
          <h2 className="text-sm font-semibold">
            Stack trace
          </h2>

          <p className="mt-0.5 text-xs text-muted-foreground">
            Captured from the most recent occurrence.
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border bg-[#0b0b0b]">
          {stacktrace ? (
            <pre className="max-h-[560px] overflow-auto p-5 font-mono text-xs leading-6 text-zinc-300">
              <code>{stacktrace}</code>
            </pre>
          ) : (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No stack trace was captured for this error.
            </div>
          )}
        </div>
      </section>

      {/* Recent occurrences */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="text-sm font-semibold">
              Recent occurrences
            </h2>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Recent traces containing this error.
            </p>
          </div>

          <span className="text-xs text-muted-foreground">
            Showing {errorGroup.events.length}
          </span>
        </div>

        <div className="overflow-hidden rounded-lg border">
          {errorGroup.events.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No error events found.
            </div>
          ) : (
            errorGroup.events.map((event) => (
              <EventRow
                key={event.id}
                event={event}
              />
            ))
          )}
        </div>
      </section>

      {/* Source information */}
      {latestEvent && (
        <section>
          <div className="mb-3">
            <h2 className="text-sm font-semibold">
              Error source
            </h2>
          </div>

          <div className="rounded-lg border">
            <div className="grid divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="px-5 py-4">
                <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  Detection
                </p>

                <p className="mt-1 text-xs font-medium">
                  {latestEvent.source}
                </p>
              </div>

              <div className="px-5 py-4">
                <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  Span
                </p>

                <p className="mt-1 break-all font-mono text-xs">
                  {latestEvent.spanId}
                </p>
              </div>

              <div className="px-5 py-4">
                <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  Event
                </p>

                <p className="mt-1 text-xs font-medium">
                  {truncate(
                    latestEvent.message ||
                      "No message",
                    100,
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}