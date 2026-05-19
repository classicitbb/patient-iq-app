import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Building2, Plus, Eye, Lock, LogOut, RefreshCw } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import {
  getDevTenants,
  createDevTenant,
  updateTenantStatus,
  emulateTenant,
  getEmulationLog,
  type DevTenant,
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
  accountCode: string;
  name: string;
  address: string;
  adminEmail: string;
  csrEmail: string;
  adminPin: string;
  csrPin: string;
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
  const emulateFn = useServerFn(emulateTenant);
  const updateStatusFn = useServerFn(updateTenantStatus);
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
      const data = await fetchTenantsFn({ data: { token } });
      setTenants(data);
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
      const data = await fetchLogFn({ data: { token } });
      setLogRows(data);
    } catch (e) {
      setLogError(e instanceof Error ? e.message : "Failed to load emulation log");
    } finally {
      setLogLoading(false);
    }
  }

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated) {
      navigate({ to: "/login", search: { redirect: "/admin" } });
      return;
    }
    if (user?.role !== "dev" && user?.role !== "admin") {
      navigate({ to: "/" });
      return;
    }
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

  async function handleStatusChange(t: DevTenant, status: "active" | "suspended") {
    if (!token) return;
    const action = status === "active" ? "Activate" : "Suspend";
    setConfirm({
      msg: `${action} "${t.name}"?`,
      onConfirm: async () => {
        setConfirm(null);
        try {
          await updateStatusFn({ data: { token, tenantId: t.id, status } });
          showToast(`${t.name} ${status === "active" ? "activated" : "suspended"}`);
          await loadTenants();
        } catch (e) {
          showToast(e instanceof Error ? e.message : "Update failed", "error");
        }
      },
    });
  }

  async function handleCreateTenant(form: CreateForm): Promise<boolean> {
    if (!token) return false;
    try {
      await createTenantFn({ data: { token, ...form } });
      showToast(`Tenant "${form.name}" created successfully`);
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
      showToast("Password updated successfully");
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
        const parts = devToken.split(".");
        const payload = JSON.parse(atob(parts[1]));
        setSession({
          token: devToken,
          user: {
            userId: payload.userId,
            role: payload.role,
            tenantId: payload.tenantId ?? null,
            displayName: payload.displayName ?? "Admin",
            email: "",
          },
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
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-500 text-sm">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Emulation banner */}
      {isEmulating && (
        <div className="fixed top-0 left-0 right-0 z-[2000] bg-amber-400 text-stone-900 flex items-center justify-between px-4 py-2 text-[13px] font-bold shadow-lg">
          <span>🟡 Emulating: <strong>{emulatingTenantName || "Tenant"}</strong></span>
          <button
            type="button"
            onClick={handleExitEmulation}
            className="bg-black/15 rounded-md px-3 py-[5px] text-[12px] font-bold cursor-pointer hover:bg-black/25 transition-colors"
          >
            Exit Emulation
          </button>
        </div>
      )}

      {/* Header */}
      <header
        className={`bg-gradient-to-br from-slate-800 to-slate-900 border-b border-slate-700 px-6 py-4 flex items-center justify-between flex-shrink-0${isEmulating ? " mt-10" : ""}`}
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">🛠</span>
          <div>
            <h1 className="text-[19px] font-extrabold text-slate-50">Admin Console</h1>
            <p className="text-[12px] text-slate-500 mt-0.5">Patient Smart App — Tenant Management</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[12px] text-slate-400 hidden sm:block">{user?.displayName}</span>
          <span className="bg-blue-700 text-white rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.08em]">
            ADMIN
          </span>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate({ to: "/login" });
            }}
            className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-[12px] font-medium transition-colors ml-2"
          >
            <LogOut size={14} />
            <span className="hidden sm:block">Sign out</span>
          </button>
        </div>
      </header>

      {/* Body: sidebar + main */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-52 flex-shrink-0 bg-slate-800/40 border-r border-slate-700 flex flex-col py-4 overflow-y-auto">
          <nav className="flex-1 space-y-0.5 px-2">
            <NavItem
              icon={<Building2 size={15} />}
              label="Tenants"
              badge={tenants.length || undefined}
              active={section === "tenants"}
              onClick={() => setSection("tenants")}
            />
            <NavItem
              icon={<Plus size={15} />}
              label="Create Tenant"
              active={section === "create"}
              onClick={() => setSection("create")}
            />
            <NavItem
              icon={<Eye size={15} />}
              label="Emulation Log"
              badge={logRows.length || undefined}
              active={section === "emulation-log"}
              onClick={() => setSection("emulation-log")}
            />
            <NavItem
              icon={<Lock size={15} />}
              label="Security"
              active={section === "security"}
              onClick={() => setSection("security")}
            />
          </nav>
          <div className="px-4 mt-4 pt-4 border-t border-slate-700 space-y-1">
            <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold mb-2">Overview</p>
            <p className="text-[11px] text-slate-400">
              <span className="text-slate-500">Total:</span>{" "}
              {tenants.length} tenant{tenants.length !== 1 ? "s" : ""}
            </p>
            <p className="text-[11px] text-slate-400">
              <span className="text-slate-500">Active:</span>{" "}
              {tenants.filter((t) => t.status === "active").length}
            </p>
            <p className="text-[11px] text-slate-400">
              <span className="text-slate-500">Suspended:</span>{" "}
              {tenants.filter((t) => t.status === "suspended").length}
            </p>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-5 pb-20">
          {section === "tenants" && (
            <TenantsSection
              tenants={tenants}
              loading={tenantsLoading}
              error={tenantsError}
              onRefresh={loadTenants}
              onEmulate={handleEmulate}
              onStatusChange={handleStatusChange}
            />
          )}
          {section === "create" && (
            <CreateTenantSection onSubmit={handleCreateTenant} />
          )}
          {section === "emulation-log" && (
            <EmulationLogSection
              rows={logRows}
              loading={logLoading}
              error={logError}
              onRefresh={loadLog}
            />
          )}
          {section === "security" && (
            <SecuritySection onChangePassword={handleChangePassword} />
          )}
        </main>
      </div>

      {/* Toast notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[3000] px-4 py-3 rounded-xl text-sm font-semibold shadow-2xl border transition-all ${
            toast.type === "success"
              ? "bg-emerald-800 text-emerald-100 border-emerald-700"
              : "bg-red-900 text-red-100 border-red-800"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Confirm dialog */}
      {confirm && (
        <ConfirmDialog
          message={confirm.msg}
          onConfirm={confirm.onConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}

// ─── Sidebar NavItem ──────────────────────────────────────────────────────────

function NavItem({
  icon,
  label,
  badge,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  badge?: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all border ${
        active
          ? "bg-blue-700/20 text-blue-300 border-blue-700/40"
          : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/40 border-transparent"
      }`}
    >
      {icon}
      <span className="flex-1 text-left">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span
          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
            active ? "bg-blue-700/40 text-blue-300" : "bg-slate-700 text-slate-400"
          }`}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

// ─── Tenants Section ──────────────────────────────────────────────────────────

function TenantsSection({
  tenants,
  loading,
  error,
  onRefresh,
  onEmulate,
  onStatusChange,
}: {
  tenants: DevTenant[];
  loading: boolean;
  error: string;
  onRefresh: () => void;
  onEmulate: (t: DevTenant) => void;
  onStatusChange: (t: DevTenant, status: "active" | "suspended") => void;
}) {
  const [search, setSearch] = useState("");

  const filtered = tenants.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.account_code.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-[13px] font-bold text-slate-400 uppercase tracking-[0.07em]">
            Tenants
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {tenants.length} registered clinic{tenants.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-1.5 bg-slate-700 border border-slate-600 text-slate-300 rounded-lg px-3 py-1.5 text-[11px] font-semibold hover:bg-slate-600 hover:text-white transition-all disabled:opacity-50"
        >
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Search */}
      {tenants.length > 3 && (
        <input
          type="text"
          placeholder="Search tenants..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-3 py-2 text-[13px] outline-none mb-3 placeholder:text-slate-600 focus:border-blue-500 transition-colors"
        />
      )}

      <div className="bg-slate-800 border border-slate-700 rounded-[20px] px-4 py-4">
        {loading ? (
          <div className="text-slate-500 text-center py-10 text-[13px]">Loading...</div>
        ) : error ? (
          <div className="text-red-400 text-center py-6 text-[13px]">{error}</div>
        ) : tenants.length === 0 ? (
          <div className="text-slate-500 text-center py-10 text-[13px]">
            No tenants yet. Create one below.
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-slate-500 text-center py-6 text-[13px]">
            No tenants match "{search}".
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((t) => (
              <TenantRow
                key={t.id}
                tenant={t}
                onEmulate={() => onEmulate(t)}
                onStatusChange={() =>
                  onStatusChange(t, t.status === "active" ? "suspended" : "active")
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Tenant Row ───────────────────────────────────────────────────────────────

function TenantRow({
  tenant,
  onEmulate,
  onStatusChange,
}: {
  tenant: DevTenant;
  onEmulate: () => void;
  onStatusChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between bg-slate-900 border border-slate-700 rounded-[10px] px-[13px] py-[11px] hover:border-blue-500/50 transition-colors cursor-default">
      <div className="flex-1 min-w-0 mr-3">
        <div className="text-[14px] font-semibold text-slate-100 truncate">{tenant.name}</div>
        <div className="text-[11px] text-slate-500 mt-0.5 truncate">
          {tenant.account_code}
          {tenant.address ? ` · ${tenant.address}` : ""}
          {" · "}
          {tenant.session_count} session{tenant.session_count !== 1 ? "s" : ""}
          {" · "}
          {tenant.user_count} user{tenant.user_count !== 1 ? "s" : ""}
        </div>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <StatusBadge status={tenant.status} />
        <button
          type="button"
          onClick={onEmulate}
          className="bg-blue-700 border border-blue-500 text-white rounded-lg px-2.5 py-[5px] text-[11px] font-semibold hover:bg-blue-600 transition-all whitespace-nowrap"
        >
          Emulate
        </button>
        {tenant.status === "active" ? (
          <button
            type="button"
            onClick={onStatusChange}
            className="bg-red-900 border border-red-800 text-red-300 rounded-lg px-2.5 py-[5px] text-[11px] font-semibold hover:bg-red-800 hover:text-white transition-all whitespace-nowrap"
          >
            Suspend
          </button>
        ) : (
          <button
            type="button"
            onClick={onStatusChange}
            className="bg-slate-700 border border-slate-600 text-slate-300 rounded-lg px-2.5 py-[5px] text-[11px] font-semibold hover:bg-slate-600 hover:text-white transition-all whitespace-nowrap"
          >
            Activate
          </button>
        )}
      </div>
    </div>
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
    <span
      className={`${cls[status] ?? "bg-slate-700 text-slate-300"} rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap`}
    >
      {status}
    </span>
  );
}

// ─── Create Tenant Section ────────────────────────────────────────────────────

function CreateTenantSection({ onSubmit }: { onSubmit: (form: CreateForm) => Promise<boolean> }) {
  const [form, setForm] = useState<CreateForm>({
    accountCode: "",
    name: "",
    address: "",
    adminEmail: "",
    csrEmail: "",
    adminPin: "",
    csrPin: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function field(key: keyof CreateForm) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
  }

  function validate(): string {
    const { accountCode, name, adminEmail, csrEmail, adminPin, csrPin } = form;
    if (!accountCode || !name || !adminEmail || !csrEmail || !adminPin || !csrPin)
      return "Fill in all required fields.";
    if (!adminEmail.includes("@") || !csrEmail.includes("@"))
      return "Enter valid email addresses.";
    if (!/^\d{4}$/.test(adminPin) || !/^\d{4}$/.test(csrPin))
      return "PINs must be exactly 4 digits.";
    return "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setLoading(true);
    const ok = await onSubmit(form);
    setLoading(false);
    if (ok) {
      setSuccess(true);
      setForm({
        accountCode: "",
        name: "",
        address: "",
        adminEmail: "",
        csrEmail: "",
        adminPin: "",
        csrPin: "",
      });
      setTimeout(() => setSuccess(false), 5000);
    }
  }

  const inputCls =
    "w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-[11px] py-[9px] text-[13px] outline-none mb-2 placeholder:text-slate-600 focus:border-blue-500 transition-colors";

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-[13px] font-bold text-slate-400 uppercase tracking-[0.07em]">
          Create New Tenant
        </h2>
        <p className="text-[11px] text-slate-500 mt-0.5">Onboard a new optical clinic</p>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-[20px] px-5 py-5 max-w-lg">
        {success && (
          <div className="mb-4 bg-emerald-900/50 border border-emerald-700 text-emerald-200 rounded-lg px-3 py-2.5 text-[13px]">
            ✓ Tenant created successfully!
          </div>
        )}
        {error && (
          <div className="mb-4 bg-red-900/30 border border-red-800 text-red-300 rounded-lg px-3 py-2.5 text-[13px]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
            Account Details
          </label>
          <input
            className={inputCls}
            type="text"
            placeholder="Account code (e.g. downtown-vision-1)"
            value={form.accountCode}
            onChange={field("accountCode")}
          />
          <input
            className={inputCls}
            type="text"
            placeholder="Clinic name (e.g. Downtown Vision Care)"
            value={form.name}
            onChange={field("name")}
          />
          <input
            className={inputCls}
            type="text"
            placeholder="Store address (optional)"
            value={form.address}
            onChange={field("address")}
          />

          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5 mt-3">
            Staff Logins
          </label>
          <input
            className={inputCls}
            type="email"
            placeholder="Admin email"
            value={form.adminEmail}
            onChange={field("adminEmail")}
          />
          <input
            className={inputCls}
            type="email"
            placeholder="CSR email"
            value={form.csrEmail}
            onChange={field("csrEmail")}
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              className={`${inputCls} mb-0`}
              type="text"
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              placeholder="Admin PIN (4 digits)"
              value={form.adminPin}
              onChange={field("adminPin")}
            />
            <input
              className={`${inputCls} mb-0`}
              type="text"
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              placeholder="CSR PIN (4 digits)"
              value={form.csrPin}
              onChange={field("csrPin")}
            />
          </div>

          <div className="mt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-700 text-white rounded-lg px-[18px] py-2.5 text-[13px] font-bold hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {loading ? "Creating..." : "+ Create Tenant"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Emulation Log Section ────────────────────────────────────────────────────

function EmulationLogSection({
  rows,
  loading,
  error,
  onRefresh,
}: {
  rows: EmulationLogEntry[];
  loading: boolean;
  error: string;
  onRefresh: () => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-[13px] font-bold text-slate-400 uppercase tracking-[0.07em]">
            Emulation Log
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">Last 100 emulation sessions</p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-1.5 bg-slate-700 border border-slate-600 text-slate-300 rounded-lg px-3 py-1.5 text-[11px] font-semibold hover:bg-slate-600 hover:text-white transition-all disabled:opacity-50"
        >
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-[20px] px-5 py-4 overflow-x-auto">
        {loading ? (
          <div className="text-slate-500 text-center py-8 text-[13px]">Loading...</div>
        ) : error ? (
          <div className="text-red-400 text-center py-4 text-[13px]">{error}</div>
        ) : rows.length === 0 ? (
          <div className="text-slate-500 text-center py-8 text-[13px]">
            No emulation sessions yet.
          </div>
        ) : (
          <table className="w-full text-[11px] border-collapse min-w-[500px]">
            <thead>
              <tr className="text-slate-500 border-b border-slate-700">
                <th className="text-left py-2 pr-4 font-semibold tracking-wide">Dev User</th>
                <th className="text-left py-2 pr-4 font-semibold tracking-wide">Tenant</th>
                <th className="text-left py-2 pr-4 font-semibold tracking-wide">Started</th>
                <th className="text-left py-2 font-semibold tracking-wide">Ended</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-slate-800 text-slate-400 hover:text-slate-300 transition-colors"
                >
                  <td className="py-[6px] pr-4 font-medium text-slate-300">{row.dev_username}</td>
                  <td className="pr-4">{row.tenant_name}</td>
                  <td className="pr-4">{new Date(row.started_at * 1000).toLocaleString()}</td>
                  <td>
                    {row.ended_at ? (
                      new Date(row.ended_at * 1000).toLocaleTimeString()
                    ) : (
                      <span className="text-amber-400 font-semibold">active</span>
                    )}
                  </td>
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

function SecuritySection({
  onChangePassword,
}: {
  onChangePassword: (current: string, next: string) => Promise<boolean>;
}) {
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const inputCls =
    "w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-[11px] py-[9px] text-[13px] outline-none mb-2 placeholder:text-slate-600 focus:border-blue-500 transition-colors";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pw.current || !pw.next || !pw.confirm) {
      setError("All fields are required.");
      return;
    }
    if (pw.next !== pw.confirm) {
      setError("New passwords do not match.");
      return;
    }
    if (pw.next.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    setError("");
    setLoading(true);
    const ok = await onChangePassword(pw.current, pw.next);
    setLoading(false);
    if (ok) {
      setSuccess(true);
      setPw({ current: "", next: "", confirm: "" });
      setTimeout(() => setSuccess(false), 5000);
    }
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-[13px] font-bold text-slate-400 uppercase tracking-[0.07em]">
          Security
        </h2>
        <p className="text-[11px] text-slate-500 mt-0.5">Update the host admin password</p>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-[20px] px-5 py-5 max-w-sm">
        {success && (
          <div className="mb-4 bg-emerald-900/50 border border-emerald-700 text-emerald-200 rounded-lg px-3 py-2.5 text-[13px]">
            ✓ Password updated successfully!
          </div>
        )}
        {error && (
          <div className="mb-3 text-red-400 text-[0.85rem]">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <input
            className={inputCls}
            type="password"
            placeholder="Current password"
            value={pw.current}
            autoComplete="current-password"
            onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))}
          />
          <input
            className={inputCls}
            type="password"
            placeholder="New password (min 8 characters)"
            value={pw.next}
            autoComplete="new-password"
            onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))}
          />
          <input
            className={inputCls}
            type="password"
            placeholder="Confirm new password"
            value={pw.confirm}
            autoComplete="new-password"
            onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-700 text-white rounded-lg px-[18px] py-2.5 text-[13px] font-bold hover:bg-blue-600 transition-colors disabled:opacity-50 mt-1"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Confirm Dialog ───────────────────────────────────────────────────────────

function ConfirmDialog({
  message,
  onConfirm,
  onCancel,
}: {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[4000] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div className="bg-slate-800 border border-slate-700 rounded-[20px] p-6 max-w-sm w-full shadow-2xl">
        <p className="text-[14px] text-slate-200 leading-relaxed mb-6">{message}</p>
        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="bg-slate-700 border border-slate-600 text-slate-300 rounded-lg px-4 py-2 text-[12px] font-semibold hover:bg-slate-600 hover:text-white transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="bg-blue-700 text-white rounded-lg px-4 py-2 text-[12px] font-semibold hover:bg-blue-600 transition-all"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
