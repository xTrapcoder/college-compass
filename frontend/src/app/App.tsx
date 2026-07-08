import { BrowserRouter, Route, Routes, useLocation } from "react-router";
import { useEffect } from "react";
import { Nav, Footer } from "./components/kit";
import { SessionProvider, useSession } from "./state/SessionContext";
import Landing from "./screens/Landing";
import RankCard from "./screens/RankCard";
import Results from "./screens/Results";
import CollegeDetail from "./screens/CollegeDetail";
import Counsellor from "./screens/Counsellor";
import Report from "./screens/Report";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function MetaLoader({ children }: { children: React.ReactNode }) {
  const { metaStatus, metaError, loadMeta } = useSession();
  useEffect(() => { loadMeta(); }, [loadMeta]);

  if (metaStatus === "error") {
    return (
      <div className="max-w-[640px] mx-auto px-5 py-16 text-center">
        <h2 className="mb-3">Could not reach the backend.</h2>
        <p style={{ color: "var(--ink-500)" }}>
          {metaError || "Is the API server running on http://localhost:9501?"}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <MetaLoader>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/rank-card" element={<RankCard />} />
        <Route path="/results" element={<Results />} />
        <Route path="/college/:id" element={<CollegeDetail />} />
        <Route path="/counsellor" element={<Counsellor />} />
        <Route path="/report" element={<Report />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </MetaLoader>
  );
}

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[var(--paper)]">
          <Nav />
          <main className="flex-1">
            <AppRoutes />
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </SessionProvider>
  );
}
