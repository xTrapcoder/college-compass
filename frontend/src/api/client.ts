import type {
  ApiError,
  ChatRequest,
  ChatResponse,
  CutoffHistoryResponse,
  MetaResponse,
  RecommendRequest,
  RecommendResponse,
  SimilarResponse,
} from "../types";

// 127.0.0.1, not "localhost": uvicorn binds IPv4-only by default (see
// README's run command), and on Windows "localhost" often resolves to the
// IPv6 loopback first, which nothing is listening on - that mismatch is what
// caused every request here to fail before even reaching the server.
// VITE_API_BASE_URL overrides this for anything other than local dev (e.g. a
// deployed frontend pointing at a hosted backend).
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:9501";

function extractErrorMessage(body: ApiError): string {
  if (typeof body.detail === "string") return body.detail;
  return body.detail.map((d) => d.msg).join("; ");
}

/** Thin wrapper around fetch that logs the exact URL, method, and underlying
 * error when the request fails before reaching the server at all (DNS,
 * connection refused, CORS, mixed content, ...) - the browser's own error for
 * that case ("Failed to fetch") doesn't say which of those it was.
 */
async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const url = `${API_BASE}${path}`;
  const method = init?.method ?? "GET";
  try {
    return await fetch(url, init);
  } catch (err) {
    const detail = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
    console.error(`[api] ${method} ${url} failed before reaching the server - ${detail}`);
    throw err;
  }
}

export async function fetchMeta(): Promise<MetaResponse> {
  const res = await apiFetch("/meta");
  if (!res.ok) throw new Error("could not load form options from the server");
  return res.json();
}

export async function fetchRecommendation(request: RecommendRequest): Promise<RecommendResponse> {
  const res = await apiFetch("/recommend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!res.ok) {
    const body = (await res.json()) as ApiError;
    throw new Error(extractErrorMessage(body));
  }
  return res.json();
}

export async function fetchSimilarColleges(collegeId: string): Promise<SimilarResponse> {
  const res = await apiFetch(`/similar/${encodeURIComponent(collegeId)}`);
  if (!res.ok) {
    const body = (await res.json()) as ApiError;
    throw new Error(extractErrorMessage(body));
  }
  return res.json();
}

export async function fetchReportPdf(request: RecommendRequest): Promise<Blob> {
  const res = await apiFetch("/report", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!res.ok) {
    const body = (await res.json()) as ApiError;
    throw new Error(extractErrorMessage(body));
  }
  return res.blob();
}

export async function fetchCutoffHistory(
  collegeId: string,
  programId: string,
  category: string,
  quota: string,
): Promise<CutoffHistoryResponse> {
  const params = new URLSearchParams({ category, quota });
  const res = await apiFetch(
    `/cutoff-history/${encodeURIComponent(collegeId)}/${encodeURIComponent(programId)}?${params}`,
  );
  if (!res.ok) {
    const body = (await res.json()) as ApiError;
    throw new Error(extractErrorMessage(body));
  }
  return res.json();
}

export async function askCounsellor(request: ChatRequest): Promise<ChatResponse> {
  const res = await apiFetch("/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!res.ok) {
    const body = (await res.json()) as ApiError;
    throw new Error(extractErrorMessage(body));
  }
  return res.json();
}
