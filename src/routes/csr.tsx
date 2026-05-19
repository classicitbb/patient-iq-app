import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/csr")({
  component: CsrPage,
});

type Section = "dashboard" | "patients" | "intake" | "settings";

const NAV_ITEMS: { id: Section; emoji: string; label: string }[] = [
  { id: "dashboard", emoji: "🏠", label: "Home" },
  { id: "patients",  emoji: "👥", label: "Patients" },
  { id: "intake",    emoji: "📋", label: "Intake" },
  { id: "settings",  emoji: "⚙️", label: "Settings" },
];

function CsrPage() {
  const navigate = useNavigate();
  const { user, tenant, isAuthenticated, isHydrated, logout } = useAuth();
  const [section, setSection] = useState<Section>("dashboard");

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated) navigate({ to: "/login", search: { redirect: "/csr" } });
  }, [isHydrated, isAuthenticated, navigate]);

  if (!isHydrated || !isAuthenticated) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-surface-container-low)", color: "var(--color-on-surface-variant)" }}>
        Loading…
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "var(--color-surface-container-low)" }}>

      {/* MD3 Navigation Rail */}
      <nav className="md-nav-rail" style={{ justifyContent: "flex-start", paddingTop: 24 }}>
        {/* Logo mark */}
        <div style={{
          width: 40, height: 40, borderRadius: 12, marginBottom: 20,
          background: "linear-gradient(135deg, var(--mktg-navy), var(--mktg-teal))",
          display: "grid", placeItems: "center",
          color: "#fff", fontSize: 12, fontWeight: 900,
        }}>VL</div>

        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            className={`md-nav-rail-item${section === item.id ? " active" : ""}`}
          >
            <span className="md-nav-rail-indicator" style={{ fontSize: 20 }}>{item.emoji}</span>
            <span>{item.label}</span>
          </button>
        ))}

        {/* Sign out at bottom */}
        <div style={{ marginTop: "auto", paddingBottom: 16 }}>
          <button
            type="button"
            onClick={() => { logout(); navigate({ to: "/login" }); }}
            className="md-nav-rail-item"
            title="Sign out"
          >
            <span className="md-nav-rail-indicator" style={{ fontSize: 18 }}>🚪</span>
            <span>Sign out</span>
          </button>
        </div>
      </nav>

      {/* Main content */}
      <main style={{ flex: 1, padding: 32, overflowY: "auto" }}>

        {/* Top bar */}
        <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 32 }}>
          <div>
            <div className="md-headline-medium" style={{ color: "var(--color-on-surface)", fontWeight: 400 }}>
              {section === "dashboard" && "Dashboard"}
              {section === "patients" && "Patients"}
              {section === "intake" && "Intake"}
              {section === "settings" && "Settings"}
            </div>
            <div className="md-body-medium" style={{ color: "var(--color-on-surface-variant)", marginTop: 4 }}>
              {tenant?.name ?? "—"} · {user?.displayName}
            </div>
          </div>
          {tenant?.accountCode && (
            <Link
              to="/intake/$code"
              params={{ code: tenant.accountCode }}
              className="md-btn md-btn-tonal"
              style={{ gap: 8 }}
            >
              <span>📋</span> Open Intake Form
            </Link>
          )}
        </header>

        {section === "dashboard" && (
          <DashboardSection userName={user?.displayName} tenantName={tenant?.name} />
        )}
        {section !== "dashboard" && (
          <ComingSoonCard label={NAV_ITEMS.find((n) => n.id === section)?.label ?? section} />
        )}
      </main>
    </div>
  );
}

function DashboardSection({ userName, tenantName }: { userName?: string; tenantName?: string }) {
  const firstName = userName?.split(" ")[0] ?? "there";

  const statCards = [
    { label: "Today's Visits",   value: "—", sub: "Patients checked in",  emoji: "👤" },
    { label: "Avg Readiness",    value: "—", sub: "Purchase readiness score", emoji: "📊" },
    { label: "Intakes Complete", value: "—", sub: "Forms submitted today", emoji: "✅" },
  ];

  return (
    <div>
      {/* Greeting card */}
      <div className="md-card-tonal" style={{ padding: "24px 28px", marginBottom: 24 }}>
        <div className="md-title-large" style={{ color: "var(--color-on-secondary-container)", fontWeight: 500, marginBottom: 6 }}>
          Good {timeOfDay()}, {firstName}!
        </div>
        <div className="md-body-medium" style={{ color: "var(--color-on-secondary-container)", opacity: 0.82 }}>
          Ready to help today's patients at {tenantName ?? "your clinic"}.
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 28 }}>
        {statCards.map((s) => (
          <div key={s.label} className="md-card-elevated" style={{ padding: "20px 22px" }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.emoji}</div>
            <div className="md-display-small" style={{ color: "var(--color-on-surface)", fontWeight: 600, fontSize: 32 }}>{s.value}</div>
            <div className="md-label-large" style={{ color: "var(--color-on-surface)", marginBottom: 2 }}>{s.label}</div>
            <div className="md-body-small" style={{ color: "var(--color-on-surface-variant)" }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Notice */}
      <div className="md-card-outlined" style={{ padding: "20px 22px", display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ fontSize: 24 }}>🚧</span>
        <div>
          <div className="md-title-small" style={{ color: "var(--color-on-surface)", marginBottom: 2 }}>Session workflow coming soon</div>
          <div className="md-body-small" style={{ color: "var(--color-on-surface-variant)" }}>
            Live patient queue, visit coaching, and score breakdowns are in development.
          </div>
        </div>
      </div>
    </div>
  );
}

function ComingSoonCard({ label }: { label: string }) {
  return (
    <div className="md-card-outlined" style={{ padding: 40, textAlign: "center", maxWidth: 480 }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>🚧</div>
      <div className="md-headline-small" style={{ color: "var(--color-on-surface)", fontWeight: 400, marginBottom: 8 }}>{label}</div>
      <div className="md-body-medium" style={{ color: "var(--color-on-surface-variant)" }}>This section is in development.</div>
    </div>
  );
}

function timeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}
