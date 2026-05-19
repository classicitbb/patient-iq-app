import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { getAdminDashboard, type AdminDashboard, type AdminSession } from "@/lib/admin.functions";
import { changeAdminPassword } from "@/lib/auth.functions";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

type Tab = "overview" | "opportunities" | "coaching" | "patients" | "csr" | "focus" | "setup";

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "opportunities", label: "Opportunities" },
  { id: "coaching", label: "Coaching" },
  { id: "patients", label: "Patients" },
  { id: "csr", label: "CSR" },
  { id: "focus", label: "Focus" },
  { id: "setup", label: "Setup" },
];

function AdminPage() {
  const navigate = useNavigate();
  const { token, user, tenant, isAuthenticated, isHydrated, logout } = useAuth();
  const dashboardFn = useServerFn(getAdminDashboard);
  const isAdmin = user?.role === "admin" || user?.role === "dev";
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [showDeleted, setShowDeleted] = useState(false);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated || !isAdmin) {
      navigate({ to: "/login", search: { redirect: "/admin" } });
    }
  }, [isHydrated, isAuthenticated, isAdmin, navigate]);

  const dashboard = useQuery({
    queryKey: ["admin-dashboard", token, date, showDeleted],
    enabled: !!token && !!isAdmin,
    queryFn: () => dashboardFn({ data: { token: token!, date, includeDeleted: showDeleted } }),
  });

  const storeName = tenant?.name || (user?.role === "dev" ? "All Stores" : "PriceSmart Optical");
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const intakeUrl = tenant?.accountCode
    ? `${origin}/intake/${tenant.accountCode}`
    : `${origin}/intake/{store-code}`;

  if (!isHydrated || !isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-500">
        Loading...
      </div>
    );
  }

  const data = dashboard.data;

  return (
    <div id="admin-view" className="min-h-screen bg-slate-100 px-4 py-4 pb-20">
      <header className="mb-4 flex items-center justify-between rounded-2xl bg-gradient-to-br from-slate-950 to-blue-800 px-5 py-4 text-white">
        <div>
          <div className="mb-1 text-sm font-semibold opacity-80">Patient IQ</div>
          <h1 className="text-xl font-extrabold">Admin Dashboard</h1>
          <p className="mt-1 text-xs text-white/60">{storeName} - Today's Overview</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="rounded-full bg-red-500 px-3 py-1 text-xs font-bold">ADMIN</span>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-white/80"
          >
            Sign Out
          </button>
        </div>
      </header>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <nav className="flex flex-1 gap-1 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? "border-blue-700 bg-blue-700 text-white"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
        />
      </div>

      {dashboard.isError && (
        <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Could not load dashboard data.
        </div>
      )}

      {dashboard.isLoading && (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">Loading dashboard...</div>
      )}

      {data && activeTab === "overview" && <OverviewPanel data={data.overview} />}
      {data && activeTab === "opportunities" && <OpportunitiesPanel sessions={data.sessions} />}
      {data && activeTab === "coaching" && <CoachingPanel sessions={data.sessions} />}
      {data && activeTab === "patients" && (
        <PatientsPanel sessions={data.sessions} showDeleted={showDeleted} onShowDeleted={setShowDeleted} />
      )}
      {data && activeTab === "csr" && <CsrPanel rows={data.csrPerformance} />}
      {data && activeTab === "focus" && <FocusPanel focus={data.focus} sessions={data.sessions} />}
      {activeTab === "setup" && (
        <SetupPanel
          token={token}
          tenant={tenant}
          intakeUrl={intakeUrl}
          userEmail={user.email}
          userRole={user.role}
        />
      )}
    </div>
  );
}

function OverviewPanel({ data }: { data: AdminDashboard["overview"] }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <StatCard value={data.patientsToday} label="Patients Today" />
      <StatCard value={`${data.conversionRate}%`} label="Conversion Rate" />
      <StatCard value={`$${data.revenueToday.toFixed(0)}`} label="Revenue Today" />
      <StatCard value={`${data.avgReadiness}%`} label="Avg Readiness" />
    </div>
  );
}

function StatCard({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="mb-1 text-3xl font-extrabold text-blue-800">{value}</div>
      <div className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</div>
    </div>
  );
}

function OpportunitiesPanel({ sessions }: { sessions: AdminSession[] }) {
  const opportunities = sessions
    .filter((session) => !session.deletedAt && !session.csrAssessment && session.score.purchaseReadiness >= 60)
    .sort((a, b) => b.score.purchaseReadiness - a.score.purchaseReadiness);

  return (
    <SectionCard title="Top Opportunities">
      {opportunities.length ? (
        <div className="space-y-3">
          {opportunities.map((session) => (
            <RecommendationCard key={session.id} session={session} />
          ))}
        </div>
      ) : (
        <EmptyState label="All high-readiness patients assessed." />
      )}
    </SectionCard>
  );
}

function CoachingPanel({ sessions }: { sessions: AdminSession[] }) {
  const assessed = sessions.filter((session) => session.csrAssessment?.outcome);
  const sold = assessed.filter((session) => session.csrAssessment?.outcome === "purchased");
  const noSales = assessed.filter((session) => session.csrAssessment?.outcome === "no-sale");
  const blueLight = sessions.filter((session) => session.score.lensFlags.includes("blue-light"));
  const urgent = sessions.filter((session) => session.score.urgency === "high");
  const tips = [
    noSales.length > sold.length && {
      title: "Objection Handling Needed",
      body: "More no-sales than sales today. Focus on value-building before quoting price.",
    },
    blueLight.length > 1 && {
      title: "Blue Light Opportunity",
      body: "Multiple high-screen-time patients today. Lead with the blue light conversation.",
    },
    urgent.length > 1 && {
      title: "High Urgency Patients",
      body: "Several patients are overdue. Emphasize how much vision changes over time.",
    },
  ].filter(Boolean) as Array<{ title: string; body: string }>;

  if (!tips.length) {
    tips.push({ title: "Strong Start Today", body: "Keep focusing on lens upsells and clear next steps." });
  }

  return (
    <SectionCard title="Coaching Insights">
      <div className="space-y-3">
        {tips.map((tip) => (
          <div key={tip.title} className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-900">
            <strong className="block">{tip.title}</strong>
            {tip.body}
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function PatientsPanel(props: {
  sessions: AdminSession[];
  showDeleted: boolean;
  onShowDeleted: (value: boolean) => void;
}) {
  return (
    <div className="space-y-3">
      <SectionCard>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-500">
          <input
            type="checkbox"
            checked={props.showDeleted}
            onChange={(event) => props.onShowDeleted(event.target.checked)}
          />
          Show deleted records
        </label>
      </SectionCard>
      {props.sessions.length ? (
        props.sessions.map((session) => <PatientCard key={session.id} session={session} />)
      ) : (
        <SectionCard>
          <EmptyState label="No patients yet today." />
        </SectionCard>
      )}
    </div>
  );
}

function CsrPanel({ rows }: { rows: Array<{ name: string; interactions: number; sold: number; revenue: number; convRate: number }> }) {
  return (
    <SectionCard title="CSR Scoreboard">
      {rows.length ? (
        <div className="divide-y divide-slate-100">
          {rows.map((row) => (
            <div key={row.name} className="flex items-center gap-3 py-3">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-blue-700 text-xs font-bold text-white">
                {row.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="text-sm font-semibold">{row.name}</div>
                <div className="text-xs text-slate-400">
                  {row.interactions} patients - {row.sold} sold - ${row.revenue.toFixed(0)}
                </div>
              </div>
              <span className="ml-auto rounded-lg bg-emerald-50 px-3 py-1 text-sm font-extrabold text-emerald-700">
                {row.convRate}%
              </span>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState label="No CSR assessments yet today." />
      )}
    </SectionCard>
  );
}

function FocusPanel({ focus, sessions }: { focus: AdminDashboard["focus"]; sessions: AdminSession[] }) {
  const active = sessions.filter((session) => !session.deletedAt);
  const lensRows = [
    { label: "Blue Light Filter", count: active.filter((s) => s.score.lensFlags.includes("blue-light")).length },
    { label: "Progressive Lenses", count: active.filter((s) => s.score.lensFlags.includes("progressive check")).length },
    { label: "Transitions", count: active.filter((s) => s.score.lensFlags.includes("transitions")).length },
  ].filter((row) => row.count > 0);

  return (
    <div className="space-y-3">
      <SectionCard title="Conversion Focus Areas">
        <div className="space-y-3">
          <FocusBar label="Blue Light Lens Upsell" value={focus.blueLight} color="#6366f1" />
          <FocusBar label="Progressive Lens Check" value={focus.progressive} color="#8b5cf6" />
          <FocusBar label="Premium/Luxury Budget" value={focus.premiumBudget} color="#10b981" />
          <FocusBar label="High Urgency" value={focus.highUrgency} color="#f59e0b" />
          <FocusBar label="Backup Pair Opportunity" value={focus.backupPair} color="#3b82f6" />
          <FocusBar label="New Patient Conversions" value={focus.newPatient} color="#ef4444" />
        </div>
      </SectionCard>
      <SectionCard title="Lens Upsell Pipeline">
        {lensRows.length ? (
          <div className="space-y-2">
            {lensRows.map((row) => (
              <div key={row.label} className="rounded-xl bg-blue-50 p-4 text-sm text-blue-900">
                <strong>{row.label}: </strong>
                {row.count} patient{row.count === 1 ? "" : "s"}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState label="No lens opportunities flagged yet today." />
        )}
      </SectionCard>
    </div>
  );
}

function SetupPanel(props: {
  token: string | null;
  tenant: ReturnType<typeof useAuth>["tenant"];
  intakeUrl: string;
  userEmail: string;
  userRole: string;
}) {
  const changePassword = useServerFn(changeAdminPassword);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=10&data=${encodeURIComponent(props.intakeUrl)}`;
  const passwordHelp = useMemo(() => {
    if (!form.newPassword) return "Use at least 8 characters.";
    if (form.newPassword.length < 8) return "Password must be at least 8 characters.";
    if (form.confirmPassword && form.newPassword !== form.confirmPassword) return "Passwords do not match.";
    return "Password is ready to save.";
  }, [form]);

  async function copyUrl() {
    await navigator.clipboard.writeText(props.intakeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handleChangePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    if (!props.token) {
      setStatus({ kind: "error", message: "Please sign in again." });
      return;
    }
    if (form.newPassword.length < 8) {
      setStatus({ kind: "error", message: "New password must be at least 8 characters." });
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setStatus({ kind: "error", message: "New passwords do not match." });
      return;
    }
    setSaving(true);
    try {
      await changePassword({
        data: {
          token: props.token,
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        },
      });
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setStatus({ kind: "success", message: "Admin password updated." });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not update password.";
      setStatus({
        kind: "error",
        message: message === "Invalid credentials" ? "Current password is incorrect." : message,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <SectionCard title="Store Identity">
        <div className="space-y-3">
          <ReadOnlyField label="Store Name" value={props.tenant?.name || "All Stores"} />
          <ReadOnlyField label="Store Address" value={props.tenant?.address || "Not set"} />
          <ReadOnlyField label="Welcome Message" value={props.tenant?.welcomeMsg || "Not set"} />
          <div className="grid grid-cols-2 gap-3">
            <ColorSwatch label="Brand Color" value={props.tenant?.primaryColor || "#003087"} />
            <ColorSwatch label="Accent Color" value={props.tenant?.accentColor || "#CC0000"} />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Your Store Link">
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3">
          <div className="break-all text-sm font-semibold text-blue-800">{props.intakeUrl}</div>
          <button
            type="button"
            onClick={copyUrl}
            className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <div className="mt-4 text-center">
          <img src={qrSrc} alt="QR Code" className="mx-auto rounded-xl border-4 border-white shadow-sm" />
          <div className="mt-2 text-xs text-slate-500">Scan to complete the patient intake form.</div>
        </div>
      </SectionCard>

      <SectionCard title="Admin Access">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Role</dt>
            <dd className="font-semibold uppercase">{props.userRole}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Email</dt>
            <dd className="font-semibold">{props.userEmail || "Not set"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Session</dt>
            <dd className="font-semibold text-emerald-700">Active</dd>
          </div>
        </dl>
        <Link to="/" className="mt-4 inline-flex rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold">
          Public Page
        </Link>
      </SectionCard>

      <SectionCard title="Change Admin Password">
        <form onSubmit={handleChangePassword} className="space-y-3">
          {status && (
            <div
              className={`rounded-lg border px-3 py-2 text-sm ${
                status.kind === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {status.message}
            </div>
          )}
          <PasswordField
            label="Current password"
            value={form.currentPassword}
            autoComplete="current-password"
            onChange={(value) => setForm((current) => ({ ...current, currentPassword: value }))}
          />
          <PasswordField
            label="New password"
            value={form.newPassword}
            autoComplete="new-password"
            onChange={(value) => setForm((current) => ({ ...current, newPassword: value }))}
          />
          <PasswordField
            label="Confirm new password"
            value={form.confirmPassword}
            autoComplete="new-password"
            onChange={(value) => setForm((current) => ({ ...current, confirmPassword: value }))}
          />
          <p className="text-xs text-slate-500">{passwordHelp}</p>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Update Password"}
          </button>
        </form>
      </SectionCard>
    </div>
  );
}

function PatientCard({ session }: { session: AdminSession }) {
  const readinessClass =
    session.score.purchaseReadiness >= 70
      ? "bg-emerald-50 text-emerald-700"
      : session.score.purchaseReadiness >= 45
        ? "bg-amber-50 text-amber-700"
        : "bg-red-50 text-red-700";
  const name = session.contact.name || (session.isNewPatient ? "New Patient" : "Anonymous");

  return (
    <div className={`rounded-2xl bg-white p-4 shadow-sm ${session.deletedAt ? "opacity-60" : ""}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <div className="font-bold text-slate-800">
            {name}
            {session.isNewPatient ? " - New" : ""}
            {session.deletedAt ? " - Deleted" : ""}
          </div>
          <div className="text-xs text-slate-400">
            {session.contact.phone ? `${session.contact.phone} - ` : ""}
            {new Date(session.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${readinessClass}`}>
          PR {session.score.purchaseReadiness}%
        </span>
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        <Tag>{session.score.frameStyle}</Tag>
        <Tag>{session.score.faceShape}</Tag>
        <Tag>{session.score.budgetTier}</Tag>
        {session.score.urgency === "high" && <Tag tone="urgent">Urgent</Tag>}
        {session.score.lensFlags.map((flag) => (
          <Tag key={flag} tone="lens">{flag}</Tag>
        ))}
      </div>
      <div className="rounded-r-xl border-l-4 border-blue-700 bg-slate-50 px-3 py-2 text-sm text-slate-600">
        <strong className="text-blue-800">Recommendation:</strong> {frameReco(session)}
        <br />
        <strong className="text-blue-800">Lenses:</strong> {lensReco(session).join(", ")}
        {session.csrAssessment?.notes ? (
          <>
            <br />
            <strong className="text-blue-800">CSR:</strong> {session.csrAssessment.notes}
          </>
        ) : null}
      </div>
    </div>
  );
}

function RecommendationCard({ session }: { session: AdminSession }) {
  const name = session.contact.name || (session.isNewPatient ? "New Patient" : "Anonymous");
  return (
    <div className="rounded-r-xl border-l-4 border-blue-700 bg-slate-50 px-3 py-2 text-sm text-slate-600">
      <strong className="block text-blue-800">
        {name} - PR {session.score.purchaseReadiness}% - {session.score.budgetTier} budget
      </strong>
      {frameReco(session)} Lens: {lensReco(session).slice(0, 2).join(", ")}.
    </div>
  );
}

function SectionCard({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm">
      {title && <h2 className="mb-3 text-base font-bold text-slate-800">{title}</h2>}
      {children}
    </section>
  );
}

function EmptyState({ label }: { label: string }) {
  return <div className="py-8 text-center text-sm text-slate-400">{label}</div>;
}

function Tag({ children, tone }: { children: React.ReactNode; tone?: "urgent" | "lens" }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        tone === "urgent"
          ? "bg-amber-50 text-amber-800"
          : tone === "lens"
            ? "bg-violet-50 text-violet-700"
            : "bg-blue-50 text-blue-900"
      }`}
    >
      {children}
    </span>
  );
}

function FocusBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">{label}</div>
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">{value}</div>
    </div>
  );
}

function ColorSwatch({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">{label}</div>
      <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
        <span className="h-5 w-5 rounded" style={{ background: value }} />
        {value}
      </div>
    </div>
  );
}

function PasswordField(props: {
  label: string;
  value: string;
  autoComplete: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{props.label}</label>
      <input
        type="password"
        value={props.value}
        autoComplete={props.autoComplete}
        onChange={(event) => props.onChange(event.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2"
      />
    </div>
  );
}

function frameReco(session: AdminSession): string {
  return `${session.score.frameStyle || "Classic"} frames for a ${session.score.faceShape || "balanced"} face shape.`;
}

function lensReco(session: AdminSession): string[] {
  if (session.score.lensFlags.length) return session.score.lensFlags;
  return session.score.budgetTier === "premium" || session.score.budgetTier === "luxury"
    ? ["premium coatings"]
    : ["standard lens review"];
}
