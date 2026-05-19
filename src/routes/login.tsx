import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { loginAdminWithPassword, loginWithPin } from "@/lib/auth.functions";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { redirect } = useSearch({ from: "/login" });
  const { isAuthenticated, user, setSession } = useAuth();
  const login = useServerFn(loginWithPin);
  const adminLogin = useServerFn(loginAdminWithPassword);

  const [mode, setMode] = useState<"staff" | "admin">("staff");
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function defaultRouteFor(role: string | undefined) {
    if (role === "admin" || role === "dev") return "/admin";
    return "/csr";
  }

  function safeRedirect(role: string | undefined, target: string | undefined) {
    const fallback = defaultRouteFor(role);
    if (!target) return fallback;
    if (target.startsWith("/admin") && role !== "admin" && role !== "dev") return fallback;
    return target;
  }

  useEffect(() => {
    if (isAuthenticated) navigate({ to: safeRedirect(user?.role, redirect) });
  }, [isAuthenticated, user, redirect, navigate]);

  async function handleStaffSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !pin) { setError("Please enter your email and PIN."); return; }
    setLoading(true);
    try {
      const res = await login({ data: { email: email.trim(), pin: pin.trim() } });
      setSession(res);
      navigate({ to: safeRedirect(res.user.role, redirect) });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed";
      setError(msg.toLowerCase().includes("invalid") ? "Incorrect email or PIN. Please try again." : msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!adminUsername || !adminPassword) { setError("Please enter your admin username and password."); return; }
    setLoading(true);
    try {
      const res = await adminLogin({ data: { username: adminUsername.trim(), password: adminPassword } });
      setSession(res);
      navigate({ to: redirect || "/admin" });
    } catch {
      setError("Incorrect admin username or password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: "var(--color-surface-container-low)" }}
    >
      <div style={{ width: "100%", maxWidth: 420 }}>

        {/* Logo + wordmark */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: "linear-gradient(135deg, var(--mktg-navy), var(--mktg-teal))",
            display: "grid", placeItems: "center",
            color: "#fff", fontSize: 18, fontWeight: 900,
            boxShadow: "0 4px 14px rgba(8,53,111,.28)",
          }}>VL</div>
          <div style={{ textAlign: "center" }}>
            <div className="md-title-large" style={{ color: "var(--mktg-navy)", fontWeight: 700 }}>
              VisionLift <span style={{ color: "var(--mktg-teal)" }}>IQ</span>
            </div>
            <div className="md-body-small" style={{ color: "var(--color-on-surface-variant)", marginTop: 2 }}>
              Optical patient intelligence
            </div>
          </div>
        </div>

        {/* Card */}
        <div className="md-card-elevated" style={{ padding: 32 }}>

          {/* Mode toggle — MD3 segmented button */}
          <div className="md-segmented" style={{ marginBottom: 28 }}>
            <button
              type="button"
              className={`md-segmented-btn${mode === "staff" ? " active" : ""}`}
              onClick={() => { setMode("staff"); setError(""); }}
            >
              Staff PIN
            </button>
            <button
              type="button"
              className={`md-segmented-btn${mode === "admin" ? " active" : ""}`}
              onClick={() => { setMode("admin"); setError(""); }}
            >
              Admin
            </button>
          </div>

          <div style={{ marginBottom: 24 }}>
            <div className="md-headline-small" style={{ color: "var(--color-on-surface)", fontWeight: 500, marginBottom: 4 }}>
              Sign in
            </div>
            <div className="md-body-medium" style={{ color: "var(--color-on-surface-variant)" }}>
              {mode === "staff"
                ? "Enter your email and PIN to access your clinic."
                : "Enter the configured admin credentials."}
            </div>
          </div>

          {error && (
            <div style={{
              padding: "12px 16px", borderRadius: 4,
              background: "var(--color-error-container)",
              color: "var(--color-on-error-container)",
              fontSize: 14, fontWeight: 500, marginBottom: 20,
              borderLeft: "3px solid var(--color-error)",
            }}>
              {error}
            </div>
          )}

          {mode === "staff" ? (
            <form onSubmit={handleStaffSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="md-field">
                <label className="md-field-label" htmlFor="loginEmail">Email address</label>
                <div className="md-field-filled">
                  <input
                    id="loginEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    placeholder="you@clinic.com"
                  />
                </div>
              </div>

              <div className="md-field">
                <label className="md-field-label" htmlFor="loginPin">PIN</label>
                <div className="md-field-filled">
                  <input
                    id="loginPin"
                    type="password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    maxLength={8}
                    inputMode="numeric"
                    autoComplete="current-password"
                    placeholder="Enter your PIN"
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="md-btn md-btn-filled full" style={{ marginTop: 8, minHeight: 48 }}>
                {loading ? "Signing in…" : "Sign In"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="md-field">
                <label className="md-field-label" htmlFor="adminUser">Admin username</label>
                <div className="md-field-filled">
                  <input
                    id="adminUser"
                    type="text"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    autoComplete="username"
                    placeholder="Admin username"
                  />
                </div>
              </div>

              <div className="md-field">
                <label className="md-field-label" htmlFor="adminPass">Password</label>
                <div className="md-field-filled">
                  <input
                    id="adminPass"
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    autoComplete="current-password"
                    placeholder="Admin password"
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="md-btn md-btn-filled full" style={{ marginTop: 8, minHeight: 48 }}>
                {loading ? "Signing in…" : "Admin Sign In"}
              </button>
            </form>
          )}
        </div>

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Link to="/" style={{ fontSize: 14, color: "var(--color-on-surface-variant)", textDecoration: "none" }}>
            ← Back to VisionLift IQ
          </Link>
        </div>
      </div>
    </div>
  );
}
