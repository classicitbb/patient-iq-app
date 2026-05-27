import { jsx, jsxs } from "react/jsx-runtime";
import { useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { c as createSsrRpc, u as useServerFn } from "./createSsrRpc-MbvCcXGj.js";
import { LogOut, Building2, Plus, Eye, Lock, RefreshCw, ChevronDown, ChevronRight } from "lucide-react";
import { u as useAuth } from "./router-BfJe4Q2A.js";
import { a as createServerFn } from "../server.js";
import { z } from "zod";
import { c as changeAdminPassword } from "./auth.functions-DY6qhEg-.js";
import "@tanstack/react-query";
import "@tanstack/react-router-with-query";
import "node:async_hooks";
import "node:stream";
import "seroval";
import "seroval-plugins/web";
import "@tanstack/history";
import "cookie-es";
import "@tanstack/react-router/ssr/server";
createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  includeDeleted: z.boolean().optional().default(false)
}).parse(input)).handler(createSsrRpc("bd91712aa12a864ae43341e860d6d1c64b91b59ae5ce60ea0dbdc10eee9819c1"));
const getDevTenants = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10)
}).parse(input)).handler(createSsrRpc("5fe45f8a908275972f9f4652dc05fb3f3cc0ab8ea84f10ca02a01e4993698fdd"));
const getTenantDetails = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  tenantId: z.number()
}).parse(input)).handler(createSsrRpc("fa6e8945734db5569224d96d06d23c2821ac3f5124ed91a1be0470e14ef7eedd"));
const updateTenantDetails = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  tenantId: z.number(),
  accountCode: z.string().min(1).max(100),
  name: z.string().min(1).max(200),
  address: z.string().default(""),
  status: z.enum(["active", "suspended", "disabled"]),
  logoUrl: z.string().default(""),
  primaryColor: z.string().default("#003087"),
  accentColor: z.string().default("#CC0000"),
  welcomeMsg: z.string().default("")
}).parse(input)).handler(createSsrRpc("da91779a814abd9d509f07235ff7dd975a539d0cd7161b912b1069095e7b58bd"));
const createDevTenant = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  accountCode: z.string().min(1).max(100),
  name: z.string().min(1).max(200),
  address: z.string().optional().default(""),
  adminEmail: z.string().email(),
  csrEmail: z.string().email(),
  adminPin: z.string().regex(/^\d{4}$/),
  csrPin: z.string().regex(/^\d{4}$/)
}).parse(input)).handler(createSsrRpc("be66476e609a7a9d11d6c7020badde0e30e32bab86a98ca60c9e5c2de98cad69"));
createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  tenantId: z.number(),
  status: z.enum(["active", "suspended", "disabled"])
}).parse(input)).handler(createSsrRpc("f4c08ca0cdeb637e70fc83c4cb247f3101cd8d57bf4d429834e5898f80f7a094"));
const updateTenantUser = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  userId: z.number(),
  tenantId: z.number(),
  username: z.string().min(1).max(255),
  displayName: z.string().max(255).default(""),
  email: z.string().email().max(255),
  role: z.enum(["admin", "csr"]),
  isActive: z.boolean()
}).parse(input)).handler(createSsrRpc("584436c2b107e80dec089e9245acefbe7980483596a2d0892f95dfcf4b94fb31"));
const resetUserPin = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  userId: z.number(),
  tenantId: z.number(),
  pin: z.string().regex(/^\d{4}$/)
}).parse(input)).handler(createSsrRpc("80e0e022f8c7a4ba7e1543f04829927225ac27fbb1fdd1e972900498e87163bf"));
const resetUserPassword = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  userId: z.number(),
  tenantId: z.number(),
  password: z.string().min(8).max(255)
}).parse(input)).handler(createSsrRpc("ad94b442b4b58a20ca59ea52c0cf0af5c7ea7f1cb1b349c7ee7cba93b5934138"));
const emulateTenant = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  tenantId: z.number()
}).parse(input)).handler(createSsrRpc("aecf10eac58b7c211bc2ce8cadc4737868e40e5f083d0e73595ef598d42ed692"));
const getEmulationLog = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10)
}).parse(input)).handler(createSsrRpc("3ee49da4d36ab94f79df819c6919c183f12742982f6300ce85776f06864af392"));
const DEV_TOKEN_KEY = "patient_iq_dev_token";
const DEV_USER_KEY = "patient_iq_dev_user";
function AdminPage() {
  const navigate = useNavigate();
  const {
    user,
    token,
    isAuthenticated,
    isHydrated,
    logout,
    setSession
  } = useAuth();
  const [section, setSection] = useState("tenants");
  const [tenants, setTenants] = useState([]);
  const [logRows, setLogRows] = useState([]);
  const [tenantsLoading, setTenantsLoading] = useState(true);
  const [logLoading, setLogLoading] = useState(true);
  const [tenantsError, setTenantsError] = useState("");
  const [logError, setLogError] = useState("");
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);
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
  function showToast(msg, type = "success") {
    setToast({
      msg,
      type
    });
    setTimeout(() => setToast(null), 3500);
  }
  async function loadTenants() {
    if (!token) return;
    setTenantsLoading(true);
    setTenantsError("");
    try {
      setTenants(await fetchTenantsFn({
        data: {
          token
        }
      }));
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
      setLogRows(await fetchLogFn({
        data: {
          token
        }
      }));
    } catch (e) {
      setLogError(e instanceof Error ? e.message : "Failed to load emulation log");
    } finally {
      setLogLoading(false);
    }
  }
  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated) {
      navigate({
        to: "/login",
        search: {
          redirect: "/admin"
        }
      });
      return;
    }
    if (user?.role !== "dev" && user?.role !== "admin") {
      navigate({
        to: "/"
      });
      return;
    }
    loadTenants();
    loadLog();
  }, [isHydrated, isAuthenticated, token]);
  async function handleEmulate(t) {
    if (!token) return;
    setConfirm({
      msg: `Emulate "${t.name}"? You'll have full admin access to this tenant.`,
      onConfirm: async () => {
        setConfirm(null);
        try {
          const res = await emulateFn({
            data: {
              token,
              tenantId: t.id
            }
          });
          localStorage.setItem(DEV_TOKEN_KEY, token);
          localStorage.setItem(DEV_USER_KEY, localStorage.getItem("patient_iq_user") ?? "null");
          setSession(res);
          window.location.reload();
        } catch (e) {
          showToast(e instanceof Error ? e.message : "Emulation failed", "error");
        }
      }
    });
  }
  async function handleCreateTenant(form) {
    if (!token) return false;
    try {
      await createTenantFn({
        data: {
          token,
          ...form
        }
      });
      showToast(`Tenant "${form.name}" created`);
      await loadTenants();
      return true;
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Create failed", "error");
      return false;
    }
  }
  async function handleChangePassword(current, next) {
    if (!token) return false;
    try {
      await changePwFn({
        data: {
          token,
          currentPassword: current,
          newPassword: next
        }
      });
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
        setSession({
          token: devToken,
          user: devUser,
          tenant: null
        });
      } else {
        const payload = JSON.parse(atob(devToken.split(".")[1]));
        setSession({
          token: devToken,
          user: {
            userId: payload.userId,
            role: payload.role,
            tenantId: payload.tenantId ?? null,
            displayName: payload.displayName ?? "Admin",
            email: ""
          },
          tenant: null
        });
      }
      window.location.reload();
    } catch {
      localStorage.removeItem(DEV_TOKEN_KEY);
      localStorage.removeItem(DEV_USER_KEY);
      logout();
      navigate({
        to: "/login"
      });
    }
  }
  const emulatingTenantName = user?.displayName?.startsWith("[Emulating] ") ? user.displayName.slice(12) : "";
  if (!isHydrated || !isAuthenticated) {
    return /* @__PURE__ */ jsx("div", { style: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#0f172a",
      color: "#64748b",
      fontSize: 14
    }, children: "Loading…" });
  }
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-slate-900 flex flex-col", children: [
    isEmulating && /* @__PURE__ */ jsxs("div", { className: "fixed top-0 left-0 right-0 z-[2000] bg-amber-400 text-stone-900 flex items-center justify-between px-4 py-2 text-[13px] font-bold shadow-lg", children: [
      /* @__PURE__ */ jsxs("span", { children: [
        "🟡 Emulating: ",
        /* @__PURE__ */ jsx("strong", { children: emulatingTenantName || "Tenant" })
      ] }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: handleExitEmulation, className: "bg-black/15 rounded-md px-3 py-[5px] text-[12px] font-bold cursor-pointer hover:bg-black/25 transition-colors", children: "Exit Emulation" })
    ] }),
    /* @__PURE__ */ jsxs("header", { className: `bg-gradient-to-br from-slate-800 to-slate-900 border-b border-slate-700 px-6 py-4 flex items-center justify-between flex-shrink-0${isEmulating ? " mt-10" : ""}`, children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsx("span", { className: "text-xl", children: "🛠" }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h1", { className: "text-[19px] font-extrabold text-slate-50", children: "Admin Console" }),
          /* @__PURE__ */ jsx("p", { className: "text-[12px] text-slate-500 mt-0.5", children: "Patient Smart App — Tenant Management" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsx("span", { className: "text-[12px] text-slate-400 hidden sm:block", children: user?.displayName }),
        /* @__PURE__ */ jsx("span", { className: "bg-blue-700 text-white rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.08em]", children: "ADMIN" }),
        /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => {
          logout();
          navigate({
            to: "/login"
          });
        }, className: "flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-[12px] font-medium transition-colors ml-2", children: [
          /* @__PURE__ */ jsx(LogOut, { size: 14 }),
          /* @__PURE__ */ jsx("span", { className: "hidden sm:block", children: "Sign out" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-1 min-h-0 overflow-hidden", children: [
      /* @__PURE__ */ jsxs("aside", { className: "w-52 flex-shrink-0 bg-slate-800/40 border-r border-slate-700 flex flex-col py-4 overflow-y-auto", children: [
        /* @__PURE__ */ jsxs("nav", { className: "flex-1 space-y-0.5 px-2", children: [
          /* @__PURE__ */ jsx(NavItem, { icon: /* @__PURE__ */ jsx(Building2, { size: 15 }), label: "Tenants", badge: tenants.length || void 0, active: section === "tenants", onClick: () => setSection("tenants") }),
          /* @__PURE__ */ jsx(NavItem, { icon: /* @__PURE__ */ jsx(Plus, { size: 15 }), label: "Create Tenant", active: section === "create", onClick: () => setSection("create") }),
          /* @__PURE__ */ jsx(NavItem, { icon: /* @__PURE__ */ jsx(Eye, { size: 15 }), label: "Emulation Log", badge: logRows.length || void 0, active: section === "emulation-log", onClick: () => setSection("emulation-log") }),
          /* @__PURE__ */ jsx(NavItem, { icon: /* @__PURE__ */ jsx(Lock, { size: 15 }), label: "Security", active: section === "security", onClick: () => setSection("security") })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "px-4 mt-4 pt-4 border-t border-slate-700 space-y-1", children: [
          /* @__PURE__ */ jsx("p", { className: "text-[10px] text-slate-600 uppercase tracking-wider font-bold mb-2", children: "Overview" }),
          /* @__PURE__ */ jsxs("p", { className: "text-[11px] text-slate-400", children: [
            /* @__PURE__ */ jsx("span", { className: "text-slate-500", children: "Total:" }),
            " ",
            tenants.length,
            " tenant",
            tenants.length !== 1 ? "s" : ""
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "text-[11px] text-slate-400", children: [
            /* @__PURE__ */ jsx("span", { className: "text-slate-500", children: "Active:" }),
            " ",
            tenants.filter((t) => t.status === "active").length
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "text-[11px] text-slate-400", children: [
            /* @__PURE__ */ jsx("span", { className: "text-slate-500", children: "Suspended:" }),
            " ",
            tenants.filter((t) => t.status === "suspended").length
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("main", { className: "flex-1 overflow-y-auto p-5 pb-20", children: [
        section === "tenants" && /* @__PURE__ */ jsx(TenantsSection, { tenants, loading: tenantsLoading, error: tenantsError, token: token ?? "", onRefresh: loadTenants, onEmulate: handleEmulate, fetchDetailsFn, saveTenantFn, saveUserFn, resetPinFn, resetPwFn, onTenantUpdated: loadTenants, showToast, setConfirm }),
        section === "create" && /* @__PURE__ */ jsx(CreateTenantSection, { onSubmit: handleCreateTenant }),
        section === "emulation-log" && /* @__PURE__ */ jsx(EmulationLogSection, { rows: logRows, loading: logLoading, error: logError, onRefresh: loadLog }),
        section === "security" && /* @__PURE__ */ jsx(SecuritySection, { onChangePassword: handleChangePassword })
      ] })
    ] }),
    toast && /* @__PURE__ */ jsxs("div", { style: {
      position: "fixed",
      bottom: 24,
      right: 24,
      zIndex: 3e3,
      display: "inline-flex",
      alignItems: "center",
      gap: 12,
      minWidth: 288,
      maxWidth: 480,
      padding: "14px 20px",
      borderRadius: 4,
      background: toast.type === "success" ? "#1a3a2a" : "#3a1a1a",
      color: toast.type === "success" ? "#a7f3d0" : "#fca5a5",
      fontSize: 14,
      fontWeight: 500,
      boxShadow: "0 3px 5px -1px rgba(0,0,0,.4), 0 6px 10px rgba(0,0,0,.3), 0 1px 18px rgba(0,0,0,.25)",
      borderLeft: `3px solid ${toast.type === "success" ? "#34d399" : "#f87171"}`
    }, children: [
      /* @__PURE__ */ jsx("span", { style: {
        fontSize: 16
      }, children: toast.type === "success" ? "✓" : "✕" }),
      toast.msg
    ] }),
    confirm && /* @__PURE__ */ jsx(ConfirmDialog, { message: confirm.msg, onConfirm: confirm.onConfirm, onCancel: () => setConfirm(null) })
  ] });
}
function NavItem({
  icon,
  label,
  badge,
  active,
  onClick
}) {
  return /* @__PURE__ */ jsxs("button", { type: "button", onClick, className: `w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all border ${active ? "bg-blue-700/20 text-blue-300 border-blue-700/40" : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/40 border-transparent"}`, children: [
    icon,
    /* @__PURE__ */ jsx("span", { className: "flex-1 text-left", children: label }),
    badge !== void 0 && badge > 0 && /* @__PURE__ */ jsx("span", { className: `text-[10px] font-bold px-1.5 py-0.5 rounded-full ${active ? "bg-blue-700/40 text-blue-300" : "bg-slate-700 text-slate-400"}`, children: badge })
  ] });
}
function StatusBadge({
  status
}) {
  const cls = {
    active: "bg-emerald-900 text-emerald-100",
    suspended: "bg-amber-800 text-amber-100",
    disabled: "bg-red-900 text-red-100"
  };
  return /* @__PURE__ */ jsx("span", { className: `${cls[status] ?? "bg-slate-700 text-slate-300"} rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap`, children: status });
}
function TenantsSection({
  tenants,
  loading,
  error,
  token,
  onRefresh,
  onEmulate,
  fetchDetailsFn,
  saveTenantFn,
  saveUserFn,
  resetPinFn,
  resetPwFn,
  onTenantUpdated,
  showToast,
  setConfirm
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [detailsCache, setDetailsCache] = useState(/* @__PURE__ */ new Map());
  const [detailsLoading, setDetailsLoading] = useState(null);
  const [search, setSearch] = useState("");
  const filtered = tenants.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()) || t.account_code.toLowerCase().includes(search.toLowerCase()));
  async function toggleRow(t) {
    if (expandedId === t.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(t.id);
    if (!detailsCache.has(t.id)) {
      setDetailsLoading(t.id);
      try {
        const details = await fetchDetailsFn({
          data: {
            token,
            tenantId: t.id
          }
        });
        setDetailsCache((prev) => new Map(prev).set(t.id, details));
      } catch (e) {
        showToast(e instanceof Error ? e.message : "Failed to load tenant details", "error");
        setExpandedId(null);
      } finally {
        setDetailsLoading(null);
      }
    }
  }
  async function refreshDetails(tenantId) {
    try {
      const details = await fetchDetailsFn({
        data: {
          token,
          tenantId
        }
      });
      setDetailsCache((prev) => new Map(prev).set(tenantId, details));
      onTenantUpdated();
    } catch {
    }
  }
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-4", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h2", { className: "text-[13px] font-bold text-slate-400 uppercase tracking-[0.07em]", children: "Tenants" }),
        /* @__PURE__ */ jsxs("p", { className: "text-[11px] text-slate-500 mt-0.5", children: [
          tenants.length,
          " registered clinic",
          tenants.length !== 1 ? "s" : ""
        ] })
      ] }),
      /* @__PURE__ */ jsxs("button", { type: "button", onClick: onRefresh, disabled: loading, className: "flex items-center gap-1.5 bg-slate-700 border border-slate-600 text-slate-300 rounded-lg px-3 py-1.5 text-[11px] font-semibold hover:bg-slate-600 hover:text-white transition-all disabled:opacity-50", children: [
        /* @__PURE__ */ jsx(RefreshCw, { size: 12, className: loading ? "animate-spin" : "" }),
        "Refresh"
      ] })
    ] }),
    tenants.length > 4 && /* @__PURE__ */ jsx("input", { type: "text", placeholder: "Filter tenants...", value: search, onChange: (e) => setSearch(e.target.value), className: "w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-3 py-2 text-[13px] outline-none mb-3 placeholder:text-slate-600 focus:border-blue-500 transition-colors" }),
    loading ? /* @__PURE__ */ jsx("div", { className: "text-slate-500 text-center py-12 text-[13px]", children: "Loading..." }) : error ? /* @__PURE__ */ jsx("div", { className: "text-red-400 text-center py-8 text-[13px]", children: error }) : tenants.length === 0 ? /* @__PURE__ */ jsx("div", { className: "text-slate-500 text-center py-12 text-[13px]", children: "No tenants yet. Create one." }) : /* @__PURE__ */ jsxs("div", { className: "border border-slate-700 rounded-[16px] overflow-hidden", children: [
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[1fr_140px_90px_70px_60px_32px] gap-3 px-4 py-2 bg-slate-800 border-b border-slate-700", children: [
        /* @__PURE__ */ jsx("span", { className: "text-[10px] font-bold text-slate-500 uppercase tracking-wider", children: "Tenant" }),
        /* @__PURE__ */ jsx("span", { className: "text-[10px] font-bold text-slate-500 uppercase tracking-wider", children: "Account Code" }),
        /* @__PURE__ */ jsx("span", { className: "text-[10px] font-bold text-slate-500 uppercase tracking-wider", children: "Status" }),
        /* @__PURE__ */ jsx("span", { className: "text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right", children: "Sessions" }),
        /* @__PURE__ */ jsx("span", { className: "text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right", children: "Users" }),
        /* @__PURE__ */ jsx("span", {})
      ] }),
      filtered.map((t, i) => {
        const isExpanded = expandedId === t.id;
        const isLast = i === filtered.length - 1;
        const details = detailsCache.get(t.id);
        const isLoadingDetails = detailsLoading === t.id;
        return /* @__PURE__ */ jsxs("div", { className: isLast ? "" : "border-b border-slate-700/60", children: [
          /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => toggleRow(t), className: `w-full grid grid-cols-[1fr_140px_90px_70px_60px_32px] gap-3 px-4 py-3 text-left transition-colors ${isExpanded ? "bg-slate-700/30" : "bg-slate-800/20 hover:bg-slate-700/20"}`, children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { className: "text-[13px] font-semibold text-slate-100", children: t.name }),
              t.address && /* @__PURE__ */ jsx("div", { className: "text-[11px] text-slate-500 mt-0.5 truncate", children: t.address })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "text-[11px] text-slate-400 font-mono self-center", children: t.account_code }),
            /* @__PURE__ */ jsx("div", { className: "self-center", children: /* @__PURE__ */ jsx(StatusBadge, { status: t.status }) }),
            /* @__PURE__ */ jsx("div", { className: "text-[12px] text-slate-400 text-right self-center", children: t.session_count }),
            /* @__PURE__ */ jsx("div", { className: "text-[12px] text-slate-400 text-right self-center", children: t.user_count }),
            /* @__PURE__ */ jsx("div", { className: "self-center flex justify-center text-slate-500", children: isLoadingDetails ? /* @__PURE__ */ jsx(RefreshCw, { size: 13, className: "animate-spin" }) : isExpanded ? /* @__PURE__ */ jsx(ChevronDown, { size: 15, className: "text-blue-400" }) : /* @__PURE__ */ jsx(ChevronRight, { size: 15 }) })
          ] }),
          isExpanded && /* @__PURE__ */ jsx("div", { className: "border-t border-slate-700/60 bg-slate-900/40 px-5 py-5", children: isLoadingDetails || !details ? /* @__PURE__ */ jsx("div", { className: "text-slate-500 text-center py-6 text-[13px]", children: "Loading details..." }) : /* @__PURE__ */ jsx(TenantEditPanel, { details, token, saveTenantFn, saveUserFn, resetPinFn, resetPwFn, onEmulate: () => onEmulate(t), onSaved: () => refreshDetails(t.id), showToast, setConfirm }) })
        ] }, t.id);
      })
    ] })
  ] });
}
function TenantEditPanel({
  details,
  token,
  saveTenantFn,
  saveUserFn,
  resetPinFn,
  resetPwFn,
  onEmulate,
  onSaved,
  showToast,
  setConfirm
}) {
  const [form, setForm] = useState({
    accountCode: details.account_code,
    name: details.name,
    address: details.address,
    status: details.status,
    logoUrl: details.logo_url,
    primaryColor: details.primary_color,
    accentColor: details.accent_color,
    welcomeMsg: details.welcome_msg
  });
  const [saving, setSaving] = useState(false);
  function setField(k, v) {
    setForm((prev) => ({
      ...prev,
      [k]: v
    }));
  }
  async function handleSave(e) {
    e.preventDefault();
    if (!form.accountCode.trim() || !form.name.trim()) {
      showToast("Account code and name are required", "error");
      return;
    }
    setSaving(true);
    try {
      await saveTenantFn({
        data: {
          token,
          tenantId: details.id,
          ...form
        }
      });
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
  return /* @__PURE__ */ jsxs("form", { onSubmit: handleSave, children: [
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 mb-4", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: lbl, children: "Account Code" }),
        /* @__PURE__ */ jsx("input", { className: inp, type: "text", value: form.accountCode, onChange: (e) => setField("accountCode", e.target.value) })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: lbl, children: "Store Name" }),
        /* @__PURE__ */ jsx("input", { className: inp, type: "text", value: form.name, onChange: (e) => setField("name", e.target.value) })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: lbl, children: "Address" }),
        /* @__PURE__ */ jsx("input", { className: inp, type: "text", value: form.address, onChange: (e) => setField("address", e.target.value), placeholder: "Optional" })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: lbl, children: "Status" }),
        /* @__PURE__ */ jsxs("select", { className: `${inp} cursor-pointer`, value: form.status, onChange: (e) => setField("status", e.target.value), children: [
          /* @__PURE__ */ jsx("option", { value: "active", children: "active" }),
          /* @__PURE__ */ jsx("option", { value: "suspended", children: "suspended" }),
          /* @__PURE__ */ jsx("option", { value: "disabled", children: "disabled" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: lbl, children: "Logo URL" }),
        /* @__PURE__ */ jsx("input", { className: inp, type: "text", value: form.logoUrl, onChange: (e) => setField("logoUrl", e.target.value), placeholder: "https://..." })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: lbl, children: "Brand Color" }),
          /* @__PURE__ */ jsxs("div", { className: "flex gap-2 items-center", children: [
            /* @__PURE__ */ jsx("input", { type: "color", value: /^#[0-9a-fA-F]{6}$/i.test(form.primaryColor) ? form.primaryColor : "#003087", onChange: (e) => setField("primaryColor", e.target.value), className: "h-9 w-10 rounded border border-slate-700 bg-slate-800 cursor-pointer p-0.5 flex-shrink-0" }),
            /* @__PURE__ */ jsx("input", { className: `${inp} flex-1`, type: "text", value: form.primaryColor, onChange: (e) => setField("primaryColor", e.target.value), placeholder: "#003087" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: lbl, children: "Accent Color" }),
          /* @__PURE__ */ jsxs("div", { className: "flex gap-2 items-center", children: [
            /* @__PURE__ */ jsx("input", { type: "color", value: /^#[0-9a-fA-F]{6}$/i.test(form.accentColor) ? form.accentColor : "#CC0000", onChange: (e) => setField("accentColor", e.target.value), className: "h-9 w-10 rounded border border-slate-700 bg-slate-800 cursor-pointer p-0.5 flex-shrink-0" }),
            /* @__PURE__ */ jsx("input", { className: `${inp} flex-1`, type: "text", value: form.accentColor, onChange: (e) => setField("accentColor", e.target.value), placeholder: "#CC0000" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "sm:col-span-2", children: [
        /* @__PURE__ */ jsx("label", { className: lbl, children: "Welcome Message" }),
        /* @__PURE__ */ jsx("textarea", { className: `${inp} resize-y min-h-[72px]`, value: form.welcomeMsg, onChange: (e) => setField("welcomeMsg", e.target.value), placeholder: "Shown to patients at the start of intake..." })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-6", children: [
      /* @__PURE__ */ jsx("button", { type: "submit", disabled: saving, className: "bg-blue-700 text-white rounded-md px-4 py-2 text-[12px] font-bold hover:bg-blue-600 transition-colors disabled:opacity-50", children: saving ? "Saving..." : "Save Changes" }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: () => {
        setConfirm({
          msg: `Emulate "${details.name}"? You'll have full admin access.`,
          onConfirm: onEmulate
        });
      }, className: "bg-slate-700 border border-slate-600 text-slate-300 rounded-md px-4 py-2 text-[12px] font-semibold hover:bg-slate-600 hover:text-white transition-all", children: "Emulate" })
    ] }),
    /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-2", children: [
        /* @__PURE__ */ jsx("span", { className: "text-[10px] font-bold text-slate-500 uppercase tracking-wider", children: "Users" }),
        /* @__PURE__ */ jsxs("span", { className: "text-[10px] text-slate-600", children: [
          "(",
          details.users.length,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "border border-slate-700 rounded-[10px] overflow-hidden", children: details.users.length === 0 ? /* @__PURE__ */ jsx("p", { className: "text-slate-500 text-[12px] text-center py-4", children: "No users for this tenant." }) : /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-[12px] border-collapse min-w-[700px]", children: [
        /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { className: "bg-slate-800 border-b border-slate-700", children: ["Username", "Display Name", "Email", "Role", "Active", "Reset PIN", "Reset Password", ""].map((h) => /* @__PURE__ */ jsx("th", { className: "text-left px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap", children: h }, h)) }) }),
        /* @__PURE__ */ jsx("tbody", { children: details.users.map((u, i) => /* @__PURE__ */ jsx(UserEditRow, { user: u, tenantId: details.id, token, isLast: i === details.users.length - 1, saveUserFn, resetPinFn, resetPwFn, showToast }, u.id)) })
      ] }) }) })
    ] })
  ] });
}
function UserEditRow({
  user,
  tenantId,
  token,
  isLast,
  saveUserFn,
  resetPinFn,
  resetPwFn,
  showToast
}) {
  const [form, setForm] = useState({
    username: user.username,
    display_name: user.display_name,
    email: user.email,
    role: user.role,
    is_active: user.is_active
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
      await saveUserFn({
        data: {
          token,
          userId: user.id,
          tenantId,
          username: form.username,
          displayName: form.display_name,
          email: form.email,
          role: form.role,
          isActive: form.is_active
        }
      });
      showToast(`${form.display_name || form.username} saved`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  }
  async function handleResetPin() {
    if (!/^\d{4}$/.test(pin)) {
      showToast("PIN must be exactly 4 digits", "error");
      return;
    }
    setSavingPin(true);
    try {
      await resetPinFn({
        data: {
          token,
          userId: user.id,
          tenantId,
          pin
        }
      });
      showToast("PIN reset");
      setPin("");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "PIN reset failed", "error");
    } finally {
      setSavingPin(false);
    }
  }
  async function handleResetPassword() {
    if (password.length < 8) {
      showToast("Password must be at least 8 characters", "error");
      return;
    }
    setSavingPw(true);
    try {
      await resetPwFn({
        data: {
          token,
          userId: user.id,
          tenantId,
          password
        }
      });
      showToast("Password reset");
      setPassword("");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Password reset failed", "error");
    } finally {
      setSavingPw(false);
    }
  }
  return /* @__PURE__ */ jsxs("tr", { className: "bg-slate-800/20 hover:bg-slate-800/40 transition-colors", children: [
    /* @__PURE__ */ jsx("td", { className: cellCls, children: /* @__PURE__ */ jsx("input", { className: inp, value: form.username, onChange: (e) => setForm((p) => ({
      ...p,
      username: e.target.value
    })) }) }),
    /* @__PURE__ */ jsx("td", { className: cellCls, children: /* @__PURE__ */ jsx("input", { className: inp, value: form.display_name, onChange: (e) => setForm((p) => ({
      ...p,
      display_name: e.target.value
    })), placeholder: "—" }) }),
    /* @__PURE__ */ jsx("td", { className: cellCls, children: /* @__PURE__ */ jsx("input", { className: inp, type: "email", value: form.email, onChange: (e) => setForm((p) => ({
      ...p,
      email: e.target.value
    })) }) }),
    /* @__PURE__ */ jsx("td", { className: cellCls, children: /* @__PURE__ */ jsxs("select", { className: `${inp} cursor-pointer`, value: form.role, onChange: (e) => setForm((p) => ({
      ...p,
      role: e.target.value
    })), children: [
      /* @__PURE__ */ jsx("option", { value: "admin", children: "admin" }),
      /* @__PURE__ */ jsx("option", { value: "csr", children: "csr" })
    ] }) }),
    /* @__PURE__ */ jsx("td", { className: `${cellCls} text-center`, children: /* @__PURE__ */ jsx("input", { type: "checkbox", checked: form.is_active, onChange: (e) => setForm((p) => ({
      ...p,
      is_active: e.target.checked
    })), className: "w-4 h-4 accent-blue-600 cursor-pointer" }) }),
    /* @__PURE__ */ jsx("td", { className: cellCls, children: /* @__PURE__ */ jsxs("div", { className: "flex gap-1", children: [
      /* @__PURE__ */ jsx("input", { className: `${inp} w-20`, type: "text", inputMode: "numeric", maxLength: 4, placeholder: "4 digits", value: pin, onChange: (e) => setPin(e.target.value) }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: handleResetPin, disabled: savingPin, className: "bg-slate-700 border border-slate-600 text-slate-300 rounded px-2 py-1.5 text-[11px] font-semibold hover:bg-slate-600 hover:text-white transition-all whitespace-nowrap disabled:opacity-50", children: savingPin ? "..." : "Save PIN" })
    ] }) }),
    /* @__PURE__ */ jsx("td", { className: cellCls, children: /* @__PURE__ */ jsxs("div", { className: "flex gap-1", children: [
      /* @__PURE__ */ jsx("input", { className: `${inp} w-28`, type: "password", placeholder: "8+ chars", value: password, onChange: (e) => setPassword(e.target.value) }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: handleResetPassword, disabled: savingPw, className: "bg-slate-700 border border-slate-600 text-slate-300 rounded px-2 py-1.5 text-[11px] font-semibold hover:bg-slate-600 hover:text-white transition-all whitespace-nowrap disabled:opacity-50", children: savingPw ? "..." : "Save Password" })
    ] }) }),
    /* @__PURE__ */ jsx("td", { className: cellCls, children: /* @__PURE__ */ jsx("button", { type: "button", onClick: handleSaveUser, disabled: saving, className: "bg-blue-700 text-white rounded px-3 py-1.5 text-[11px] font-bold hover:bg-blue-600 transition-colors whitespace-nowrap disabled:opacity-50", children: saving ? "..." : "Save User" }) })
  ] });
}
function CreateTenantSection({
  onSubmit
}) {
  const [form, setForm] = useState({
    accountCode: "",
    name: "",
    address: "",
    adminEmail: "",
    csrEmail: "",
    adminPin: "",
    csrPin: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  function field(k) {
    return (e) => setForm((p) => ({
      ...p,
      [k]: e.target.value
    }));
  }
  function validate() {
    const {
      accountCode,
      name,
      adminEmail,
      csrEmail,
      adminPin,
      csrPin
    } = form;
    if (!accountCode || !name || !adminEmail || !csrEmail || !adminPin || !csrPin) return "Fill in all required fields.";
    if (!adminEmail.includes("@") || !csrEmail.includes("@")) return "Enter valid email addresses.";
    if (!/^\d{4}$/.test(adminPin) || !/^\d{4}$/.test(csrPin)) return "PINs must be exactly 4 digits.";
    return "";
  }
  async function handleSubmit(e) {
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
        csrPin: ""
      });
      setTimeout(() => setSuccess(false), 5e3);
    }
  }
  const inp = "w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-[11px] py-[9px] text-[13px] outline-none mb-2 placeholder:text-slate-600 focus:border-blue-500 transition-colors";
  const lbl = "block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 mt-3";
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-4", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-[13px] font-bold text-slate-400 uppercase tracking-[0.07em]", children: "Create New Tenant" }),
      /* @__PURE__ */ jsx("p", { className: "text-[11px] text-slate-500 mt-0.5", children: "Onboard a new optical clinic" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "bg-slate-800 border border-slate-700 rounded-[16px] px-5 py-5 max-w-lg", children: [
      success && /* @__PURE__ */ jsx("div", { className: "mb-4 bg-emerald-900/50 border border-emerald-700 text-emerald-200 rounded-lg px-3 py-2.5 text-[13px]", children: "✓ Tenant created successfully!" }),
      error && /* @__PURE__ */ jsx("div", { className: "mb-4 bg-red-900/30 border border-red-800 text-red-300 rounded-lg px-3 py-2.5 text-[13px]", children: error }),
      /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, children: [
        /* @__PURE__ */ jsx("label", { className: lbl, children: "Account Code" }),
        /* @__PURE__ */ jsx("input", { className: inp, type: "text", placeholder: "e.g. downtown-vision-1", value: form.accountCode, onChange: field("accountCode") }),
        /* @__PURE__ */ jsx("label", { className: lbl, children: "Clinic Name" }),
        /* @__PURE__ */ jsx("input", { className: inp, type: "text", placeholder: "e.g. Downtown Vision Care", value: form.name, onChange: field("name") }),
        /* @__PURE__ */ jsxs("label", { className: lbl, children: [
          "Address ",
          /* @__PURE__ */ jsx("span", { className: "text-slate-600 normal-case font-normal", children: "(optional)" })
        ] }),
        /* @__PURE__ */ jsx("input", { className: inp, type: "text", placeholder: "Store address", value: form.address, onChange: field("address") }),
        /* @__PURE__ */ jsx("label", { className: lbl, children: "Admin Email" }),
        /* @__PURE__ */ jsx("input", { className: inp, type: "email", placeholder: "admin@clinic.com", value: form.adminEmail, onChange: field("adminEmail") }),
        /* @__PURE__ */ jsx("label", { className: lbl, children: "CSR Email" }),
        /* @__PURE__ */ jsx("input", { className: inp, type: "email", placeholder: "csr@clinic.com", value: form.csrEmail, onChange: field("csrEmail") }),
        /* @__PURE__ */ jsx("label", { className: lbl, children: "PINs" }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
          /* @__PURE__ */ jsx("input", { className: `${inp} mb-0`, type: "text", inputMode: "numeric", maxLength: 4, placeholder: "Admin PIN (4 digits)", value: form.adminPin, onChange: field("adminPin") }),
          /* @__PURE__ */ jsx("input", { className: `${inp} mb-0`, type: "text", inputMode: "numeric", maxLength: 4, placeholder: "CSR PIN (4 digits)", value: form.csrPin, onChange: field("csrPin") })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "mt-4", children: /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading, className: "w-full bg-blue-700 text-white rounded-lg px-[18px] py-2.5 text-[13px] font-bold hover:bg-blue-600 transition-colors disabled:opacity-50", children: loading ? "Creating..." : "+ Create Tenant" }) })
      ] })
    ] })
  ] });
}
function EmulationLogSection({
  rows,
  loading,
  error,
  onRefresh
}) {
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-4", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h2", { className: "text-[13px] font-bold text-slate-400 uppercase tracking-[0.07em]", children: "Emulation Log" }),
        /* @__PURE__ */ jsx("p", { className: "text-[11px] text-slate-500 mt-0.5", children: "Last 100 emulation sessions" })
      ] }),
      /* @__PURE__ */ jsxs("button", { type: "button", onClick: onRefresh, disabled: loading, className: "flex items-center gap-1.5 bg-slate-700 border border-slate-600 text-slate-300 rounded-lg px-3 py-1.5 text-[11px] font-semibold hover:bg-slate-600 hover:text-white transition-all disabled:opacity-50", children: [
        /* @__PURE__ */ jsx(RefreshCw, { size: 12, className: loading ? "animate-spin" : "" }),
        "Refresh"
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "bg-slate-800 border border-slate-700 rounded-[16px] px-5 py-4 overflow-x-auto", children: loading ? /* @__PURE__ */ jsx("div", { className: "text-slate-500 text-center py-8 text-[13px]", children: "Loading..." }) : error ? /* @__PURE__ */ jsx("div", { className: "text-red-400 text-center py-4 text-[13px]", children: error }) : rows.length === 0 ? /* @__PURE__ */ jsx("div", { className: "text-slate-500 text-center py-8 text-[13px]", children: "No emulation sessions yet." }) : /* @__PURE__ */ jsxs("table", { className: "w-full text-[11px] border-collapse min-w-[500px]", children: [
      /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { className: "text-slate-500 border-b border-slate-700", children: ["Dev User", "Tenant", "Started", "Ended"].map((h) => /* @__PURE__ */ jsx("th", { className: "text-left py-2 pr-6 font-semibold tracking-wide", children: h }, h)) }) }),
      /* @__PURE__ */ jsx("tbody", { children: rows.map((row) => /* @__PURE__ */ jsxs("tr", { className: "border-b border-slate-800 text-slate-400 hover:text-slate-300 transition-colors", children: [
        /* @__PURE__ */ jsx("td", { className: "py-[6px] pr-6 font-medium text-slate-300", children: row.dev_username }),
        /* @__PURE__ */ jsx("td", { className: "pr-6", children: row.tenant_name }),
        /* @__PURE__ */ jsx("td", { className: "pr-6", children: new Date(row.started_at * 1e3).toLocaleString() }),
        /* @__PURE__ */ jsx("td", { children: row.ended_at ? new Date(row.ended_at * 1e3).toLocaleTimeString() : /* @__PURE__ */ jsx("span", { className: "text-amber-400 font-semibold", children: "active" }) })
      ] }, row.id)) })
    ] }) })
  ] });
}
function SecuritySection({
  onChangePassword
}) {
  const [pw, setPw] = useState({
    current: "",
    next: "",
    confirm: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const inp = "w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-[11px] py-[9px] text-[13px] outline-none mb-2 placeholder:text-slate-600 focus:border-blue-500 transition-colors";
  async function handleSubmit(e) {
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
      setPw({
        current: "",
        next: "",
        confirm: ""
      });
      setTimeout(() => setSuccess(false), 5e3);
    }
  }
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-4", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-[13px] font-bold text-slate-400 uppercase tracking-[0.07em]", children: "Security" }),
      /* @__PURE__ */ jsx("p", { className: "text-[11px] text-slate-500 mt-0.5", children: "Update the host admin password" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "bg-slate-800 border border-slate-700 rounded-[16px] px-5 py-5 max-w-sm", children: [
      success && /* @__PURE__ */ jsx("div", { className: "mb-4 bg-emerald-900/50 border border-emerald-700 text-emerald-200 rounded-lg px-3 py-2.5 text-[13px]", children: "✓ Password updated successfully!" }),
      error && /* @__PURE__ */ jsx("div", { className: "mb-3 text-red-400 text-[0.85rem]", children: error }),
      /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, children: [
        /* @__PURE__ */ jsx("input", { className: inp, type: "password", placeholder: "Current password", value: pw.current, autoComplete: "current-password", onChange: (e) => setPw((p) => ({
          ...p,
          current: e.target.value
        })) }),
        /* @__PURE__ */ jsx("input", { className: inp, type: "password", placeholder: "New password (min 8 characters)", value: pw.next, autoComplete: "new-password", onChange: (e) => setPw((p) => ({
          ...p,
          next: e.target.value
        })) }),
        /* @__PURE__ */ jsx("input", { className: inp, type: "password", placeholder: "Confirm new password", value: pw.confirm, autoComplete: "new-password", onChange: (e) => setPw((p) => ({
          ...p,
          confirm: e.target.value
        })) }),
        /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading, className: "w-full bg-blue-700 text-white rounded-lg px-[18px] py-2.5 text-[13px] font-bold hover:bg-blue-600 transition-colors disabled:opacity-50 mt-1", children: loading ? "Updating..." : "Update Password" })
      ] })
    ] })
  ] });
}
function ConfirmDialog({
  message,
  onConfirm,
  onCancel
}) {
  return /* @__PURE__ */ jsx("div", { style: {
    position: "fixed",
    inset: 0,
    zIndex: 4e3,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(0,0,0,.72)",
    backdropFilter: "blur(4px)",
    padding: "0 16px"
  }, children: /* @__PURE__ */ jsxs("div", { style: {
    background: "#1e2733",
    borderRadius: 28,
    padding: 24,
    maxWidth: 360,
    width: "100%",
    boxShadow: "0 11px 15px -7px rgba(0,0,0,.4), 0 24px 38px 3px rgba(0,0,0,.3), 0 9px 46px 8px rgba(0,0,0,.25)",
    border: "1px solid rgba(255,255,255,.08)"
  }, children: [
    /* @__PURE__ */ jsx("p", { style: {
      fontSize: 14,
      color: "#cbd5e1",
      lineHeight: 1.6,
      marginBottom: 24
    }, children: message }),
    /* @__PURE__ */ jsxs("div", { style: {
      display: "flex",
      gap: 8,
      justifyContent: "flex-end"
    }, children: [
      /* @__PURE__ */ jsx("button", { type: "button", onClick: onCancel, style: {
        background: "transparent",
        border: "1px solid rgba(148,163,184,.3)",
        color: "#94a3b8",
        borderRadius: 20,
        padding: "8px 20px",
        fontSize: 13,
        fontWeight: 500,
        cursor: "pointer",
        fontFamily: "inherit",
        transition: "background .15s"
      }, children: "Cancel" }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: onConfirm, style: {
        background: "#1d4ed8",
        border: "none",
        color: "#fff",
        borderRadius: 20,
        padding: "8px 20px",
        fontSize: 13,
        fontWeight: 500,
        cursor: "pointer",
        fontFamily: "inherit",
        transition: "background .15s"
      }, children: "Confirm" })
    ] })
  ] }) });
}
export {
  AdminPage as component
};
