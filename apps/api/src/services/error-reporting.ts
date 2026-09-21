import { prisma } from "@terrax/database";

export async function getErrorGroups(
  projectId: string,
) {
  return prisma.errorGroup.findMany({
    where: {
      projectId,
    },
    orderBy: {
      lastSeen: "desc",
    },
  });
}

export async function getErrorGroup(
  projectId: string,
  errorGroupId: string,
) {
  return prisma.errorGroup.findFirst({
    where: {
      id: errorGroupId,
      projectId,
    },
    include: {
      events: {
        orderBy: {
          timestamp: "desc",
        },
        take: 100,
      },
    },
  });
}