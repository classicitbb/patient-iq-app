import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Building2, Plus, Eye, Lock, LogOut, RefreshCw, ChevronDown, ChevronRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import {
  getDevTenants,
  getTenantDetails,
  updateTenantDetails,
  updateTenantUser,
  resetUserPin,
  resetUserPassword,
  createDevTenant,
  emulateTenant,
  getEmulationLog,
  type DevTenant,
  type DevTenantDetails,
  type DevUser,
  type EmulationLogEntry,
} from "@/lib/admin.functions";
import { changeAdminPassword } from "@/lib/auth.functions";

const DEV_TOKEN_KEY = "patient_iq_dev_token";
const DEV_USER_KEY = "patient_iq_dev_user";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({ meta: [{ title: "Host Admin Console" }] }),
});

type Section = "tenants" | "create" | "emulation-log" | "security";
type ToastState = { msg: string; type: "success" | "error" } | null;
type ConfirmState = { msg: string; onConfirm: () => void } | null;
type CreateForm = {
  accountCode: string; name: string; address: string;
  adminEmail: string; csrEmail: string; adminPin: string; csrPin: string;
};

// ─── Main Page ────────────────────────────────────────────────────────────────

function AdminPage() {
  const navigate = useNavigate();
  const { user, token, isAuthenticated, isHydrated, logout, setSession } = useAuth();

  const [section, setSection] = useState<Section>("tenants");
  const [tenants, setTenants] = useState<DevTenant[]>([]);
  const [logRows, setLogRows] = useState<EmulationLogEntry[]>([]);
  const [tenantsLoading, setTenantsLoading] = useState(true);
  const [logLoading, setLogLoading] = useState(true);
  const [tenantsError, setTenantsError] = useState("");
  const [logError, setLogError] = useState("");
  const [toast, setToast] = useState<ToastState>(null);
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [isEmulating, setIsEmulating] = useState(false);

  const fetchTenantsFn = useServerFn(getDevTenants);
  const fetchLogFn = useServerFn(getEmulationLog);
  const fetchDetailsFn = useServerFn(getTenantDetails);
  const saveTenantFn = useServerFn(updateTenantDetails);
  const saveUserFn = useServerFn(updateTenantUser);
  const resetPinFn = useServerFn(resetUserPin);
  const resetPwFn = useServerFn(resetUserPassword);
  const emulateFn = useServerFn(emulateTenant);
  const createTenantFn = useServerFn(createDevTenant);
  const changePwFn = useServerFn(changeAdminPassword);

  useEffect(() => {
    setIsEmulating(!!localStorage.getItem(DEV_TOKEN_KEY));
  }, []);

  function showToast(msg: string, type: NonNullable<ToastState>["type"] = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }

  async function loadTenants() {
    if (!token) return;
    setTenantsLoading(true);
    setTenantsError("");
    try {
      setTenants(await fetchTenantsFn({ data: { token } }));
    } catch (e) {
      setTenantsError(e instanceof Error ? e.message : "Failed to load tenants");
    } finally {
      setTenantsLoading(false);
    }
  }

  async function loadLog() {
    if (!token) return;
    setLogLoading(true);
    setLogError("");
    try {
      setLogRows(await fetchLogFn({ data: { token } }));
    } catch (e) {
      setLogError(e instanceof Error ? e.message : "Failed to load emulation log");
    } finally {
      setLogLoading(false);
    }
  }

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated) { navigate({ to: "/login", search: { redirect: "/admin" } }); return; }
    if (user?.role !== "dev" && user?.role !== "admin") { navigate({ to: "/" }); return; }
    loadTenants();
    loadLog();
  }, [isHydrated, isAuthenticated, token]);

  async function handleEmulate(t: DevTenant) {
    if (!token) return;
    setConfirm({
      msg: `Emulate "${t.name}"? You'll have full admin access to this tenant.`,
      onConfirm: async () => {
        setConfirm(null);
        try {
          const res = await emulateFn({ data: { token, tenantId: t.id } });
          localStorage.setItem(DEV_TOKEN_KEY, token);
          localStorage.setItem(DEV_USER_KEY, localStorage.getItem("patient_iq_user") ?? "null");
          setSession(res);
          window.location.reload();
        } catch (e) {
          showToast(e instanceof Error ? e.message : "Emulation failed", "error");
        }
      },
    });
  }

  async function handleCreateTenant(form: CreateForm): Promise<boolean> {
    if (!token) return false;
    try {
      await createTenantFn({ data: { token, ...form } });
      showToast(`Tenant "${form.name}" created`);
      await loadTenants();
      return true;
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Create failed", "error");
      return false;
    }
  }

  async function handleChangePassword(current: string, next: string): Promise<boolean> {
    if (!token) return false;
    try {
      await changePwFn({ data: { token, currentPassword: current, newPassword: next } });
      showToast("Password updated");
      return true;
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Password update failed", "error");
      return false;
    }
  }

  function handleExitEmulation() {
    const devToken = localStorage.getItem(DEV_TOKEN_KEY);
    const devUserJson = localStorage.getItem(DEV_USER_KEY);
    if (!devToken) return;
    try {
      const devUser = devUserJson ? JSON.parse(devUserJson) : null;
      localStorage.removeItem(DEV_TOKEN_KEY);
      localStorage.removeItem(DEV_USER_KEY);
      if (devUser) {
        setSession({ token: devToken, user: devUser, tenant: null });
      } else {
        const payload = JSON.parse(atob(devToken.split(".")[1]));
        setSession({
          token: devToken,
          user: { userId: payload.userId, role: payload.role, tenantId: payload.tenantId ?? null, displayName: payload.displayName ?? "Admin", email: "" },
          tenant: null,
        });
      }
      window.location.reload();
    } catch {
      localStorage.removeItem(DEV_TOKEN_KEY);
      localStorage.removeItem(DEV_USER_KEY);
      logout();
      navigate({ to: "/login" });
    }
  }

  const emulatingTenantName = user?.displayName?.startsWith("[Emulating] ")
    ? user.displayName.slice(12)
    : "";

  if (!isHydrated || !isAuthenticated) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f172a", color: "#64748b", fontSize: 14 }}>
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {isEmulating && (
        <div className="fixed top-0 left-0 right-0 z-[2000] bg-amber-400 text-stone-900 flex items-center justify-between px-4 py-2 text-[13px] font-bold shadow-lg">
          <span>🟡 Emulating: <strong>{emulatingTenantName || "Tenant"}</strong></span>
          <button type="button" onClick={handleExitEmulation} className="bg-black/15 rounded-md px-3 py-[5px] text-[12px] font-bold cursor-pointer hover:bg-black/25 transition-colors">
            Exit Emulation
          </button>
        </div>
      )}

      <header className={`bg-gradient-to-br from-slate-800 to-slate-900 border-b border-slate-700 px-6 py-4 flex items-center justify-between flex-shrink-0${isEmulating ? " mt-10" : ""}`}>
        <div className="flex items-center gap-3">
          <span className="text-xl">🛠</span>
          <div>
            <h1 className="text-[19px] font-extrabold text-slate-50">Admin Console</h1>
            <p className="text-[12px] text-slate-500 mt-0.5">Patient Smart App — Tenant Management</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[12px] text-slate-400 hidden sm:block">{user?.displayName}</span>
          <span className="bg-blue-700 text-white rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.08em]">ADMIN</span>
          <button type="button" onClick={() => { logout(); navigate({ to: "/login" }); }} className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-[12px] font-medium transition-colors ml-2">
            <LogOut size={14} />
            <span className="hidden sm:block">Sign out</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <aside className="w-52 flex-shrink-0 bg-slate-800/40 border-r border-slate-700 flex flex-col py-4 overflow-y-auto">
          <nav className="flex-1 space-y-0.5 px-2">
            <NavItem icon={<Building2 size={15} />} label="Tenants" badge={tenants.length || undefined} active={section === "tenants"} onClick={() => setSection("tenants")} />
            <NavItem icon={<Plus size={15} />} label="Create Tenant" active={section === "create"} onClick={() => setSection("create")} />
            <NavItem icon={<Eye size={15} />} label="Emulation Log" badge={logRows.length || undefined} active={section === "emulation-log"} onClick={() => setSection("emulation-log")} />
            <NavItem icon={<Lock size={15} />} label="Security" active={section === "security"} onClick={() => setSection("security")} />
          </nav>
          <div className="px-4 mt-4 pt-4 border-t border-slate-700 space-y-1">
            <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold mb-2">Overview</p>
            <p className="text-[11px] text-slate-400"><span className="text-slate-500">Total:</span> {tenants.length} tenant{tenants.length !== 1 ? "s" : ""}</p>
            <p className="text-[11px] text-slate-400"><span className="text-slate-500">Active:</span> {tenants.filter((t) => t.status === "active").length}</p>
            <p className="text-[11px] text-slate-400"><span className="text-slate-500">Suspended:</span> {tenants.filter((t) => t.status === "suspended").length}</p>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-5 pb-20">
          {section === "tenants" && (
            <TenantsSection
              tenants={tenants}
              loading={tenantsLoading}
              error={tenantsError}
              token={token ?? ""}
              onRefresh={loadTenants}
              onEmulate={handleEmulate}
              fetchDetailsFn={fetchDetailsFn}
              saveTenantFn={saveTenantFn}
              saveUserFn={saveUserFn}
              resetPinFn={resetPinFn}
              resetPwFn={resetPwFn}
              onTenantUpdated={loadTenants}
              showToast={showToast}
              setConfirm={setConfirm}
            />
          )}
          {section === "create" && <CreateTenantSection onSubmit={handleCreateTenant} />}
          {section === "emulation-log" && <EmulationLogSection rows={logRows} loading={logLoading} error={logError} onRefresh={loadLog} />}
          {section === "security" && <SecuritySection onChangePassword={handleChangePassword} />}
        </main>
      </div>

      {/* MD3 Snackbar */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 3000,
          display: "inline-flex", alignItems: "center", gap: 12,
          minWidth: 288, maxWidth: 480,
          padding: "14px 20px",
          borderRadius: 4,
          background: toast.type === "success" ? "#1a3a2a" : "#3a1a1a",
          color: toast.type === "success" ? "#a7f3d0" : "#fca5a5",
          fontSize: 14, fontWeight: 500,
          boxShadow: "0 3px 5px -1px rgba(0,0,0,.4), 0 6px 10px rgba(0,0,0,.3), 0 1px 18px rgba(0,0,0,.25)",
          borderLeft: `3px solid ${toast.type === "success" ? "#34d399" : "#f87171"}`,
        }}>
          <span style={{ fontSize: 16 }}>{toast.type === "success" ? "✓" : "✕"}</span>
          {toast.msg}
        </div>
      )}

      {confirm && (
        <ConfirmDialog message={confirm.msg} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ─── Sidebar NavItem ──────────────────────────────────────────────────────────

function NavItem({ icon, label, badge, active, onClick }: {
  icon: React.ReactNode; label: string; badge?: number; active: boolean; onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all border ${active ? "bg-blue-700/20 text-blue-300 border-blue-700/40" : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/40 border-transparent"}`}>
      {icon}
      <span className="flex-1 text-left">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${active ? "bg-blue-700/40 text-blue-300" : "bg-slate-700 text-slate-400"}`}>{badge}</span>
      )}
    </button>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    active: "bg-emerald-900 text-emerald-100",
    suspended: "bg-amber-800 text-amber-100",
    disabled: "bg-red-900 text-red-100",
  };
  return (
    <span className={`${cls[status] ?? "bg-slate-700 text-slate-300"} rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap`}>
      {status}
    </span>
  );
}

// ─── Tenants Section (accordion table) ───────────────────────────────────────

type SaveTenantFn = ReturnType<typeof useServerFn<typeof import("@/lib/admin.functions").updateTenantDetails>>;
type SaveUserFn = ReturnType<typeof useServerFn<typeof import("@/lib/admin.functions").updateTenantUser>>;
type ResetPinFn = ReturnType<typeof useServerFn<typeof import("@/lib/admin.functions").resetUserPin>>;
type ResetPwFn = ReturnType<typeof useServerFn<typeof import("@/lib/admin.functions").resetUserPassword>>;
type FetchDetailsFn = ReturnType<typeof useServerFn<typeof import("@/lib/admin.functions").getTenantDetails>>;

function TenantsSection({
  tenants, loading, error, token, onRefresh, onEmulate,
  fetchDetailsFn, saveTenantFn, saveUserFn, resetPinFn, resetPwFn,
  onTenantUpdated, showToast, setConfirm,
}: {
  tenants: DevTenant[];
  loading: boolean;
  error: string;
  token: string;
  onRefresh: () => void;
  onEmulate: (t: DevTenant) => void;
  fetchDetailsFn: FetchDetailsFn;
  saveTenantFn: SaveTenantFn;
  saveUserFn: SaveUserFn;
  resetPinFn: ResetPinFn;
  resetPwFn: ResetPwFn;
  onTenantUpdated: () => void;
  showToast: (msg: string, type?: "success" | "error") => void;
  setConfirm: (c: ConfirmState) => void;
}) {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [detailsCache, setDetailsCache] = useState<Map<number, DevTenantDetails>>(new Map());
  const [detailsLoading, setDetailsLoading] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const filtered = tenants.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.account_code.toLowerCase().includes(search.toLowerCase()),
  );

  async function toggleRow(t: DevTenant) {
    if (expandedId === t.id) { setExpandedId(null); return; }
    setExpandedId(t.id);
    if (!detailsCache.has(t.id)) {
      setDetailsLoading(t.id);
      try {
        const details = await fetchDetailsFn({ data: { token, tenantId: t.id } });
        setDetailsCache((prev) => new Map(prev).set(t.id, details));
      } catch (e) {
        showToast(e instanceof Error ? e.message : "Failed to load tenant details", "error");
        setExpandedId(null);
      } finally {
        setDetailsLoading(null);
      }
    }
  }

  async function refreshDetails(tenantId: number) {
    try {
      const details = await fetchDetailsFn({ data: { token, tenantId } });
      setDetailsCache((prev) => new Map(prev).set(tenantId, details));
      onTenantUpdated();
    } catch {
      // silent
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-[13px] font-bold text-slate-400 uppercase tracking-[0.07em]">Tenants</h2>
          <p className="text-[11px] text-slate-500 mt-0.5">{tenants.length} registered clinic{tenants.length !== 1 ? "s" : ""}</p>
        </div>
        <button type="button" onClick={onRefresh} disabled={loading} className="flex items-center gap-1.5 bg-slate-700 border border-slate-600 text-slate-300 rounded-lg px-3 py-1.5 text-[11px] font-semibold hover:bg-slate-600 hover:text-white transition-all disabled:opacity-50">
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {tenants.length > 4 && (
        <input type="text" placeholder="Filter tenants..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-3 py-2 text-[13px] outline-none mb-3 placeholder:text-slate-600 focus:border-blue-500 transition-colors" />
      )}

      {loading ? (
        <div className="text-slate-500 text-center py-12 text-[13px]">Loading...</div>
      ) : error ? (
        <div className="text-red-400 text-center py-8 text-[13px]">{error}</div>
      ) : tenants.length === 0 ? (
        <div className="text-slate-500 text-center py-12 text-[13px]">No tenants yet. Create one.</div>
      ) : (
        <div className="border border-slate-700 rounded-[16px] overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[1fr_140px_90px_70px_60px_32px] gap-3 px-4 py-2 bg-slate-800 border-b border-slate-700">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tenant</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Account Code</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Sessions</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Users</span>
            <span />
          </div>

          {filtered.map((t, i) => {
            const isExpanded = expandedId === t.id;
            const isLast = i === filtered.length - 1;
            const details = detailsCache.get(t.id);
            const isLoadingDetails = detailsLoading === t.id;

            return (
              <div key={t.id} className={isLast ? "" : "border-b border-slate-700/60"}>
                {/* Row */}
                <button
                  type="button"
                  onClick={() => toggleRow(t)}
                  className={`w-full grid grid-cols-[1fr_140px_90px_70px_60px_32px] gap-3 px-4 py-3 text-left transition-colors ${isExpanded ? "bg-slate-700/30" : "bg-slate-800/20 hover:bg-slate-700/20"}`}
                >
                  <div>
                    <div className="text-[13px] font-semibold text-slate-100">{t.name}</div>
                    {t.address && <div className="text-[11px] text-slate-500 mt-0.5 truncate">{t.address}</div>}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono self-center">{t.account_code}</div>
                  <div className="self-center"><StatusBadge status={t.status} /></div>
                  <div className="text-[12px] text-slate-400 text-right self-center">{t.session_count}</div>
                  <div className="text-[12px] text-slate-400 text-right self-center">{t.user_count}</div>
                  <div className="self-center flex justify-center text-slate-500">
                    {isLoadingDetails
                      ? <RefreshCw size={13} className="animate-spin" />
                      : isExpanded
                        ? <ChevronDown size={15} className="text-blue-400" />
                        : <ChevronRight size={15} />}
                  </div>
                </button>

                {/* Accordion panel */}
                {isExpanded && (
                  <div className="border-t border-slate-700/60 bg-slate-900/40 px-5 py-5">
                    {isLoadingDetails || !details ? (
                      <div className="text-slate-500 text-center py-6 text-[13px]">Loading details...</div>
                    ) : (
                      <TenantEditPanel
                        details={details}
                        token={token}
                        saveTenantFn={saveTenantFn}
                        saveUserFn={saveUserFn}
                        resetPinFn={resetPinFn}
                        resetPwFn={resetPwFn}
                        onEmulate={() => onEmulate(t)}
                        onSaved={() => refreshDetails(t.id)}
                        showToast={showToast}
                        setConfirm={setConfirm}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Tenant Edit Panel ────────────────────────────────────────────────────────

function TenantEditPanel({
  details, token, saveTenantFn, saveUserFn, resetPinFn, resetPwFn,
  onEmulate, onSaved, showToast, setConfirm,
}: {
  details: DevTenantDetails;
  token: string;
  saveTenantFn: SaveTenantFn;
  saveUserFn: SaveUserFn;
  resetPinFn: ResetPinFn;
  resetPwFn: ResetPwFn;
  onEmulate: () => void;
  onSaved: () => void;
  showToast: (msg: string, type?: "success" | "error") => void;
  setConfirm: (c: ConfirmState) => void;
}) {
  const [form, setForm] = useState({
    accountCode: details.account_code,
    name: details.name,
    address: details.address,
    status: details.status as "active" | "suspended" | "disabled",
    logoUrl: details.logo_url,
    primaryColor: details.primary_color,
    accentColor: details.accent_color,
    welcomeMsg: details.welcome_msg,
  });
  const [saving, setSaving] = useState(false);

  function setField<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.accountCode.trim() || !form.name.trim()) {
      showToast("Account code and name are required", "error");
      return;
    }
    setSaving(true);
    try {
      await saveTenantFn({ data: { token, tenantId: details.id, ...form } });
      showToast(`${form.name} saved`);
      onSaved();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  }

  const inp = "w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-md px-3 py-2 text-[13px] outline-none placeholder:text-slate-600 focus:border-blue-500 transition-colors";
  const lbl = "block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1";

  return (
    <form onSubmit={handleSave}>
      {/* Tenant fields – 2-col grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 mb-4">
        <div>
          <label className={lbl}>Account Code</label>
          <input className={inp} type="text" value={form.accountCode} onChange={(e) => setField("accountCode", e.target.value)} />
        </div>
        <div>
          <label className={lbl}>Store Name</label>
          <input className={inp} type="text" value={form.name} onChange={(e) => setField("name", e.target.value)} />
        </div>
        <div>
          <label className={lbl}>Address</label>
          <input className={inp} type="text" value={form.address} onChange={(e) => setField("address", e.target.value)} placeholder="Optional" />
        </div>
        <div>
          <label className={lbl}>Status</label>
          <select
            className={`${inp} cursor-pointer`}
            value={form.status}
            onChange={(e) => setField("status", e.target.value as typeof form.status)}
          >
            <option value="active">active</option>
            <option value="suspended">suspended</option>
            <option value="disabled">disabled</option>
          </select>
        </div>
        <div>
          <label className={lbl}>Logo URL</label>
          <input className={inp} type="text" value={form.logoUrl} onChange={(e) => setField("logoUrl", e.target.value)} placeholder="https://..." />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={lbl}>Brand Color</label>
            <div className="flex gap-2 items-center">
              <input type="color" value={/^#[0-9a-fA-F]{6}$/i.test(form.primaryColor) ? form.primaryColor : "#003087"} onChange={(e) => setField("primaryColor", e.target.value)} className="h-9 w-10 rounded border border-slate-700 bg-slate-800 cursor-pointer p-0.5 flex-shrink-0" />
              <input className={`${inp} flex-1`} type="text" value={form.primaryColor} onChange={(e) => setField("primaryColor", e.target.value)} placeholder="#003087" />
            </div>
          </div>
          <div>
            <label className={lbl}>Accent Color</label>
            <div className="flex gap-2 items-center">
              <input type="color" value={/^#[0-9a-fA-F]{6}$/i.test(form.accentColor) ? form.accentColor : "#CC0000"} onChange={(e) => setField("accentColor", e.target.value)} className="h-9 w-10 rounded border border-slate-700 bg-slate-800 cursor-pointer p-0.5 flex-shrink-0" />
              <input className={`${inp} flex-1`} type="text" value={form.accentColor} onChange={(e) => setField("accentColor", e.target.value)} placeholder="#CC0000" />
            </div>
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className={lbl}>Welcome Message</label>
          <textarea
            className={`${inp} resize-y min-h-[72px]`}
            value={form.welcomeMsg}
            onChange={(e) => setField("welcomeMsg", e.target.value)}
            placeholder="Shown to patients at the start of intake..."
          />
        </div>
      </div>

      {/* Action row */}
      <div className="flex items-center gap-2 mb-6">
        <button type="submit" disabled={saving} className="bg-blue-700 text-white rounded-md px-4 py-2 text-[12px] font-bold hover:bg-blue-600 transition-colors disabled:opacity-50">
          {saving ? "Saving..." : "Save Changes"}
        </button>
        <button type="button" onClick={() => { setConfirm({ msg: `Emulate "${details.name}"? You'll have full admin access.`, onConfirm: onEmulate }); }} className="bg-slate-700 border border-slate-600 text-slate-300 rounded-md px-4 py-2 text-[12px] font-semibold hover:bg-slate-600 hover:text-white transition-all">
          Emulate
        </button>
      </div>

      {/* Users table */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Users</span>
          <span className="text-[10px] text-slate-600">({details.users.length})</span>
        </div>
        <div className="border border-slate-700 rounded-[10px] overflow-hidden">
          {details.users.length === 0 ? (
            <p className="text-slate-500 text-[12px] text-center py-4">No users for this tenant.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[12px] border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-800 border-b border-slate-700">
                    {["Username", "Display Name", "Email", "Role", "Active", "Reset PIN", "Reset Password", ""].map((h) => (
                      <th key={h} className="text-left px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {details.users.map((u, i) => (
                    <UserEditRow
                      key={u.id}
                      user={u}
                      tenantId={details.id}
                      token={token}
                      isLast={i === details.users.length - 1}
                      saveUserFn={saveUserFn}
                      resetPinFn={resetPinFn}
                      resetPwFn={resetPwFn}
                      showToast={showToast}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}

// ─── User Edit Row ────────────────────────────────────────────────────────────

function UserEditRow({
  user, tenantId, token, isLast,
  saveUserFn, resetPinFn, resetPwFn, showToast,
}: {
  user: DevUser;
  tenantId: number;
  token: string;
  isLast: boolean;
  saveUserFn: SaveUserFn;
  resetPinFn: ResetPinFn;
  resetPwFn: ResetPwFn;
  showToast: (msg: string, type?: "success" | "error") => void;
}) {
  const [form, setForm] = useState({
    username: user.username,
    display_name: user.display_name,
    email: user.email,
    role: user.role as "admin" | "csr",
    is_active: user.is_active,
  });
  const [pin, setPin] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [savingPin, setSavingPin] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const cellCls = `px-3 py-2.5 ${isLast ? "" : "border-b border-slate-700/50"}`;
  const inp = "bg-slate-800 border border-slate-700 text-slate-100 rounded px-2 py-1.5 text-[12px] outline-none w-full placeholder:text-slate-600 focus:border-blue-500 transition-colors";

  async function handleSaveUser() {
    if (!form.username.trim() || !form.email.trim()) {
      showToast("Username and email are required", "error");
      return;
    }
    setSaving(true);
    try {
      await saveUserFn({ data: { token, userId: user.id, tenantId, username: form.username, displayName: form.display_name, email: form.email, role: form.role, isActive: form.is_active } });
      showToast(`${form.display_name || form.username} saved`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleResetPin() {
    if (!/^\d{4}$/.test(pin)) { showToast("PIN must be exactly 4 digits", "error"); return; }
    setSavingPin(true);
    try {
      await resetPinFn({ data: { token, userId: user.id, tenantId, pin } });
      showToast("PIN reset");
      setPin("");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "PIN reset failed", "error");
    } finally {
      setSavingPin(false);
    }
  }

  async function handleResetPassword() {
    if (password.length < 8) { showToast("Password must be at least 8 characters", "error"); return; }
    setSavingPw(true);
    try {
      await resetPwFn({ data: { token, userId: user.id, tenantId, password } });
      showToast("Password reset");
      setPassword("");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Password reset failed", "error");
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <tr className="bg-slate-800/20 hover:bg-slate-800/40 transition-colors">
      <td className={cellCls}>
        <input className={inp} value={form.username} onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))} />
      </td>
      <td className={cellCls}>
        <input className={inp} value={form.display_name} onChange={(e) => setForm((p) => ({ ...p, display_name: e.target.value }))} placeholder="—" />
      </td>
      <td className={cellCls}>
        <input className={inp} type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
      </td>
      <td className={cellCls}>
        <select className={`${inp} cursor-pointer`} value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value as "admin" | "csr" }))}>
          <option value="admin">admin</option>
          <option value="csr">csr</option>
        </select>
      </td>
      <td className={`${cellCls} text-center`}>
        <input type="checkbox" checked={form.is_active} onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))} className="w-4 h-4 accent-blue-600 cursor-pointer" />
      </td>
      <td className={cellCls}>
        <div className="flex gap-1">
          <input className={`${inp} w-20`} type="text" inputMode="numeric" maxLength={4} placeholder="4 digits" value={pin} onChange={(e) => setPin(e.target.value)} />
          <button type="button" onClick={handleResetPin} disabled={savingPin} className="bg-slate-700 border border-slate-600 text-slate-300 rounded px-2 py-1.5 text-[11px] font-semibold hover:bg-slate-600 hover:text-white transition-all whitespace-nowrap disabled:opacity-50">
            {savingPin ? "..." : "Save PIN"}
          </button>
        </div>
      </td>
      <td className={cellCls}>
        <div className="flex gap-1">
          <input className={`${inp} w-28`} type="password" placeholder="8+ chars" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" onClick={handleResetPassword} disabled={savingPw} className="bg-slate-700 border border-slate-600 text-slate-300 rounded px-2 py-1.5 text-[11px] font-semibold hover:bg-slate-600 hover:text-white transition-all whitespace-nowrap disabled:opacity-50">
            {savingPw ? "..." : "Save Password"}
          </button>
        </div>
      </td>
      <td className={cellCls}>
        <button type="button" onClick={handleSaveUser} disabled={saving} className="bg-blue-700 text-white rounded px-3 py-1.5 text-[11px] font-bold hover:bg-blue-600 transition-colors whitespace-nowrap disabled:opacity-50">
          {saving ? "..." : "Save User"}
        </button>
      </td>
    </tr>
  );
}

// ─── Create Tenant Section ────────────────────────────────────────────────────

function CreateTenantSection({ onSubmit }: { onSubmit: (form: CreateForm) => Promise<boolean> }) {
  const [form, setForm] = useState<CreateForm>({ accountCode: "", name: "", address: "", adminEmail: "", csrEmail: "", adminPin: "", csrPin: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function field(k: keyof CreateForm) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm((p) => ({ ...p, [k]: e.target.value }));
  }

  function validate(): string {
    const { accountCode, name, adminEmail, csrEmail, adminPin, csrPin } = form;
    if (!accountCode || !name || !adminEmail || !csrEmail || !adminPin || !csrPin) return "Fill in all required fields.";
    if (!adminEmail.includes("@") || !csrEmail.includes("@")) return "Enter valid email addresses.";
    if (!/^\d{4}$/.test(adminPin) || !/^\d{4}$/.test(csrPin)) return "PINs must be exactly 4 digits.";
    return "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError("");
    setLoading(true);
    const ok = await onSubmit(form);
    setLoading(false);
    if (ok) {
      setSuccess(true);
      setForm({ accountCode: "", name: "", address: "", adminEmail: "", csrEmail: "", adminPin: "", csrPin: "" });
      setTimeout(() => setSuccess(false), 5000);
    }
  }

  const inp = "w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-[11px] py-[9px] text-[13px] outline-none mb-2 placeholder:text-slate-600 focus:border-blue-500 transition-colors";
  const lbl = "block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 mt-3";

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-[13px] font-bold text-slate-400 uppercase tracking-[0.07em]">Create New Tenant</h2>
        <p className="text-[11px] text-slate-500 mt-0.5">Onboard a new optical clinic</p>
      </div>
      <div className="bg-slate-800 border border-slate-700 rounded-[16px] px-5 py-5 max-w-lg">
        {success && <div className="mb-4 bg-emerald-900/50 border border-emerald-700 text-emerald-200 rounded-lg px-3 py-2.5 text-[13px]">✓ Tenant created successfully!</div>}
        {error && <div className="mb-4 bg-red-900/30 border border-red-800 text-red-300 rounded-lg px-3 py-2.5 text-[13px]">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label className={lbl}>Account Code</label>
          <input className={inp} type="text" placeholder="e.g. downtown-vision-1" value={form.accountCode} onChange={field("accountCode")} />
          <label className={lbl}>Clinic Name</label>
          <input className={inp} type="text" placeholder="e.g. Downtown Vision Care" value={form.name} onChange={field("name")} />
          <label className={lbl}>Address <span className="text-slate-600 normal-case font-normal">(optional)</span></label>
          <input className={inp} type="text" placeholder="Store address" value={form.address} onChange={field("address")} />
          <label className={lbl}>Admin Email</label>
          <input className={inp} type="email" placeholder="admin@clinic.com" value={form.adminEmail} onChange={field("adminEmail")} />
          <label className={lbl}>CSR Email</label>
          <input className={inp} type="email" placeholder="csr@clinic.com" value={form.csrEmail} onChange={field("csrEmail")} />
          <label className={lbl}>PINs</label>
          <div className="grid grid-cols-2 gap-2">
            <input className={`${inp} mb-0`} type="text" inputMode="numeric" maxLength={4} placeholder="Admin PIN (4 digits)" value={form.adminPin} onChange={field("adminPin")} />
            <input className={`${inp} mb-0`} type="text" inputMode="numeric" maxLength={4} placeholder="CSR PIN (4 digits)" value={form.csrPin} onChange={field("csrPin")} />
          </div>
          <div className="mt-4">
            <button type="submit" disabled={loading} className="w-full bg-blue-700 text-white rounded-lg px-[18px] py-2.5 text-[13px] font-bold hover:bg-blue-600 transition-colors disabled:opacity-50">
              {loading ? "Creating..." : "+ Create Tenant"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Emulation Log Section ────────────────────────────────────────────────────

function EmulationLogSection({ rows, loading, error, onRefresh }: {
  rows: EmulationLogEntry[]; loading: boolean; error: string; onRefresh: () => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-[13px] font-bold text-slate-400 uppercase tracking-[0.07em]">Emulation Log</h2>
          <p className="text-[11px] text-slate-500 mt-0.5">Last 100 emulation sessions</p>
        </div>
        <button type="button" onClick={onRefresh} disabled={loading} className="flex items-center gap-1.5 bg-slate-700 border border-slate-600 text-slate-300 rounded-lg px-3 py-1.5 text-[11px] font-semibold hover:bg-slate-600 hover:text-white transition-all disabled:opacity-50">
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>
      <div className="bg-slate-800 border border-slate-700 rounded-[16px] px-5 py-4 overflow-x-auto">
        {loading ? (
          <div className="text-slate-500 text-center py-8 text-[13px]">Loading...</div>
        ) : error ? (
          <div className="text-red-400 text-center py-4 text-[13px]">{error}</div>
        ) : rows.length === 0 ? (
          <div className="text-slate-500 text-center py-8 text-[13px]">No emulation sessions yet.</div>
        ) : (
          <table className="w-full text-[11px] border-collapse min-w-[500px]">
            <thead>
              <tr className="text-slate-500 border-b border-slate-700">
                {["Dev User", "Tenant", "Started", "Ended"].map((h) => (
                  <th key={h} className="text-left py-2 pr-6 font-semibold tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-slate-800 text-slate-400 hover:text-slate-300 transition-colors">
                  <td className="py-[6px] pr-6 font-medium text-slate-300">{row.dev_username}</td>
                  <td className="pr-6">{row.tenant_name}</td>
                  <td className="pr-6">{new Date(row.started_at * 1000).toLocaleString()}</td>
                  <td>{row.ended_at ? new Date(row.ended_at * 1000).toLocaleTimeString() : <span className="text-amber-400 font-semibold">active</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ─── Security Section ─────────────────────────────────────────────────────────

function SecuritySection({ onChangePassword }: { onChangePassword: (current: string, next: string) => Promise<boolean> }) {
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const inp = "w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-[11px] py-[9px] text-[13px] outline-none mb-2 placeholder:text-slate-600 focus:border-blue-500 transition-colors";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pw.current || !pw.next || !pw.confirm) { setError("All fields are required."); return; }
    if (pw.next !== pw.confirm) { setError("New passwords do not match."); return; }
    if (pw.next.length < 8) { setError("New password must be at least 8 characters."); return; }
    setError("");
    setLoading(true);
    const ok = await onChangePassword(pw.current, pw.next);
    setLoading(false);
    if (ok) { setSuccess(true); setPw({ current: "", next: "", confirm: "" }); setTimeout(() => setSuccess(false), 5000); }
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-[13px] font-bold text-slate-400 uppercase tracking-[0.07em]">Security</h2>
        <p className="text-[11px] text-slate-500 mt-0.5">Update the host admin password</p>
      </div>
      <div className="bg-slate-800 border border-slate-700 rounded-[16px] px-5 py-5 max-w-sm">
        {success && <div className="mb-4 bg-emerald-900/50 border border-emerald-700 text-emerald-200 rounded-lg px-3 py-2.5 text-[13px]">✓ Password updated successfully!</div>}
        {error && <div className="mb-3 text-red-400 text-[0.85rem]">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input className={inp} type="password" placeholder="Current password" value={pw.current} autoComplete="current-password" onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} />
          <input className={inp} type="password" placeholder="New password (min 8 characters)" value={pw.next} autoComplete="new-password" onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} />
          <input className={inp} type="password" placeholder="Confirm new password" value={pw.confirm} autoComplete="new-password" onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} />
          <button type="submit" disabled={loading} className="w-full bg-blue-700 text-white rounded-lg px-[18px] py-2.5 text-[13px] font-bold hover:bg-blue-600 transition-colors disabled:opacity-50 mt-1">
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Confirm Dialog ───────────────────────────────────────────────────────────

function ConfirmDialog({ message, onConfirm, onCancel }: { message: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 4000, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,.72)", backdropFilter: "blur(4px)", padding: "0 16px" }}>
      {/* MD3 dialog shape — 28px radius */}
      <div style={{
        background: "#1e2733",
        borderRadius: 28,
        padding: 24,
        maxWidth: 360, width: "100%",
        boxShadow: "0 11px 15px -7px rgba(0,0,0,.4), 0 24px 38px 3px rgba(0,0,0,.3), 0 9px 46px 8px rgba(0,0,0,.25)",
        border: "1px solid rgba(255,255,255,.08)",
      }}>
        <p style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.6, marginBottom: 24 }}>{message}</p>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              background: "transparent", border: "1px solid rgba(148,163,184,.3)",
              color: "#94a3b8", borderRadius: 20, padding: "8px 20px",
              fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit",
              transition: "background .15s",
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            style={{
              background: "#1d4ed8", border: "none",
              color: "#fff", borderRadius: 20, padding: "8px 20px",
              fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit",
              transition: "background .15s",
            }}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
