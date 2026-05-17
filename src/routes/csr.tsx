import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/csr")({
  component: CsrPage,
});

function CsrPage() {
  const navigate = useNavigate();
  const { user, tenant, isAuthenticated, isHydrated, logout } = useAuth();

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated) {
      navigate({ to: "/login", search: { redirect: "/csr" } });
    }
  }, [isHydrated, isAuthenticated, navigate]);

  if (!isHydrated || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">CSR Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">
              Signed in as {user?.displayName} ({user?.email})
            </p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 text-sm border border-slate-300 rounded-md hover:bg-slate-100"
          >
            Sign out
          </button>
        </div>
        <div className="border-t pt-6">
          <p className="text-slate-600">
            Tenant: <strong>{tenant?.name ?? "—"}</strong>
          </p>
          <p className="text-slate-600 mt-2">
            Role: <strong>{user?.role}</strong>
          </p>
          <p className="text-slate-500 text-sm mt-6">
            CSR session workflow coming soon.
          </p>
        </div>
      </div>
    </div>
  );
}
