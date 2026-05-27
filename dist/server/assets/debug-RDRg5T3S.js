import { jsx, jsxs } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { u as useAuth } from "./router-BfJe4Q2A.js";
import "@tanstack/react-query";
import "@tanstack/react-router-with-query";
function DebugPage() {
  const {
    token,
    user,
    tenant,
    isAuthenticated,
    logout
  } = useAuth();
  const [hydrated, setHydrated] = useState(false);
  const [healthStatus, setHealthStatus] = useState("checking…");
  const [healthBody, setHealthBody] = useState("");
  useEffect(() => {
    setHydrated(true);
    fetch("/api/public/health").then(async (r) => {
      setHealthStatus(`${r.status} ${r.statusText}`);
      setHealthBody(await r.text());
    }).catch((e) => setHealthStatus(`error: ${String(e)}`));
  }, []);
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground p-8", children: /* @__PURE__ */ jsxs("div", { className: "max-w-3xl mx-auto space-y-6", children: [
    /* @__PURE__ */ jsxs("header", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-2xl font-semibold", children: "Debug — Auth State" }),
      /* @__PURE__ */ jsx(Link, { to: "/", className: "text-sm text-primary underline", children: "Home" })
    ] }),
    /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: "Internal page. Shows what the client knows about the current session. No server calls are made for auth state." }),
    /* @__PURE__ */ jsx(Section, { title: "Hydration", children: /* @__PURE__ */ jsx(KV, { k: "ssr-safe hydrated", v: String(hydrated) }) }),
    /* @__PURE__ */ jsxs(Section, { title: "Authentication", children: [
      /* @__PURE__ */ jsx(KV, { k: "isAuthenticated", v: String(isAuthenticated) }),
      /* @__PURE__ */ jsx(KV, { k: "token", v: token ? `${token.slice(0, 16)}… (${token.length} chars)` : "—" })
    ] }),
    /* @__PURE__ */ jsx(Section, { title: "User", children: /* @__PURE__ */ jsx("pre", { className: "text-xs bg-muted p-3 rounded overflow-auto", children: JSON.stringify(user, null, 2) || "null" }) }),
    /* @__PURE__ */ jsx(Section, { title: "Tenant", children: /* @__PURE__ */ jsx("pre", { className: "text-xs bg-muted p-3 rounded overflow-auto", children: JSON.stringify(tenant, null, 2) || "null" }) }),
    /* @__PURE__ */ jsxs(Section, { title: "Public /api/public/health", children: [
      /* @__PURE__ */ jsx(KV, { k: "status", v: healthStatus }),
      /* @__PURE__ */ jsx("pre", { className: "text-xs bg-muted p-3 rounded overflow-auto", children: healthBody || "—" })
    ] }),
    isAuthenticated && /* @__PURE__ */ jsx("button", { onClick: logout, className: "px-3 py-1.5 text-sm border rounded hover:bg-muted", children: "Clear session" })
  ] }) });
}
function Section({
  title,
  children
}) {
  return /* @__PURE__ */ jsxs("section", { className: "border rounded-lg p-4 space-y-2", children: [
    /* @__PURE__ */ jsx("h2", { className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground", children: title }),
    children
  ] });
}
function KV({
  k,
  v
}) {
  return /* @__PURE__ */ jsxs("div", { className: "flex gap-3 text-sm font-mono", children: [
    /* @__PURE__ */ jsx("span", { className: "text-muted-foreground min-w-[160px]", children: k }),
    /* @__PURE__ */ jsx("span", { className: "break-all", children: v })
  ] });
}
export {
  DebugPage as component
};
