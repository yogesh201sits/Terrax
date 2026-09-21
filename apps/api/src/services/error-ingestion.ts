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

    const existingGroup = await prisma.errorGroup.findUnique({
      where: {
        projectId_fingerprint: {
          projectId,
          fingerprint,
        },
      },
    });

    if (existingGroup) {
      await prisma.errorGroup.update({
        where: {
          id: existingGroup.id,
        },
        data: {
          lastSeen: error.timestamp,
          occurrenceCount: {
            increment: 1,
          },
        },
      });

      await prisma.errorEvent.create({
        data: {
          errorGroupId: existingGroup.id,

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

      continue;
    }

    const group = await prisma.errorGroup.create({
      data: {
        projectId,
        fingerprint,

        type: error.type,
        message: error.message,
        spanName: error.spanName,

        firstSeen: error.timestamp,
        lastSeen: error.timestamp,

        occurrenceCount: 1,
      },
    });

    await prisma.errorEvent.create({
      data: {
        errorGroupId: group.id,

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