import { createRootRouteWithContext, Link, HeadContent, Outlet, Scripts, createFileRoute, lazyRouteComponent, createRouter as createRouter$1 } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { routerWithQueryClient } from "@tanstack/react-router-with-query";
import { jsx, jsxs } from "react/jsx-runtime";
import { useState, useEffect, useCallback, useMemo, createContext, useContext } from "react";
const TOKEN_KEY = "patient_iq_token";
const USER_KEY = "patient_iq_user";
const TENANT_KEY = "patient_iq_tenant";
const AuthContext = createContext(null);
function readStored(key) {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [isHydrated, setIsHydrated] = useState(false);
  useEffect(() => {
    setToken(window.localStorage.getItem(TOKEN_KEY));
    setUser(readStored(USER_KEY));
    setTenant(readStored(TENANT_KEY));
    setIsHydrated(true);
  }, []);
  const setSession = useCallback((data) => {
    window.localStorage.setItem(TOKEN_KEY, data.token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    window.localStorage.setItem(TENANT_KEY, JSON.stringify(data.tenant));
    setToken(data.token);
    setUser(data.user);
    setTenant(data.tenant);
  }, []);
  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
    window.localStorage.removeItem(TENANT_KEY);
    setToken(null);
    setUser(null);
    setTenant(null);
  }, []);
  useEffect(() => {
    function onStorage(e) {
      if (e.key === TOKEN_KEY) setToken(e.newValue);
      if (e.key === USER_KEY) setUser(readStored(USER_KEY));
      if (e.key === TENANT_KEY) setTenant(readStored(TENANT_KEY));
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  const value = useMemo(
    () => ({ token, user, tenant, isAuthenticated: !!token && !!user, isHydrated, setSession, logout }),
    [token, user, tenant, isHydrated, setSession, logout]
  );
  return /* @__PURE__ */ jsx(AuthContext.Provider, { value, children });
}
function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
const Route$8 = createRootRouteWithContext()({
  head: () => ({
    links: [
      {
        rel: "icon",
        href: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%2308356f'/%3E%3Ctext x='32' y='39' text-anchor='middle' font-family='Arial,sans-serif' font-size='20' font-weight='700' fill='white'%3EVL%3C/text%3E%3C/svg%3E"
      }
    ],
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Patient IQ — Smart Patient Intake for Optical Practices" },
      { name: "description", content: "Patient IQ helps optical practices capture intake, score patients, and route to the right care path." },
      { property: "og:title", content: "Patient IQ — Smart Patient Intake for Optical Practices" },
      { name: "twitter:title", content: "Patient IQ — Smart Patient Intake for Optical Practices" },
      { property: "og:description", content: "Patient IQ helps optical practices capture intake, score patients, and route to the right care path." },
      { name: "twitter:description", content: "Patient IQ helps optical practices capture intake, score patients, and route to the right care path." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/5b3923f9-77a9-44f9-b67a-af371b1c3e74/id-preview-d22ca256--67974c79-72e8-4504-992f-a64b315eff87.lovable.app-1778873413631.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/5b3923f9-77a9-44f9-b67a-af371b1c3e74/id-preview-d22ca256--67974c79-72e8-4504-992f-a64b315eff87.lovable.app-1778873413631.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" }
    ]
  }),
  shellComponent: RootShell,
  notFoundComponent: () => /* @__PURE__ */ jsxs("div", { style: { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "var(--color-surface-container-low)" }, children: [
    /* @__PURE__ */ jsx("div", { className: "md-display-small", style: { color: "var(--color-on-surface)", fontWeight: 400 }, children: "404" }),
    /* @__PURE__ */ jsx("div", { className: "md-body-large", style: { color: "var(--color-on-surface-variant)" }, children: "Page not found" }),
    /* @__PURE__ */ jsx(Link, { to: "/", className: "md-btn md-btn-tonal", children: "Back home" })
  ] }),
  errorComponent: ErrorPage
});
function ErrorPage({ error, reset }) {
  console.error("[root errorComponent]", error);
  return /* @__PURE__ */ jsxs("div", { style: { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: "0 16px", textAlign: "center", background: "var(--color-surface-container-low)" }, children: [
    /* @__PURE__ */ jsx("div", { className: "md-headline-large", style: { color: "var(--color-on-surface)", fontWeight: 400 }, children: "Something went wrong" }),
    /* @__PURE__ */ jsx("div", { className: "md-body-medium", style: { color: "var(--color-on-surface-variant)", maxWidth: 440 }, children: "We hit an unexpected error. You can try again, or head back home." }),
    /* @__PURE__ */ jsx("code", { style: { fontFamily: "monospace", fontSize: 12, color: "var(--color-error)", maxWidth: 440, wordBreak: "break-all" }, children: error?.message || "Unknown error" }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 12 }, children: [
      /* @__PURE__ */ jsx("button", { type: "button", onClick: reset, className: "md-btn md-btn-outlined", children: "Try again" }),
      /* @__PURE__ */ jsx(Link, { to: "/", className: "md-btn md-btn-tonal", children: "Go home" })
    ] })
  ] });
}
function RootShell() {
  return /* @__PURE__ */ jsxs("html", { lang: "en", children: [
    /* @__PURE__ */ jsx("head", { children: /* @__PURE__ */ jsx(HeadContent, {}) }),
    /* @__PURE__ */ jsxs("body", { children: [
      /* @__PURE__ */ jsx("div", { id: "root", children: /* @__PURE__ */ jsx(AuthProvider, { children: /* @__PURE__ */ jsx(Outlet, {}) }) }),
      /* @__PURE__ */ jsx(Scripts, {})
    ] })
  ] });
}
const $$splitComponentImporter$6 = () => import("./system-status-DwhKaViD.js");
const Route$7 = createFileRoute("/system-status")({
  component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
const $$splitComponentImporter$5 = () => import("./login-BaKwG9fR.js");
const Route$6 = createFileRoute("/login")({
  validateSearch: (search) => ({
    redirect: typeof search.redirect === "string" ? search.redirect : void 0
  }),
  component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
const $$splitComponentImporter$4 = () => import("./debug-RDRg5T3S.js");
const Route$5 = createFileRoute("/debug")({
  component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
const $$splitComponentImporter$3 = () => import("./csr-DggRt2pb.js");
const Route$4 = createFileRoute("/csr")({
  component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
const $$splitComponentImporter$2 = () => import("./admin-B6PJlFKp.js");
const Route$3 = createFileRoute("/admin")({
  component: lazyRouteComponent($$splitComponentImporter$2, "component"),
  head: () => ({
    meta: [{
      title: "Host Admin Console"
    }]
  })
});
const $$splitComponentImporter$1 = () => import("./index-B-CfvKFz.js");
const Route$2 = createFileRoute("/")({
  component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
const $$splitComponentImporter = () => import("./intake._code-CxL31OcN.js");
const Route$1 = createFileRoute("/intake/$code")({
  component: lazyRouteComponent($$splitComponentImporter, "component")
});
const Route = createFileRoute("/api/public/health")({
  server: {
    handlers: {
      GET: async () => {
        return Response.json({
          ok: true,
          service: "patient-iq",
          time: (/* @__PURE__ */ new Date()).toISOString(),
          uptimeMs: Math.floor(performance.now())
        });
      }
    }
  }
});
const SystemStatusRoute = Route$7.update({
  id: "/system-status",
  path: "/system-status",
  getParentRoute: () => Route$8
});
const LoginRoute = Route$6.update({
  id: "/login",
  path: "/login",
  getParentRoute: () => Route$8
});
const DebugRoute = Route$5.update({
  id: "/debug",
  path: "/debug",
  getParentRoute: () => Route$8
});
const CsrRoute = Route$4.update({
  id: "/csr",
  path: "/csr",
  getParentRoute: () => Route$8
});
const AdminRoute = Route$3.update({
  id: "/admin",
  path: "/admin",
  getParentRoute: () => Route$8
});
const IndexRoute = Route$2.update({
  id: "/",
  path: "/",
  getParentRoute: () => Route$8
});
const IntakeCodeRoute = Route$1.update({
  id: "/intake/$code",
  path: "/intake/$code",
  getParentRoute: () => Route$8
});
const ApiPublicHealthRoute = Route.update({
  id: "/api/public/health",
  path: "/api/public/health",
  getParentRoute: () => Route$8
});
const rootRouteChildren = {
  IndexRoute,
  AdminRoute,
  CsrRoute,
  DebugRoute,
  LoginRoute,
  SystemStatusRoute,
  IntakeCodeRoute,
  ApiPublicHealthRoute
};
const routeTree = Route$8._addFileChildren(rootRouteChildren)._addFileTypes();
const getRouter = createRouter;
function createRouter() {
  const queryClient = new QueryClient();
  const router2 = createRouter$1({
    routeTree,
    context: { queryClient },
    defaultPreload: "intent",
    scrollRestoration: true
  });
  return routerWithQueryClient(router2, queryClient);
}
const router = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  createRouter,
  getRouter
}, Symbol.toStringTag, { value: "Module" }));
export {
  Route$1 as R,
  router as r,
  useAuth as u
};
