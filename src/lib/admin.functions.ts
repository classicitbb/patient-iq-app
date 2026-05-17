import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import jwt from "jsonwebtoken";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { AuthUser } from "@/lib/auth.functions";
import type { Score } from "@/lib/scoring";

export type AdminSession = {
  id: string;
  timestamp: number;
  isNewPatient: boolean;
  deletedAt: number | null;
  contact: {
    name: string;
    phone: string;
    email: string;
  };
  score: Score;
  csrAssessment: {
    outcome: string;
    purchaseAmount: number;
    invoiceNumber: string;
    purchaseType: string;
    noSaleReason: string;
    followupNote: string;
    notes: string;
    csrName: string;
  } | null;
};

export type AdminDashboard = {
  overview: {
    patientsToday: number;
    conversionRate: number;
    revenueToday: number;
    avgReadiness: number;
  };
  csrPerformance: Array<{
    name: string;
    interactions: number;
    sold: number;
    revenue: number;
    convRate: number;
  }>;
  focus: {
    total: number;
    blueLight: number;
    progressive: number;
    premiumBudget: number;
    highUrgency: number;
    backupPair: number;
    newPatient: number;
  };
  sessions: AdminSession[];
};

function requireAdmin(token: string): Omit<AuthUser, "email"> {
  const decoded = jwt.verify(token, process.env.JWT_SECRET!) as Omit<AuthUser, "email">;
  if (decoded.role !== "admin" && decoded.role !== "dev") {
    throw new Error("Forbidden");
  }
  return decoded;
}

function dayBounds(date: string): { start: number; end: number } {
  const start = new Date(`${date}T00:00:00`);
  const end = new Date(`${date}T23:59:59`);
  return {
    start: Math.floor(start.getTime() / 1000),
    end: Math.floor(end.getTime() / 1000),
  };
}

function percent(count: number, total: number): number {
  if (!total) return 0;
  return Math.round((count / total) * 100);
}

function asScore(row: Record<string, unknown>): Score {
  return {
    purchaseReadiness: Number(row.purchase_readiness ?? 0),
    urgency: (row.urgency as Score["urgency"]) ?? "medium",
    budgetTier: (row.budget_tier as Score["budgetTier"]) ?? "mid",
    frameStyle: String(row.frame_style ?? ""),
    faceShape: String(row.face_shape ?? ""),
    colorPref: String(row.color_pref ?? ""),
    usageEnv: String(row.usage_env ?? ""),
    lensFlags: parseJsonArray(row.lens_flags),
  };
}

function parseJsonArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== "string" || !value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function mapSession(row: Record<string, unknown>): AdminSession {
  const outcome = row.csr_outcome ? String(row.csr_outcome) : "";
  return {
    id: String(row.id),
    timestamp: Number(row.timestamp ?? 0) * 1000,
    isNewPatient: Number(row.is_new_patient ?? 0) === 1,
    deletedAt: row.deleted_at ? Number(row.deleted_at) : null,
    contact: {
      name: String(row.contact_name ?? ""),
      phone: String(row.contact_phone ?? ""),
      email: String(row.contact_email ?? ""),
    },
    score: asScore(row),
    csrAssessment: outcome
      ? {
          outcome,
          purchaseAmount: Number(row.csr_purchase_amount ?? 0),
          invoiceNumber: String(row.csr_invoice_number ?? ""),
          purchaseType: String(row.csr_purchase_type ?? ""),
          noSaleReason: String(row.csr_no_sale_reason ?? ""),
          followupNote: String(row.csr_followup_note ?? ""),
          notes: String(row.csr_notes ?? ""),
          csrName: String(row.csr_name ?? ""),
        }
      : null,
  };
}

function buildDashboard(sessions: AdminSession[]): AdminDashboard {
  const active = sessions.filter((session) => !session.deletedAt);
  const assessed = active.filter((session) => session.csrAssessment?.outcome);
  const sold = assessed.filter((session) => session.csrAssessment?.outcome === "purchased");
  const revenueToday = sold.reduce(
    (sum, session) => sum + (session.csrAssessment?.purchaseAmount ?? 0),
    0,
  );

  const csrMap = new Map<string, { interactions: number; sold: number; revenue: number }>();
  for (const session of assessed) {
    const name = session.csrAssessment?.csrName || "Unassigned";
    const current = csrMap.get(name) ?? { interactions: 0, sold: 0, revenue: 0 };
    current.interactions += 1;
    if (session.csrAssessment?.outcome === "purchased") {
      current.sold += 1;
      current.revenue += session.csrAssessment.purchaseAmount;
    }
    csrMap.set(name, current);
  }

  const readinessSum = active.reduce((sum, session) => sum + session.score.purchaseReadiness, 0);

  return {
    overview: {
      patientsToday: active.length,
      conversionRate: percent(sold.length, assessed.length),
      revenueToday,
      avgReadiness: active.length ? Math.round(readinessSum / active.length) : 0,
    },
    csrPerformance: Array.from(csrMap.entries()).map(([name, values]) => ({
      name,
      ...values,
      convRate: percent(values.sold, values.interactions),
    })),
    focus: {
      total: active.length,
      blueLight: percent(active.filter((s) => s.score.lensFlags.includes("blue-light")).length, active.length),
      progressive: percent(active.filter((s) => s.score.lensFlags.includes("progressive check")).length, active.length),
      premiumBudget: percent(active.filter((s) => ["premium", "luxury"].includes(s.score.budgetTier)).length, active.length),
      highUrgency: percent(active.filter((s) => s.score.urgency === "high").length, active.length),
      backupPair: percent(active.filter((s) => s.score.lensFlags.includes("backup pair opp.")).length, active.length),
      newPatient: percent(active.filter((s) => s.isNewPatient).length, active.length),
    },
    sessions,
  };
}

export const getAdminDashboard = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        token: z.string().min(10),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        includeDeleted: z.boolean().optional().default(false),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<AdminDashboard> => {
    const user = requireAdmin(data.token);
    const bounds = dayBounds(data.date);

    let query = supabaseAdmin
      .from("sessions")
      .select(
        "id, tenant_id, timestamp, is_new_patient, contact_name, contact_phone, contact_email, purchase_readiness, urgency, budget_tier, frame_style, face_shape, color_pref, usage_env, lens_flags, csr_outcome, csr_purchase_amount, csr_invoice_number, csr_purchase_type, csr_no_sale_reason, csr_followup_note, csr_notes, csr_name, deleted_at",
      )
      .gte("timestamp", bounds.start)
      .lte("timestamp", bounds.end)
      .order("timestamp", { ascending: false });

    if (user.tenantId) query = query.eq("tenant_id", user.tenantId);
    if (!data.includeDeleted) query = query.is("deleted_at", null);

    const { data: rows, error } = await query;
    if (error) throw new Error("Could not load admin dashboard");

    return buildDashboard((rows ?? []).map((row) => mapSession(row)));
  });
