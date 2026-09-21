import type { NormalizedSpan, NormalizedTrace } from "@terrax/otel";

import type {
  ErrorExtractionResult,
  TerraxError,
} from "./types";

const OTEL_STATUS_ERROR = 2;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getStringAttribute(
  attributes: Record<string, unknown>,
  key: string,
): string | null {
  const value = attributes[key];

  return typeof value === "string" ? value : null;
}

function extractEventAttributes(
  event: unknown,
): Record<string, unknown> {
  if (!isRecord(event)) {
    return {};
  }

  const attributes = event.attributes;

  if (!Array.isArray(attributes)) {
    return {};
  }

  const result: Record<string, unknown> = {};

  for (const attribute of attributes) {
    if (!isRecord(attribute)) {
      continue;
    }

    const key = attribute.key;

    if (typeof key !== "string") {
      continue;
    }

    const value = attribute.value;

    if (!isRecord(value)) {
      continue;
    }

    if (value.stringValue !== undefined) {
      result[key] = value.stringValue;
    } else if (value.boolValue !== undefined) {
      result[key] = value.boolValue;
    } else if (value.intValue !== undefined) {
      result[key] = Number(value.intValue);
    } else if (value.doubleValue !== undefined) {
      result[key] = value.doubleValue;
    } else if (value.bytesValue !== undefined) {
      result[key] = value.bytesValue;
    } else if (value.arrayValue !== undefined) {
      result[key] = value.arrayValue;
    } else if (value.kvlistValue !== undefined) {
      result[key] = value.kvlistValue;
    }
  }

  return result;
}

function findExceptionEvent(
  span: NormalizedSpan,
): {
  type: string | null;
  message: string | null;
  stacktrace: string | null;
  attributes: Record<string, unknown>;
} | null {
  for (const event of span.events) {
    if (!isRecord(event)) {
      continue;
    }

    if (event.name !== "exception") {
      continue;
    }

    const attributes = extractEventAttributes(event);

    return {
      type: getStringAttribute(
        attributes,
        "exception.type",
      ),
      message: getStringAttribute(
        attributes,
        "exception.message",
      ),
      stacktrace: getStringAttribute(
        attributes,
        "exception.stacktrace",
      ),
      attributes,
    };
  }

  return null;
}

function extractSpanError(
  traceId: string,
  span: NormalizedSpan,
): TerraxError | null {
  const exception = findExceptionEvent(span);

  /*
   * An exception event is the strongest error signal.
   */
  if (exception) {
    return {
      traceId,
      spanId: span.spanId,
      spanName: span.name,

      type: exception.type,
      message:
        exception.message ??
        (span.status.message || null),
      stacktrace: exception.stacktrace,

      timestamp: span.endTime,

      source: "exception_event",

      attributes: exception.attributes,
    };
  }

  /*
   * Fall back to the OTel span status.
   */
  if (span.status.code === OTEL_STATUS_ERROR) {
    return {
      traceId,
      spanId: span.spanId,
      spanName: span.name,

      type: null,
      message: span.status.message || null,
      stacktrace: null,

      timestamp: span.endTime,

      source: "span_status",

      attributes: {},
    };
  }

  return null;
}

export function extractErrors(
  trace: NormalizedTrace,
): ErrorExtractionResult {
  const errors: TerraxError[] = [];

  for (const span of trace.spans) {
    const error = extractSpanError(
      trace.traceId,
      span,
    );

    if (error) {
      errors.push(error);
    }
  }

  return {
    errors,
  };
}

export function extractErrorFromSpan(
  traceId: string,
  span: NormalizedSpan,
): TerraxError | null {
  return extractSpanError(traceId, span);
}