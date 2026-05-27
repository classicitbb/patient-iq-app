import { jsx, jsxs } from "react/jsx-runtime";
import { useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { c as createSsrRpc, u as useServerFn } from "./createSsrRpc-MbvCcXGj.js";
import { useQuery } from "@tanstack/react-query";
import { u as useAuth } from "./router-BfJe4Q2A.js";
import { a as createServerFn } from "../server.js";
import "@tanstack/react-router-with-query";
import "node:async_hooks";
import "node:stream";
import "seroval";
import "seroval-plugins/web";
import "@tanstack/history";
import "cookie-es";
import "@tanstack/react-router/ssr/server";
const getSystemStats = createServerFn({
  method: "GET"
}).handler(createSsrRpc("eacca41b9ad9c78a424028a850044b48f7fdacaf046ee3c13ba30c90ce56dad5"));
function SystemStatusPage() {
  const {
    isAuthenticated,
    user
  } = useAuth();
  const navigate = useNavigate();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated && !isAuthenticated) navigate({
      to: "/login",
      search: {
        redirect: "/system-status"
      }
    });
  }, [hydrated, isAuthenticated, navigate]);
  const fetchStats = useServerFn(getSystemStats);
  const {
    data,
    error,
    isLoading,
    refetch,
    isFetching
  } = useQuery({
    queryKey: ["system-stats"],
    queryFn: () => fetchStats(),
    enabled: hydrated && isAuthenticated,
    refetchInterval: 15e3
  });
  if (!hydrated || !isAuthenticated) return null;
  return /* @__PURE__ */ jsx("div", { style: {
    minHeight: "100vh",
    background: "var(--color-surface-container-low)",
    padding: "32px 16px"
  }, children: /* @__PURE__ */ jsxs("div", { style: {
    maxWidth: 680,
    margin: "0 auto"
  }, children: [
    /* @__PURE__ */ jsxs("header", { style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 8
    }, children: [
      /* @__PURE__ */ jsx("div", { className: "md-headline-medium", style: {
        color: "var(--color-on-surface)",
        fontWeight: 400
      }, children: "System Status" }),
      /* @__PURE__ */ jsxs("div", { style: {
        display: "flex",
        gap: 8
      }, children: [
        /* @__PURE__ */ jsx(Link, { to: "/debug", className: "md-btn md-btn-text", style: {
          minHeight: "auto",
          padding: "4px 8px",
          fontSize: 13
        }, children: "Debug" }),
        /* @__PURE__ */ jsx(Link, { to: "/", className: "md-btn md-btn-text", style: {
          minHeight: "auto",
          padding: "4px 8px",
          fontSize: 13
        }, children: "Home" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "md-body-small", style: {
      color: "var(--color-on-surface-variant)",
      marginBottom: 24
    }, children: [
      "Signed in as ",
      /* @__PURE__ */ jsx("code", { style: {
        fontFamily: "monospace"
      }, children: user?.email }),
      " (",
      user?.role,
      "). Auto-refreshes every 15s."
    ] }),
    /* @__PURE__ */ jsx("button", { type: "button", onClick: () => refetch(), disabled: isFetching, className: "md-btn md-btn-tonal", style: {
      marginBottom: 28
    }, children: isFetching ? "Refreshing…" : "Refresh now" }),
    isLoading && /* @__PURE__ */ jsx("div", { className: "md-body-medium", style: {
      color: "var(--color-on-surface-variant)"
    }, children: "Loading…" }),
    error && /* @__PURE__ */ jsx("div", { style: {
      padding: "12px 16px",
      borderRadius: 4,
      marginBottom: 16,
      background: "var(--color-error-container)",
      color: "var(--color-on-error-container)",
      fontSize: 14,
      fontWeight: 500,
      borderLeft: "3px solid var(--color-error)"
    }, children: error.message }),
    data && /* @__PURE__ */ jsxs("div", { style: {
      display: "flex",
      flexDirection: "column",
      gap: 16
    }, children: [
      /* @__PURE__ */ jsx(OverallCard, { ok: data.ok }),
      /* @__PURE__ */ jsxs("div", { className: "md-card-elevated", style: {
        padding: "20px 24px"
      }, children: [
        /* @__PURE__ */ jsx("div", { className: "md-label-large", style: {
          color: "var(--color-on-surface-variant)",
          textTransform: "uppercase",
          letterSpacing: ".08em",
          marginBottom: 14
        }, children: "Database" }),
        /* @__PURE__ */ jsx(KVRow, { k: "connected", v: String(data.db.ok), ok: data.db.ok }),
        /* @__PURE__ */ jsx(KVRow, { k: "latency", v: `${data.db.latencyMs} ms` }),
        data.db.error && /* @__PURE__ */ jsx(KVRow, { k: "error", v: data.db.error, ok: false })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "md-card-elevated", style: {
        padding: "20px 24px"
      }, children: [
        /* @__PURE__ */ jsx("div", { className: "md-label-large", style: {
          color: "var(--color-on-surface-variant)",
          textTransform: "uppercase",
          letterSpacing: ".08em",
          marginBottom: 14
        }, children: "Server Environment" }),
        /* @__PURE__ */ jsx(KVRow, { k: "JWT_SECRET", v: data.env.hasJwtSecret ? "present" : "MISSING", ok: data.env.hasJwtSecret }),
        /* @__PURE__ */ jsx(KVRow, { k: "SERVICE_ROLE", v: data.env.hasServiceRole ? "present" : "MISSING", ok: data.env.hasServiceRole }),
        /* @__PURE__ */ jsx(KVRow, { k: "NODE_ENV", v: data.env.nodeEnv }),
        /* @__PURE__ */ jsx(KVRow, { k: "server time", v: data.time })
      ] })
    ] })
  ] }) });
}
function OverallCard({
  ok
}) {
  return /* @__PURE__ */ jsxs("div", { style: {
    padding: "20px 24px",
    borderRadius: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: ok ? "var(--color-secondary-container)" : "var(--color-error-container)",
    boxShadow: "0 1px 2px rgba(0,0,0,.18), 0 1px 3px 1px rgba(0,0,0,.10)"
  }, children: [
    /* @__PURE__ */ jsx("span", { className: "md-title-medium", style: {
      color: ok ? "var(--color-on-secondary-container)" : "var(--color-on-error-container)"
    }, children: "Overall" }),
    /* @__PURE__ */ jsx("span", { className: "md-label-large", style: {
      color: ok ? "var(--color-on-secondary-container)" : "var(--color-on-error-container)"
    }, children: ok ? "● OK" : "● DEGRADED" })
  ] });
}
function KVRow({
  k,
  v,
  ok
}) {
  return /* @__PURE__ */ jsxs("div", { style: {
    display: "flex",
    gap: 24,
    padding: "7px 0",
    borderBottom: "1px solid var(--color-outline-variant)"
  }, children: [
    /* @__PURE__ */ jsx("span", { className: "md-body-small", style: {
      color: "var(--color-on-surface-variant)",
      minWidth: 160,
      fontFamily: "monospace"
    }, children: k }),
    /* @__PURE__ */ jsx("span", { className: "md-body-small", style: {
      fontFamily: "monospace",
      wordBreak: "break-all",
      color: ok === false ? "var(--color-error)" : ok === true ? "var(--color-secondary)" : "var(--color-on-surface)"
    }, children: v })
  ] });
}
export {
  SystemStatusPage as component
};
