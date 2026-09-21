import { prisma } from "@terrax/database";
import type { Prisma } from "@terrax/database";
import {
  extractErrors,
} from "@terrax/error-analysis";
import type { NormalizedTrace } from "@terrax/otel";
import { ingestErrors } from "./error-ingestion";

export async function ingestTraces(
  projectId: string,
  traces: NormalizedTrace[],
): Promise<void> {
  for (const trace of traces) {
    const storedTrace = await prisma.trace.upsert({
      where: {
        projectId_traceId: {
          projectId,
          traceId: trace.traceId,
        },
      },
      create: {
        projectId,
        traceId: trace.traceId,
      },
      update: {},
    });

    for (const span of trace.spans) {
      await prisma.span.upsert({
        where: {
          traceId_spanId: {
            traceId: span.traceId,
            spanId: span.spanId,
          },
        },
        create: {
          traceId: span.traceId,
          spanId: span.spanId,
          parentSpanId: span.parentSpanId,
          name: span.name,
          startTime: span.startTime,
          endTime: span.endTime,
          status:
            span.status as unknown as Prisma.InputJsonValue,
          attributes:
            span.attributes as unknown as Prisma.InputJsonValue,
          events:
            span.events as unknown as Prisma.InputJsonValue,
          resource:
            span.resource as unknown as Prisma.InputJsonValue,
          traceIdRef: storedTrace.id,
        },
        update: {
          parentSpanId: span.parentSpanId,
          name: span.name,
          startTime: span.startTime,
          endTime: span.endTime,
          status:
            span.status as unknown as Prisma.InputJsonValue,
          attributes:
            span.attributes as unknown as Prisma.InputJsonValue,
          events:
            span.events as unknown as Prisma.InputJsonValue,
          resource:
            span.resource as unknown as Prisma.InputJsonValue,
        },
      });
    }

    /*
     * Error reporting pipeline:
     *
     * normalized trace
     *       ↓
     * error extraction
     *       ↓
     * fingerprinting
     *       ↓
     * error group
     *       ↓
     * error event
     */
    const errorResult = extractErrors(trace);

    if (errorResult.errors.length > 0) {
      await ingestErrors(projectId, errorResult.errors);
    }
  }
}