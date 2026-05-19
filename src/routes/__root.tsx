import { createRootRouteWithContext, HeadContent, Link, Outlet, Scripts } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { AuthProvider } from "@/hooks/use-auth";
import "../styles.css";

interface RouterContext { queryClient: QueryClient }

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    links: [
      {
        rel: "icon",
        href: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%2308356f'/%3E%3Ctext x='32' y='39' text-anchor='middle' font-family='Arial,sans-serif' font-size='20' font-weight='700' fill='white'%3EVL%3C/text%3E%3C/svg%3E",
      },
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
      { property: "og:type", content: "website" },
    ],
  }),
  shellComponent: RootShell,
  notFoundComponent: () => (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "var(--color-surface-container-low)" }}>
      <div className="md-display-small" style={{ color: "var(--color-on-surface)", fontWeight: 400 }}>404</div>
      <div className="md-body-large" style={{ color: "var(--color-on-surface-variant)" }}>Page not found</div>
      <Link to="/" className="md-btn md-btn-tonal">Back home</Link>
    </div>
  ),
  errorComponent: ErrorPage,
});

function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  console.error("[root errorComponent]", error);
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: "0 16px", textAlign: "center", background: "var(--color-surface-container-low)" }}>
      <div className="md-headline-large" style={{ color: "var(--color-on-surface)", fontWeight: 400 }}>Something went wrong</div>
      <div className="md-body-medium" style={{ color: "var(--color-on-surface-variant)", maxWidth: 440 }}>
        We hit an unexpected error. You can try again, or head back home.
      </div>
      <code style={{ fontFamily: "monospace", fontSize: 12, color: "var(--color-error)", maxWidth: 440, wordBreak: "break-all" }}>
        {error?.message || "Unknown error"}
      </code>
      <div style={{ display: "flex", gap: 12 }}>
        <button type="button" onClick={reset} className="md-btn md-btn-outlined">Try again</button>
        <Link to="/" className="md-btn md-btn-tonal">Go home</Link>
      </div>
    </div>
  );
}

function RootShell() {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>
        <div id="root"><AuthProvider><Outlet /></AuthProvider></div>
        <Scripts />
      </body>
    </html>
  );
}
