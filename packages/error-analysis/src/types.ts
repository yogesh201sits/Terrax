export type TerraxError = {
  traceId: string;
  spanId: string;

  spanName: string;

  type: string | null;
  message: string | null;
  stacktrace: string | null;

  timestamp: Date;

  source: "span_status" | "exception_event";

  attributes: Record<string, unknown>;
};

export type ErrorExtractionResult = {
  errors: TerraxError[];
};