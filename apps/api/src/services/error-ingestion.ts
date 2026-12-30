import { prisma } from "@terrax/database";
import type { Prisma } from "@terrax/database";
import {
  createErrorFingerprint,
  type TerraxError,
} from "@terrax/error-analysis";

export async function ingestErrors(
  projectId: string,
  errors: TerraxError[],
): Promise<void> {
  for (const error of errors) {
    const fingerprint = createErrorFingerprint(error);

    const errorGroup = await prisma.errorGroup.upsert({
      where: {
        projectId_fingerprint: {
          projectId,
          fingerprint,
        },
      },
      create: {
        projectId,
        fingerprint,
        type: error.type,
        message: error.message,
        spanName: error.spanName,
        firstSeen: error.timestamp,
        lastSeen: error.timestamp,
        occurrenceCount: 1,
      },
      update: {
        lastSeen: error.timestamp,
        occurrenceCount: {
          increment: 1,
        },
      },
    });

    await prisma.errorEvent.create({
      data: {
        errorGroupId: errorGroup.id,
        traceId: error.traceId,
        spanId: error.spanId,
        spanName: error.spanName,
        type: error.type,
        message: error.message,
        stacktrace: error.stacktrace,
        timestamp: error.timestamp,
        source: error.source,
        attributes:
          error.attributes as Prisma.InputJsonValue,
      },
    });
  }
}