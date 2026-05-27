import { jsx, jsxs } from "react/jsx-runtime";
import { useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { u as useAuth } from "./router-BfJe4Q2A.js";
import "@tanstack/react-query";
import "@tanstack/react-router-with-query";
const NAV_ITEMS = [{
  id: "dashboard",
  emoji: "🏠",
  label: "Home"
}, {
  id: "patients",
  emoji: "👥",
  label: "Patients"
}, {
  id: "intake",
  emoji: "📋",
  label: "Intake"
}, {
  id: "settings",
  emoji: "⚙️",
  label: "Settings"
}];
function CsrPage() {
  const navigate = useNavigate();
  const {
    user,
    tenant,
    isAuthenticated,
    isHydrated,
    logout
  } = useAuth();
  const [section, setSection] = useState("dashboard");
  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated) navigate({
      to: "/login",
      search: {
        redirect: "/csr"
      }
    });
  }, [isHydrated, isAuthenticated, navigate]);
  if (!isHydrated || !isAuthenticated) {
    return /* @__PURE__ */ jsx("div", { style: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--color-surface-container-low)",
      color: "var(--color-on-surface-variant)"
    }, children: "Loading…" });
  }
  return /* @__PURE__ */ jsxs("div", { style: {
    minHeight: "100vh",
    display: "flex",
    background: "var(--color-surface-container-low)"
  }, children: [
    /* @__PURE__ */ jsxs("nav", { className: "md-nav-rail", style: {
      justifyContent: "flex-start",
      paddingTop: 24
    }, children: [
      /* @__PURE__ */ jsx("div", { style: {
        width: 40,
        height: 40,
        borderRadius: 12,
        marginBottom: 20,
        background: "linear-gradient(135deg, var(--mktg-navy), var(--mktg-teal))",
        display: "grid",
        placeItems: "center",
        color: "#fff",
        fontSize: 12,
        fontWeight: 900
      }, children: "VL" }),
      NAV_ITEMS.map((item) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setSection(item.id), className: `md-nav-rail-item${section === item.id ? " active" : ""}`, children: [
        /* @__PURE__ */ jsx("span", { className: "md-nav-rail-indicator", style: {
          fontSize: 20
        }, children: item.emoji }),
        /* @__PURE__ */ jsx("span", { children: item.label })
      ] }, item.id)),
      /* @__PURE__ */ jsx("div", { style: {
        marginTop: "auto",
        paddingBottom: 16
      }, children: /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => {
        logout();
        navigate({
          to: "/login"
        });
      }, className: "md-nav-rail-item", title: "Sign out", children: [
        /* @__PURE__ */ jsx("span", { className: "md-nav-rail-indicator", style: {
          fontSize: 18
        }, children: "🚪" }),
        /* @__PURE__ */ jsx("span", { children: "Sign out" })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs("main", { style: {
      flex: 1,
      padding: 32,
      overflowY: "auto"
    }, children: [
      /* @__PURE__ */ jsxs("header", { style: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        marginBottom: 32
      }, children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "md-headline-medium", style: {
            color: "var(--color-on-surface)",
            fontWeight: 400
          }, children: [
            section === "dashboard" && "Dashboard",
            section === "patients" && "Patients",
            section === "intake" && "Intake",
            section === "settings" && "Settings"
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "md-body-medium", style: {
            color: "var(--color-on-surface-variant)",
            marginTop: 4
          }, children: [
            tenant?.name ?? "—",
            " · ",
            user?.displayName
          ] })
        ] }),
        tenant?.accountCode && /* @__PURE__ */ jsxs(Link, { to: "/intake/$code", params: {
          code: tenant.accountCode
        }, className: "md-btn md-btn-tonal", style: {
          gap: 8
        }, children: [
          /* @__PURE__ */ jsx("span", { children: "📋" }),
          " Open Intake Form"
        ] })
      ] }),
      section === "dashboard" && /* @__PURE__ */ jsx(DashboardSection, { userName: user?.displayName, tenantName: tenant?.name }),
      section !== "dashboard" && /* @__PURE__ */ jsx(ComingSoonCard, { label: NAV_ITEMS.find((n) => n.id === section)?.label ?? section })
    ] })
  ] });
}
function DashboardSection({
  userName,
  tenantName
}) {
  const firstName = userName?.split(" ")[0] ?? "there";
  const statCards = [{
    label: "Today's Visits",
    value: "—",
    sub: "Patients checked in",
    emoji: "👤"
  }, {
    label: "Avg Readiness",
    value: "—",
    sub: "Purchase readiness score",
    emoji: "📊"
  }, {
    label: "Intakes Complete",
    value: "—",
    sub: "Forms submitted today",
    emoji: "✅"
  }];
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("div", { className: "md-card-tonal", style: {
      padding: "24px 28px",
      marginBottom: 24
    }, children: [
      /* @__PURE__ */ jsxs("div", { className: "md-title-large", style: {
        color: "var(--color-on-secondary-container)",
        fontWeight: 500,
        marginBottom: 6
      }, children: [
        "Good ",
        timeOfDay(),
        ", ",
        firstName,
        "!"
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "md-body-medium", style: {
        color: "var(--color-on-secondary-container)",
        opacity: 0.82
      }, children: [
        "Ready to help today's patients at ",
        tenantName ?? "your clinic",
        "."
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { style: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
      gap: 16,
      marginBottom: 28
    }, children: statCards.map((s) => /* @__PURE__ */ jsxs("div", { className: "md-card-elevated", style: {
      padding: "20px 22px"
    }, children: [
      /* @__PURE__ */ jsx("div", { style: {
        fontSize: 28,
        marginBottom: 8
      }, children: s.emoji }),
      /* @__PURE__ */ jsx("div", { className: "md-display-small", style: {
        color: "var(--color-on-surface)",
        fontWeight: 600,
        fontSize: 32
      }, children: s.value }),
      /* @__PURE__ */ jsx("div", { className: "md-label-large", style: {
        color: "var(--color-on-surface)",
        marginBottom: 2
      }, children: s.label }),
      /* @__PURE__ */ jsx("div", { className: "md-body-small", style: {
        color: "var(--color-on-surface-variant)"
      }, children: s.sub })
    ] }, s.label)) }),
    /* @__PURE__ */ jsxs("div", { className: "md-card-outlined", style: {
      padding: "20px 22px",
      display: "flex",
      alignItems: "center",
      gap: 16
    }, children: [
      /* @__PURE__ */ jsx("span", { style: {
        fontSize: 24
      }, children: "🚧" }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("div", { className: "md-title-small", style: {
          color: "var(--color-on-surface)",
          marginBottom: 2
        }, children: "Session workflow coming soon" }),
        /* @__PURE__ */ jsx("div", { className: "md-body-small", style: {
          color: "var(--color-on-surface-variant)"
        }, children: "Live patient queue, visit coaching, and score breakdowns are in development." })
      ] })
    ] })
  ] });
}
function ComingSoonCard({
  label
}) {
  return /* @__PURE__ */ jsxs("div", { className: "md-card-outlined", style: {
    padding: 40,
    textAlign: "center",
    maxWidth: 480
  }, children: [
    /* @__PURE__ */ jsx("div", { style: {
      fontSize: 40,
      marginBottom: 16
    }, children: "🚧" }),
    /* @__PURE__ */ jsx("div", { className: "md-headline-small", style: {
      color: "var(--color-on-surface)",
      fontWeight: 400,
      marginBottom: 8
    }, children: label }),
    /* @__PURE__ */ jsx("div", { className: "md-body-medium", style: {
      color: "var(--color-on-surface-variant)"
    }, children: "This section is in development." })
  ] });
}
function timeOfDay() {
  const h = (/* @__PURE__ */ new Date()).getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}
export {
  CsrPage as component
};
