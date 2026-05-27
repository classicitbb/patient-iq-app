import { jsx, jsxs } from "react/jsx-runtime";
import { useNavigate, useSearch, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { u as useServerFn } from "./createSsrRpc-MbvCcXGj.js";
import { a as loginWithPin, l as loginAdminWithPassword } from "./auth.functions-DY6qhEg-.js";
import { u as useAuth } from "./router-BfJe4Q2A.js";
import "../server.js";
import "node:async_hooks";
import "node:stream";
import "seroval";
import "seroval-plugins/web";
import "@tanstack/history";
import "cookie-es";
import "@tanstack/react-router/ssr/server";
import "zod";
import "@tanstack/react-query";
import "@tanstack/react-router-with-query";
function LoginPage() {
  const navigate = useNavigate();
  const {
    redirect
  } = useSearch({
    from: "/login"
  });
  const {
    isAuthenticated,
    user,
    setSession
  } = useAuth();
  const login = useServerFn(loginWithPin);
  const adminLogin = useServerFn(loginAdminWithPassword);
  const [mode, setMode] = useState("staff");
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  function defaultRouteFor(role) {
    if (role === "admin" || role === "dev") return "/admin";
    return "/csr";
  }
  function safeRedirect(role, target) {
    const fallback = defaultRouteFor(role);
    if (!target) return fallback;
    if (target.startsWith("/admin") && role !== "admin" && role !== "dev") return fallback;
    return target;
  }
  useEffect(() => {
    if (isAuthenticated) navigate({
      to: safeRedirect(user?.role, redirect)
    });
  }, [isAuthenticated, user, redirect, navigate]);
  async function handleStaffSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email || !pin) {
      setError("Please enter your email and PIN.");
      return;
    }
    setLoading(true);
    try {
      const res = await login({
        data: {
          email: email.trim(),
          pin: pin.trim()
        }
      });
      setSession(res);
      navigate({
        to: safeRedirect(res.user.role, redirect)
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed";
      setError(msg.toLowerCase().includes("invalid") ? "Incorrect email or PIN. Please try again." : msg);
    } finally {
      setLoading(false);
    }
  }
  async function handleAdminSubmit(e) {
    e.preventDefault();
    setError("");
    if (!adminUsername || !adminPassword) {
      setError("Please enter your admin username and password.");
      return;
    }
    setLoading(true);
    try {
      const res = await adminLogin({
        data: {
          username: adminUsername.trim(),
          password: adminPassword
        }
      });
      setSession(res);
      navigate({
        to: redirect || "/admin"
      });
    } catch {
      setError("Incorrect admin username or password. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen flex items-center justify-center px-4 py-12", style: {
    background: "var(--color-surface-container-low)"
  }, children: /* @__PURE__ */ jsxs("div", { style: {
    width: "100%",
    maxWidth: 420
  }, children: [
    /* @__PURE__ */ jsxs("div", { style: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 12,
      marginBottom: 32
    }, children: [
      /* @__PURE__ */ jsx("div", { style: {
        width: 56,
        height: 56,
        borderRadius: 16,
        background: "linear-gradient(135deg, var(--mktg-navy), var(--mktg-teal))",
        display: "grid",
        placeItems: "center",
        color: "#fff",
        fontSize: 18,
        fontWeight: 900,
        boxShadow: "0 4px 14px rgba(8,53,111,.28)"
      }, children: "VL" }),
      /* @__PURE__ */ jsxs("div", { style: {
        textAlign: "center"
      }, children: [
        /* @__PURE__ */ jsxs("div", { className: "md-title-large", style: {
          color: "var(--mktg-navy)",
          fontWeight: 700
        }, children: [
          "VisionLift ",
          /* @__PURE__ */ jsx("span", { style: {
            color: "var(--mktg-teal)"
          }, children: "IQ" })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "md-body-small", style: {
          color: "var(--color-on-surface-variant)",
          marginTop: 2
        }, children: "Optical patient intelligence" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "md-card-elevated", style: {
      padding: 32
    }, children: [
      /* @__PURE__ */ jsxs("div", { className: "md-segmented", style: {
        marginBottom: 28
      }, children: [
        /* @__PURE__ */ jsx("button", { type: "button", className: `md-segmented-btn${mode === "staff" ? " active" : ""}`, onClick: () => {
          setMode("staff");
          setError("");
        }, children: "Staff PIN" }),
        /* @__PURE__ */ jsx("button", { type: "button", className: `md-segmented-btn${mode === "admin" ? " active" : ""}`, onClick: () => {
          setMode("admin");
          setError("");
        }, children: "Admin" })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: {
        marginBottom: 24
      }, children: [
        /* @__PURE__ */ jsx("div", { className: "md-headline-small", style: {
          color: "var(--color-on-surface)",
          fontWeight: 500,
          marginBottom: 4
        }, children: "Sign in" }),
        /* @__PURE__ */ jsx("div", { className: "md-body-medium", style: {
          color: "var(--color-on-surface-variant)"
        }, children: mode === "staff" ? "Enter your email and PIN to access your clinic." : "Enter the configured admin credentials." })
      ] }),
      error && /* @__PURE__ */ jsx("div", { style: {
        padding: "12px 16px",
        borderRadius: 4,
        background: "var(--color-error-container)",
        color: "var(--color-on-error-container)",
        fontSize: 14,
        fontWeight: 500,
        marginBottom: 20,
        borderLeft: "3px solid var(--color-error)"
      }, children: error }),
      mode === "staff" ? /* @__PURE__ */ jsxs("form", { onSubmit: handleStaffSubmit, style: {
        display: "flex",
        flexDirection: "column",
        gap: 16
      }, children: [
        /* @__PURE__ */ jsxs("div", { className: "md-field", children: [
          /* @__PURE__ */ jsx("label", { className: "md-field-label", htmlFor: "loginEmail", children: "Email address" }),
          /* @__PURE__ */ jsx("div", { className: "md-field-filled", children: /* @__PURE__ */ jsx("input", { id: "loginEmail", type: "email", value: email, onChange: (e) => setEmail(e.target.value), autoComplete: "email", placeholder: "you@clinic.com" }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "md-field", children: [
          /* @__PURE__ */ jsx("label", { className: "md-field-label", htmlFor: "loginPin", children: "PIN" }),
          /* @__PURE__ */ jsx("div", { className: "md-field-filled", children: /* @__PURE__ */ jsx("input", { id: "loginPin", type: "password", value: pin, onChange: (e) => setPin(e.target.value), maxLength: 8, inputMode: "numeric", autoComplete: "current-password", placeholder: "Enter your PIN" }) })
        ] }),
        /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading, className: "md-btn md-btn-filled full", style: {
          marginTop: 8,
          minHeight: 48
        }, children: loading ? "Signing in…" : "Sign In" })
      ] }) : /* @__PURE__ */ jsxs("form", { onSubmit: handleAdminSubmit, style: {
        display: "flex",
        flexDirection: "column",
        gap: 16
      }, children: [
        /* @__PURE__ */ jsxs("div", { className: "md-field", children: [
          /* @__PURE__ */ jsx("label", { className: "md-field-label", htmlFor: "adminUser", children: "Admin username" }),
          /* @__PURE__ */ jsx("div", { className: "md-field-filled", children: /* @__PURE__ */ jsx("input", { id: "adminUser", type: "text", value: adminUsername, onChange: (e) => setAdminUsername(e.target.value), autoComplete: "username", placeholder: "Admin username" }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "md-field", children: [
          /* @__PURE__ */ jsx("label", { className: "md-field-label", htmlFor: "adminPass", children: "Password" }),
          /* @__PURE__ */ jsx("div", { className: "md-field-filled", children: /* @__PURE__ */ jsx("input", { id: "adminPass", type: "password", value: adminPassword, onChange: (e) => setAdminPassword(e.target.value), autoComplete: "current-password", placeholder: "Admin password" }) })
        ] }),
        /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading, className: "md-btn md-btn-filled full", style: {
          marginTop: 8,
          minHeight: 48
        }, children: loading ? "Signing in…" : "Admin Sign In" })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { style: {
      textAlign: "center",
      marginTop: 24
    }, children: /* @__PURE__ */ jsx(Link, { to: "/", style: {
      fontSize: 14,
      color: "var(--color-on-surface-variant)",
      textDecoration: "none"
    }, children: "← Back to VisionLift IQ" }) })
  ] }) });
}
export {
  LoginPage as component
};
