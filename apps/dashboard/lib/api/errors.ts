export type ErrorGroup = {
  id: string;
  projectId: string;
  fingerprint: string;

  type: string | null;
  message: string | null;
  spanName: string | null;

  firstSeen: string;
  lastSeen: string;

  occurrenceCount: number;

  createdAt: string;
  updatedAt: string;
};

export type ErrorEvent = {
  id: string;
  errorGroupId: string;

  traceId: string;
  spanId: string;
  spanName: string;

  type: string | null;
  message: string | null;
  stacktrace: string | null;

  timestamp: string;
  source: string;
  attributes: Record<string, unknown> | null;

  createdAt: string;
};

export type ErrorGroupDetails = ErrorGroup & {
  events: ErrorEvent[];
};

type ApiResponse<T> = {
  data: T;
};

const API_URL =
  process.env.NEXT_PUBLIC_TERRAX_API_URL ??
  "http://localhost:3000";

async function request<T>(
  path: string,
  token: string,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();

    throw new Error(
      body || `Request failed with status ${response.status}`,
    );
  }

  const result = (await response.json()) as ApiResponse<T>;

  return result.data;
}

export async function getErrorGroups(
  token: string,
): Promise<ErrorGroup[]> {
  return request<ErrorGroup[]>("/v1/errors", token);
}

export async function getErrorGroup(
  token: string,
  errorGroupId: string,
): Promise<ErrorGroupDetails> {
  return request<ErrorGroupDetails>(
    `/v1/errors/${encodeURIComponent(errorGroupId)}`,
    token,
  );
}
