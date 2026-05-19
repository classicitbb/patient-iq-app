import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { getSystemStats, type SystemStats } from "@/lib/system.functions";

export const Route = createFileRoute("/system-status")({
  component: SystemStatusPage,
});

function SystemStatusPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => { setHydrated(true); }, []);

  useEffect(() => {
    if (hydrated && !isAuthenticated) navigate({ to: "/login", search: { redirect: "/system-status" } });
  }, [hydrated, isAuthenticated, navigate]);

  const fetchStats = useServerFn(getSystemStats);
  const { data, error, isLoading, refetch, isFetching } = useQuery<SystemStats>({
    queryKey: ["system-stats"],
    queryFn: () => fetchStats(),
    enabled: hydrated && isAuthenticated,
    refetchInterval: 15_000,
  });

  if (!hydrated || !isAuthenticated) return null;

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-container-low)", padding: "32px 16px" }}>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>

        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <div className="md-headline-medium" style={{ color: "var(--color-on-surface)", fontWeight: 400 }}>System Status</div>
          <div style={{ display: "flex", gap: 8 }}>
            <Link to="/debug" className="md-btn md-btn-text" style={{ minHeight: "auto", padding: "4px 8px", fontSize: 13 }}>Debug</Link>
            <Link to="/" className="md-btn md-btn-text" style={{ minHeight: "auto", padding: "4px 8px", fontSize: 13 }}>Home</Link>
          </div>
        </header>

        <div className="md-body-small" style={{ color: "var(--color-on-surface-variant)", marginBottom: 24 }}>
          Signed in as <code style={{ fontFamily: "monospace" }}>{user?.email}</code> ({user?.role}). Auto-refreshes every 15s.
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="md-btn md-btn-tonal"
          style={{ marginBottom: 28 }}
        >
          {isFetching ? "Refreshing…" : "Refresh now"}
        </button>

        {isLoading && (
          <div className="md-body-medium" style={{ color: "var(--color-on-surface-variant)" }}>Loading…</div>
        )}

        {error && (
          <div style={{
            padding: "12px 16px", borderRadius: 4, marginBottom: 16,
            background: "var(--color-error-container)", color: "var(--color-on-error-container)",
            fontSize: 14, fontWeight: 500, borderLeft: "3px solid var(--color-error)",
          }}>
            {(error as Error).message}
          </div>
        )}

        {data && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <OverallCard ok={data.ok} />

            <div className="md-card-elevated" style={{ padding: "20px 24px" }}>
              <div className="md-label-large" style={{ color: "var(--color-on-surface-variant)", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 14 }}>Database</div>
              <KVRow k="connected" v={String(data.db.ok)} ok={data.db.ok} />
              <KVRow k="latency" v={`${data.db.latencyMs} ms`} />
              {data.db.error && <KVRow k="error" v={data.db.error} ok={false} />}
            </div>

            <div className="md-card-elevated" style={{ padding: "20px 24px" }}>
              <div className="md-label-large" style={{ color: "var(--color-on-surface-variant)", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 14 }}>Server Environment</div>
              <KVRow k="JWT_SECRET" v={data.env.hasJwtSecret ? "present" : "MISSING"} ok={data.env.hasJwtSecret} />
              <KVRow k="SERVICE_ROLE" v={data.env.hasServiceRole ? "present" : "MISSING"} ok={data.env.hasServiceRole} />
              <KVRow k="NODE_ENV" v={data.env.nodeEnv} />
              <KVRow k="server time" v={data.time} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function OverallCard({ ok }: { ok: boolean }) {
  return (
    <div style={{
      padding: "20px 24px", borderRadius: 12,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      background: ok ? "var(--color-secondary-container)" : "var(--color-error-container)",
      boxShadow: "0 1px 2px rgba(0,0,0,.18), 0 1px 3px 1px rgba(0,0,0,.10)",
    }}>
      <span className="md-title-medium" style={{ color: ok ? "var(--color-on-secondary-container)" : "var(--color-on-error-container)" }}>
        Overall
      </span>
      <span className="md-label-large" style={{ color: ok ? "var(--color-on-secondary-container)" : "var(--color-on-error-container)" }}>
        {ok ? "● OK" : "● DEGRADED"}
      </span>
    </div>
  );
}

function KVRow({ k, v, ok }: { k: string; v: string; ok?: boolean }) {
  return (
    <div style={{ display: "flex", gap: 24, padding: "7px 0", borderBottom: "1px solid var(--color-outline-variant)" }}>
      <span className="md-body-small" style={{ color: "var(--color-on-surface-variant)", minWidth: 160, fontFamily: "monospace" }}>{k}</span>
      <span className="md-body-small" style={{
        fontFamily: "monospace", wordBreak: "break-all",
        color: ok === false ? "var(--color-error)" : ok === true ? "var(--color-secondary)" : "var(--color-on-surface)",
      }}>{v}</span>
    </div>
  );
}
