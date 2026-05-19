import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({
    meta: [{ title: "Host Admin Console" }],
  }),
});

function AdminPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <h1 className="text-3xl font-semibold text-foreground">Host Admin Console</h1>
    </main>
  );
}
