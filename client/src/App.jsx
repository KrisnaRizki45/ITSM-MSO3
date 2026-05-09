import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AppDataSkeleton } from "./components/AppDataSkeleton";
import { AppPageLoader } from "./components/AppPageLoader";
import { AuthLoadingScreen } from "./components/AuthLoadingScreen";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { api } from "./lib/api";

const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage").then((module) => ({ default: module.AnalyticsPage })));
const DashboardPage = lazy(() => import("./pages/DashboardPage").then((module) => ({ default: module.DashboardPage })));
const LoginPage = lazy(() => import("./pages/LoginPage").then((module) => ({ default: module.LoginPage })));
const StaticPage = lazy(() => import("./pages/StaticPage").then((module) => ({ default: module.StaticPage })));
const TicketsPage = lazy(() => import("./pages/TicketsPage").then((module) => ({ default: module.TicketsPage })));

const pageMeta = {
  "/": {
    title: "Dashboard ITSM",
    subtitle: "Monitor tiket operasional, response time, dan SLA dari grup Telegram.",
  },
  "/tickets": {
    title: "Arsip Tiket",
    subtitle: "Kelola tiket operasional dan input manual jika dibutuhkan.",
  },
  "/analytics": {
    title: "Laporan SLA",
    subtitle: "Pantau performa SLA dan aturan response time per grup.",
  },
  "/team": {
    title: "Tim Operasional",
    subtitle: "Mapping inisial agent ke anggota tim dan aplikasi yang ditangani.",
  },
  "/bot": {
    title: "Telegram Bot",
    subtitle: "Konfigurasi webhook, parser pickup, resolve, dan auto ticketing.",
  },
  "/settings": {
    title: "Settings",
    subtitle: "Atur environment aplikasi, Supabase, dan kebutuhan integrasi.",
  },
};

const emptyOverview = {
  summary: {
    totalTickets: 0,
    openTickets: 0,
    resolvedToday: 0,
    slaHitRate: 0,
    avgResponseMinutes: 0,
  },
  charts: {
    byProject: [],
    bySolver: [],
  },
};

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const meta = pageMeta[location.pathname] || pageMeta["/"];
  const [user, setUser] = useState(() => {
    const stored = sessionStorage.getItem("itsm-user");
    return stored ? JSON.parse(stored) : null;
  });
  const [overview, setOverview] = useState(emptyOverview);
  const [tickets, setTickets] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    setAuthReady(true);
  }, []);

  useEffect(() => {
    if (!user || !authReady) return;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const [overviewData, ticketData, groupData] = await Promise.all([
          api.getOverview(),
          api.getTickets(),
          api.getGroups(),
        ]);
        setOverview(overviewData);
        setTickets(ticketData);
        setGroups(groupData);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [authReady, user]);

  const handleLogin = useCallback(async (payload) => {
    if (payload.type === "request") {
      const response = await api.login({
        identifier: payload.identifier,
        password: payload.password,
      });
      sessionStorage.setItem("itsm-user", JSON.stringify(response));
      setUser(response);
      navigate("/", { replace: true });
      return response;
    }

    throw new Error("Mode login tidak dikenali.");
  }, [navigate]);

  function handleLogout() {
    sessionStorage.removeItem("itsm-user");
    setUser(null);
    navigate("/login", { replace: true });
  }

  async function handleCreateTicket(payload) {
    const created = await api.createTicket(payload);
    setTickets((prev) => [created, ...prev]);
  }

  if (!authReady) {
    return <AuthLoadingScreen />;
  }

  if (!user) {
    return (
      <Suspense fallback={<AuthLoadingScreen />}>
        <LoginPage onLogin={handleLogin} />
      </Suspense>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="content-shell">
        <Header title={meta.title} subtitle={meta.subtitle} />
        <button className="logout-chip" type="button" onClick={handleLogout}>
          Logout {user.username || user.email}
        </button>

        {error ? <div className="alert">{error}</div> : null}
        {loading ? <AppDataSkeleton /> : null}

        {!loading && (
          <Suspense fallback={<AppPageLoader />}>
            <Routes>
              <Route path="/" element={<DashboardPage overview={overview} tickets={tickets} />} />
              <Route path="/tickets" element={<TicketsPage groups={groups} tickets={tickets} onCreateTicket={handleCreateTicket} />} />
              <Route path="/analytics" element={<AnalyticsPage overview={overview} groups={groups} />} />
              <Route
                path="/team"
                element={
                  <StaticPage
                    title="Tim dan Inisial"
                    description="Mapping contoh: Krisna = krd, Heri Hermawan = hh, agar parser resolve bisa akurat."
                  >
                    <p>Gunakan tabel `team_members` di Supabase untuk menyimpan nama lengkap, email, username Telegram, dan inisial agent.</p>
                    <p>Ketika ada pesan seperti <strong>`MIT -krd`</strong>, backend akan menangkap `krd` lalu mencocokkan ke anggota tim.</p>
                  </StaticPage>
                }
              />
              <Route
                path="/bot"
                element={
                  <StaticPage
                    title="Telegram Bot"
                    description="Bot listener phase 1 membaca grup, pickup, resolve, dan statistik operasional."
                  >
                    <p>Bot backend telah disiapkan untuk Telegraf, MongoDB, Google Sheets, AI classification, dan SLA alert job.</p>
                    <p>Langkah berikutnya tinggal mengisi env MongoDB, OpenAI, Google Sheets, dan whitelist grup produksi.</p>
                  </StaticPage>
                }
              />
              <Route
                path="/settings"
                element={
                  <StaticPage
                    title="Konfigurasi"
                    description="Isi `.env` untuk menghubungkan React, Express, Supabase, Telegram bot, MongoDB, dan OpenAI."
                  >
                    <p>Frontend memakai `VITE_API_BASE_URL` dan Supabase URL hanya untuk kebutuhan client tertentu.</p>
                    <p>Backend memakai `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `MONGODB_URI`, `OPENAI_API_KEY`, dan kredensial Google Sheets.</p>
                  </StaticPage>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        )}
      </main>
    </div>
  );
}

export default App;
