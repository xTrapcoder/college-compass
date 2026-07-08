import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import {
  askCounsellor as apiAskCounsellor,
  fetchCutoffHistory as apiFetchCutoffHistory,
  fetchMeta,
  fetchRecommendation,
  fetchReportPdf,
  fetchSimilarColleges as apiFetchSimilarColleges,
} from "../../api/client";
import type {
  Band,
  ChatResponse,
  CollegeResult,
  CutoffHistoryResponse,
  MetaResponse,
  RecommendRequest,
  RecommendResponse,
  SimilarResponse,
} from "../../types";
import type { Tier } from "../data";

// The designed UI speaks in "likely / fair / reach"; the real API speaks in
// "safe / moderate / dream". This is the one place that translation happens.
const BAND_TO_TIER: Record<Band, Tier> = { safe: "likely", moderate: "fair", dream: "reach" };

export type DisplayCollege = {
  routeId: string;
  collegeId: string;
  programId: string;
  name: string;
  branch: string;
  city: string | null;
  state: string | null;
  type: string;
  probability: number;
  probabilityIsApproximate: boolean;
  tier: Tier;
  closingRank: number;
  margin: number;
  quotaUsed: string;
  feesAnnualLakhs: number | null;
  nirfRank: number | null;
  why: string;
};

const ROUTE_ID_SEP = "::";

export function makeCollegeRouteId(collegeId: string, programId: string): string {
  return encodeURIComponent(`${collegeId}${ROUTE_ID_SEP}${programId}`);
}

export function parseCollegeRouteId(routeId: string): { collegeId: string; programId: string } | null {
  const decoded = decodeURIComponent(routeId);
  const idx = decoded.indexOf(ROUTE_ID_SEP);
  if (idx === -1) return null;
  return { collegeId: decoded.slice(0, idx), programId: decoded.slice(idx + ROUTE_ID_SEP.length) };
}

/** Every word here is derived directly from the numbers /recommend already
 * returned for this row - nothing here is invented or looked up elsewhere.
 */
function buildWhyLine(studentRank: number, r: CollegeResult): string {
  const quotaLabel = r.quota_used === "HS" ? "home-state" : r.quota_used === "OS" ? "other-state" : "all-India";
  const marginAbs = Math.abs(r.margin).toLocaleString("en-IN");
  const closing = r.predicted_closing_rank.toLocaleString("en-IN");
  if (studentRank <= r.predicted_closing_rank) {
    return `Predicted closing rank ${closing} via the ${quotaLabel} quota - your rank clears it by ${marginAbs}.`;
  }
  return `Predicted closing rank ${closing} via the ${quotaLabel} quota - your rank is ${marginAbs} above it, so this is a reach.`;
}

export function toDisplayCollege(r: CollegeResult, studentRank: number): DisplayCollege {
  return {
    routeId: makeCollegeRouteId(r.college_id, r.program_id),
    collegeId: r.college_id,
    programId: r.program_id,
    name: r.college_name,
    branch: r.branch_name,
    city: r.city,
    state: r.state,
    type: r.institute_type,
    probability: Math.round(r.admission_probability * 100),
    probabilityIsApproximate: r.probability_is_approximate,
    tier: BAND_TO_TIER[r.band],
    closingRank: r.predicted_closing_rank,
    margin: r.margin,
    quotaUsed: r.quota_used,
    feesAnnualLakhs: r.fees_annual_lakhs,
    nirfRank: r.nirf_rank,
    why: buildWhyLine(studentRank, r),
  };
}

type MetaStatus = "loading" | "ready" | "error";
type RecommendStatus = "idle" | "submitting" | "done" | "error";

interface SessionState {
  meta: MetaResponse | null;
  metaStatus: MetaStatus;
  metaError: string;
  lastRequest: RecommendRequest | null;
  recommendResponse: RecommendResponse | null;
  recommendStatus: RecommendStatus;
  recommendError: string;
  loadMeta: () => Promise<void>;
  submitProfile: (request: RecommendRequest) => Promise<void>;
  findResult: (collegeId: string, programId: string) => CollegeResult | undefined;
  fetchSimilar: (collegeId: string) => Promise<SimilarResponse>;
  fetchCutoffHistory: (collegeId: string, programId: string, category: string, quota: string) => Promise<CutoffHistoryResponse>;
  askCounsellor: (question: string) => Promise<ChatResponse>;
  downloadReport: () => Promise<void>;
}

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [meta, setMeta] = useState<MetaResponse | null>(null);
  const [metaStatus, setMetaStatus] = useState<MetaStatus>("loading");
  const [metaError, setMetaError] = useState("");

  const [lastRequest, setLastRequest] = useState<RecommendRequest | null>(null);
  const [recommendResponse, setRecommendResponse] = useState<RecommendResponse | null>(null);
  const [recommendStatus, setRecommendStatus] = useState<RecommendStatus>("idle");
  const [recommendError, setRecommendError] = useState("");

  const loadMeta = useCallback(async () => {
    setMetaStatus("loading");
    try {
      const m = await fetchMeta();
      setMeta(m);
      setMetaStatus("ready");
    } catch (err) {
      setMetaError(err instanceof Error ? err.message : "could not reach the backend");
      setMetaStatus("error");
    }
  }, []);

  const submitProfile = useCallback(async (request: RecommendRequest) => {
    setRecommendStatus("submitting");
    setRecommendError("");
    try {
      const response = await fetchRecommendation(request);
      setRecommendResponse(response);
      setLastRequest(request);
      setRecommendStatus("done");
    } catch (err) {
      setRecommendError(err instanceof Error ? err.message : "something went wrong");
      setRecommendStatus("error");
      throw err;
    }
  }, []);

  const findResult = useCallback(
    (collegeId: string, programId: string): CollegeResult | undefined => {
      if (!recommendResponse) return undefined;
      const all = [...recommendResponse.safe, ...recommendResponse.moderate, ...recommendResponse.dream];
      return all.find((r) => r.college_id === collegeId && r.program_id === programId);
    },
    [recommendResponse],
  );

  const fetchSimilar = useCallback((collegeId: string) => apiFetchSimilarColleges(collegeId), []);

  const fetchCutoffHistoryFn = useCallback(
    (collegeId: string, programId: string, category: string, quota: string) =>
      apiFetchCutoffHistory(collegeId, programId, category, quota),
    [],
  );

  const askCounsellorFn = useCallback(
    (question: string) => apiAskCounsellor({ question, student_profile: lastRequest }),
    [lastRequest],
  );

  const downloadReport = useCallback(async () => {
    if (!lastRequest) throw new Error("Fill in your rank card first.");
    const blob = await fetchReportPdf(lastRequest);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `college_compass_report_${lastRequest.category}_${lastRequest.jee_rank}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [lastRequest]);

  const value = useMemo<SessionState>(
    () => ({
      meta,
      metaStatus,
      metaError,
      lastRequest,
      recommendResponse,
      recommendStatus,
      recommendError,
      loadMeta,
      submitProfile,
      findResult,
      fetchSimilar,
      fetchCutoffHistory: fetchCutoffHistoryFn,
      askCounsellor: askCounsellorFn,
      downloadReport,
    }),
    [
      meta,
      metaStatus,
      metaError,
      lastRequest,
      recommendResponse,
      recommendStatus,
      recommendError,
      loadMeta,
      submitProfile,
      findResult,
      fetchSimilar,
      fetchCutoffHistoryFn,
      askCounsellorFn,
      downloadReport,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within a SessionProvider");
  return ctx;
}
