-- CreateTable
CREATE TABLE "error_groups" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "type" TEXT,
    "message" TEXT,
    "spanName" TEXT,
    "firstSeen" TIMESTAMP(3) NOT NULL,
    "lastSeen" TIMESTAMP(3) NOT NULL,
    "occurrenceCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "error_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "error_events" (
    "id" TEXT NOT NULL,
    "errorGroupId" TEXT NOT NULL,
    "traceId" TEXT NOT NULL,
    "spanId" TEXT NOT NULL,
    "spanName" TEXT NOT NULL,
    "type" TEXT,
    "message" TEXT,
    "stacktrace" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "source" TEXT NOT NULL,
    "attributes" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "error_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "error_groups_projectId_lastSeen_idx" ON "error_groups"("projectId", "lastSeen");

-- CreateIndex
CREATE INDEX "error_groups_projectId_occurrenceCount_idx" ON "error_groups"("projectId", "occurrenceCount");

-- CreateIndex
CREATE UNIQUE INDEX "error_groups_projectId_fingerprint_key" ON "error_groups"("projectId", "fingerprint");

-- CreateIndex
CREATE INDEX "error_events_errorGroupId_timestamp_idx" ON "error_events"("errorGroupId", "timestamp");

-- CreateIndex
CREATE INDEX "error_events_traceId_idx" ON "error_events"("traceId");

-- CreateIndex
CREATE INDEX "error_events_spanId_idx" ON "error_events"("spanId");

-- AddForeignKey
ALTER TABLE "error_groups" ADD CONSTRAINT "error_groups_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "error_events" ADD CONSTRAINT "error_events_errorGroupId_fkey" FOREIGN KEY ("errorGroupId") REFERENCES "error_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
