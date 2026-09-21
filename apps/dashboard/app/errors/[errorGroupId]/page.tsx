import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  FileWarning,
  Activity,
  ChevronDown,
  Clock3,
  Layers3,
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

function formatRelativeDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  const diff = Date.now() - date.getTime();

  if (diff < 60_000) {
    return "just now";
  }

  if (diff < 3_600_000) {
    return `${Math.floor(diff / 60_000)}m ago`;
  }

  if (diff < 86_400_000) {
    return `${Math.floor(diff / 3_600_000)}h ago`;
  }

  const days = Math.floor(diff / 86_400_000);

  if (days < 7) {
    return `${days}d ago`;
  }

  return formatDate(value);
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

/* -------------------------------------------------------------------------- */
/* Expandable section                                                         */
/* -------------------------------------------------------------------------- */

function ExpandableSection({
  title,
  description,
  children,
  open = false,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  open?: boolean;
}) {
  return (
    <details
      open={open}
      className="group overflow-hidden rounded-lg border bg-background"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 outline-none transition-colors hover:bg-muted/30">
        <div className="min-w-0">
          <h2 className="text-[13px] font-medium">
            {title}
          </h2>

          {description && (
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>

      <div className="border-t">
        {children}
      </div>
    </details>
  );
}

/* -------------------------------------------------------------------------- */
/* Occurrence                                                                 */
/* -------------------------------------------------------------------------- */

function EventRow({
  event,
  index,
}: {
  event: ErrorEvent;
  index: number;
}) {
  return (
    <details className="group border-b last:border-b-0">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 outline-none transition-colors hover:bg-muted/30">
        {/* Status */}
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive/10">
          <span className="size-1.5 rounded-full bg-destructive" />
        </span>

        {/* Main */}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate font-mono text-[11px] font-medium">
              {event.spanName}
            </span>

            <span className="hidden shrink-0 rounded border bg-muted px-1.5 py-0.5 text-[9px] text-muted-foreground sm:inline-flex">
              {event.source}
            </span>
          </div>

          <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-foreground">
            <span>
              {formatRelativeDate(event.timestamp)}
            </span>

            <span className="text-border">•</span>

            <span className="font-mono">
              {truncate(event.traceId, 16)}
            </span>
          </div>
        </div>

        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>

      <div className="border-t bg-muted/10 px-4 py-4 sm:pl-[3.25rem]">
        {/* Trace action */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Occurred
            </p>

            <p className="mt-1 text-[11px] text-foreground/70">
              {formatDate(event.timestamp)}
            </p>
          </div>

          <Link
            href={getTraceHref(event.traceId)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-[11px] font-medium transition-colors hover:bg-muted"
          >
            View trace
            <ExternalLink className="size-3" />
          </Link>
        </div>

        {/* Message */}
        {event.message && (
          <div className="mt-4">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Message
            </p>

            <div className="mt-1.5 max-h-28 overflow-auto rounded-md border bg-background px-3 py-2.5">
              <pre className="whitespace-pre-wrap break-words font-mono text-[10px] leading-5 text-foreground/75">
                {event.message}
              </pre>
            </div>
          </div>
        )}

        {/* IDs */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Span ID
            </p>

            <p className="mt-1 break-all font-mono text-[10px] text-foreground/60">
              {event.spanId}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Trace ID
            </p>

            <p className="mt-1 break-all font-mono text-[10px] text-foreground/60">
              {event.traceId}
            </p>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Error type
            </p>

            <p className="mt-1 font-mono text-[10px] text-foreground/60">
              {event.type || "Unknown"}
            </p>
          </div>
        </div>

        {/* Event stack */}
        {event.stacktrace && (
          <details className="group mt-4 overflow-hidden rounded-md border bg-[#0b0b0b]">
            <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5">
              <span className="font-mono text-[10px] text-zinc-400">
                stacktrace
              </span>

              <ChevronDown className="size-3 text-zinc-500 transition-transform group-open:rotate-180" />
            </summary>

            <pre className="max-h-[360px] overflow-auto border-t border-white/10 p-4 font-mono text-[10px] leading-5 text-zinc-300">
              {event.stacktrace}
            </pre>
          </details>
        )}

        {/* Attributes */}
        {event.attributes &&
          Object.keys(event.attributes).length > 0 && (
            <details className="group mt-3 overflow-hidden rounded-md border bg-background">
              <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5">
                <span className="text-[10px] font-medium">
                  Attributes
                </span>

                <ChevronDown className="size-3.5 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>

              <pre className="max-h-[320px] overflow-auto border-t px-3 py-3 font-mono text-[10px] leading-5 text-muted-foreground">
                {JSON.stringify(
                  event.attributes,
                  null,
                  2,
                )}
              </pre>
            </details>
          )}
      </div>
    </details>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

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
      <div className="mx-auto max-w-6xl p-6">
        <Link
          href="/errors"
          className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to errors
        </Link>

        <div className="mt-6 overflow-hidden rounded-lg border">
          <div className="border-b bg-muted/20 px-4 py-3">
            <div className="flex items-center gap-2">
              <FileWarning className="size-4 text-destructive" />

              <span className="text-sm font-medium">
                Error group not found
              </span>
            </div>
          </div>

          <div className="px-4 py-5">
            <p className="text-xs text-muted-foreground">
              This error group may have been removed or
              does not belong to the current project.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const latestEvent = errorGroup.events[0];
  const stacktrace =
    latestEvent?.stacktrace ?? null;

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-6">
      {/* Back */}
      <Link
        href="/errors"
        className="inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Errors
      </Link>

      {/* ------------------------------------------------------------------ */}
      {/* Header                                                             */}
      {/* ------------------------------------------------------------------ */}

      <section className="overflow-hidden rounded-lg border bg-background">
        <div className="px-4 py-4">
          <div className="flex items-start gap-4">
            <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive/10">
              <span className="size-1.5 rounded-full bg-destructive" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-muted-foreground">
                <span className="text-destructive">
                  Error
                </span>

                {errorGroup.type && (
                  <>
                    <span className="text-border">
                      /
                    </span>

                    <span className="font-mono">
                      {errorGroup.type}
                    </span>
                  </>
                )}

                <span className="text-border">•</span>

                <span>
                  {errorGroup.occurrenceCount.toLocaleString()}{" "}
                  occurrences
                </span>
              </div>

              {/* Important: constrained error text */}
              <div className="mt-2 max-w-4xl">
                <p className="max-h-20 overflow-hidden whitespace-pre-wrap break-words font-mono text-[13px] leading-5 text-foreground/90">
                  {errorGroup.message ||
                    "Unknown error"}
                </p>
              </div>

              <details className="group mt-2">
                <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 text-[10px] text-muted-foreground hover:text-foreground">
                  <span>Fingerprint</span>

                  <ChevronDown className="size-3 transition-transform group-open:rotate-180" />
                </summary>

                <code className="mt-2 block max-w-4xl overflow-auto rounded border bg-muted/20 px-2.5 py-2 font-mono text-[9px] leading-4 text-muted-foreground">
                  {errorGroup.fingerprint}
                </code>
              </details>
            </div>
          </div>
        </div>

        {/* Compact metadata */}
        <div className="grid border-t sm:grid-cols-3">
          <div className="border-b px-4 py-3 sm:border-b-0 sm:border-r">
            <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-muted-foreground">
              <Layers3 className="size-3" />
              Span
            </div>

            <div className="mt-1 truncate font-mono text-[10px]">
              {errorGroup.spanName || "Unknown"}
            </div>
          </div>

          <div className="border-b px-4 py-3 sm:border-b-0 sm:border-r">
            <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-muted-foreground">
              <Clock3 className="size-3" />
              First seen
            </div>

            <div className="mt-1 text-[10px]">
              {formatDate(errorGroup.firstSeen)}
            </div>
          </div>

          <div className="px-4 py-3">
            <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-muted-foreground">
              <Clock3 className="size-3" />
              Last seen
            </div>

            <div className="mt-1 text-[10px]">
              {formatRelativeDate(errorGroup.lastSeen)}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Full message                                                       */}
      {/* ------------------------------------------------------------------ */}

      <ExpandableSection
        title="Full error message"
        description="Complete captured error message"
      >
        <div className="max-h-[360px] overflow-auto bg-muted/10 px-4 py-4">
          <pre className="whitespace-pre-wrap break-words font-mono text-[10px] leading-5 text-foreground/75">
            {errorGroup.message ||
              "No error message captured."}
          </pre>
        </div>
      </ExpandableSection>

      {/* ------------------------------------------------------------------ */}
      {/* Stack trace                                                        */}
      {/* ------------------------------------------------------------------ */}

      <ExpandableSection
        title="Stack trace"
        description={
          latestEvent?.timestamp
            ? `Latest occurrence · ${formatRelativeDate(
                latestEvent.timestamp,
              )}`
            : "No stack trace captured"
        }
      >
        {stacktrace ? (
          <div className="bg-[#0b0b0b]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
              <span className="font-mono text-[9px] text-zinc-500">
                stacktrace
              </span>

              <span className="text-[9px] text-zinc-600">
                latest occurrence
              </span>
            </div>

            <pre className="max-h-[520px] overflow-auto p-4 font-mono text-[10px] leading-5 text-zinc-300">
              {stacktrace}
            </pre>
          </div>
        ) : (
          <div className="px-4 py-8 text-center">
            <FileWarning className="mx-auto size-4 text-muted-foreground" />

            <p className="mt-2 text-xs text-muted-foreground">
              No stack trace was captured.
            </p>
          </div>
        )}
      </ExpandableSection>

      {/* ------------------------------------------------------------------ */}
      {/* Occurrences                                                        */}
      {/* ------------------------------------------------------------------ */}

      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <div>
            <h2 className="text-[13px] font-medium">
              Recent occurrences
            </h2>

            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Individual events belonging to this group.
            </p>
          </div>

          <span className="text-[10px] tabular-nums text-muted-foreground">
            {errorGroup.events.length} shown
          </span>
        </div>

        <div className="overflow-hidden rounded-lg border bg-background">
          {errorGroup.events.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <Activity className="mx-auto size-4 text-muted-foreground" />

              <p className="mt-2 text-xs text-muted-foreground">
                No error events found.
              </p>
            </div>
          ) : (
            errorGroup.events.map((event, index) => (
              <EventRow
                key={event.id}
                event={event}
                index={index}
              />
            ))
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Technical details                                                  */}
      {/* ------------------------------------------------------------------ */}

      {latestEvent && (
        <ExpandableSection
          title="Technical details"
          description="Identifiers and detection information"
        >
          <div className="divide-y">
            <div className="grid sm:grid-cols-2 sm:divide-x">
              <div className="px-4 py-3">
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                  Detection source
                </p>

                <p className="mt-1 font-mono text-[10px]">
                  {latestEvent.source}
                </p>
              </div>

              <div className="px-4 py-3">
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                  Span ID
                </p>

                <p className="mt-1 break-all font-mono text-[10px] text-muted-foreground">
                  {latestEvent.spanId}
                </p>
              </div>
            </div>

            <div className="px-4 py-3">
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                Trace ID
              </p>

              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <code className="break-all font-mono text-[10px] text-muted-foreground">
                  {latestEvent.traceId}
                </code>

                <Link
                  href={getTraceHref(
                    latestEvent.traceId,
                  )}
                  className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[10px] font-medium transition-colors hover:bg-muted"
                >
                  Open trace
                  <ExternalLink className="size-3" />
                </Link>
              </div>
            </div>
          </div>
        </ExpandableSection>
      )}
    </div>
  );
}