import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { AuthUser, AuthTenant } from "@/lib/auth.functions";
import type { Score } from "@/lib/scoring";

// ─── Shared Types ─────────────────────────────────────────────────────────────

export type AdminSession = {
  id: string;
  timestamp: number;
  isNewPatient: boolean;
  deletedAt: number | null;
  contact: { name: string; phone: string; email: string };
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

export type DevTenant = {
  id: number;
  account_code: string;
  name: string;
  address: string;
  status: string;
  session_count: number;
  user_count: number;
  created_at: number;
};

export type DevUser = {
  id: number;
  username: string;
  display_name: string;
  email: string;
  role: string;
  is_active: boolean;
};

export type DevTenantDetails = DevTenant & {
  logo_url: string;
  primary_color: string;
  accent_color: string;
  welcome_msg: string;
  users: DevUser[];
};

export type EmulationLogEntry = {
  id: number;
  dev_username: string;
  tenant_name: string;
  started_at: number;
  ended_at: number | null;
};

// ─── Auth helpers ─────────────────────────────────────────────────────────────

function requireAdmin(token: string): Omit<AuthUser, "email"> {
  const decoded = jwt.verify(token, process.env.JWT_SECRET!) as Omit<AuthUser, "email">;
  if (decoded.role !== "admin" && decoded.role !== "dev") throw new Error("Forbidden");
  return decoded;
}

function requireDev(token: string): Omit<AuthUser, "email"> {
  const decoded = jwt.verify(token, process.env.JWT_SECRET!) as Omit<AuthUser, "email">;
  if (decoded.role !== "dev") throw new Error("Forbidden");
  return decoded;
}

// ─── Misc helpers ─────────────────────────────────────────────────────────────

function dayBounds(date: string) {
  const start = new Date(`${date}T00:00:00`);
  const end = new Date(`${date}T23:59:59`);
  return {
    start: Math.floor(start.getTime() / 1000),
    end: Math.floor(end.getTime() / 1000),
  };
}

function percent(count: number, total: number) {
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
  const active = sessions.filter((s) => !s.deletedAt);
  const assessed = active.filter((s) => s.csrAssessment?.outcome);
  const sold = assessed.filter((s) => s.csrAssessment?.outcome === "purchased");
  const revenueToday = sold.reduce((sum, s) => sum + (s.csrAssessment?.purchaseAmount ?? 0), 0);

  const csrMap = new Map<string, { interactions: number; sold: number; revenue: number }>();
  for (const s of assessed) {
    const name = s.csrAssessment?.csrName || "Unassigned";
    const cur = csrMap.get(name) ?? { interactions: 0, sold: 0, revenue: 0 };
    cur.interactions += 1;
    if (s.csrAssessment?.outcome === "purchased") {
      cur.sold += 1;
      cur.revenue += s.csrAssessment.purchaseAmount;
    }
    csrMap.set(name, cur);
  }

  const readinessSum = active.reduce((sum, s) => sum + s.score.purchaseReadiness, 0);

  return {
    overview: {
      patientsToday: active.length,
      conversionRate: percent(sold.length, assessed.length),
      revenueToday,
      avgReadiness: active.length ? Math.round(readinessSum / active.length) : 0,
    },
    csrPerformance: Array.from(csrMap.entries()).map(([name, v]) => ({
      name,
      ...v,
      convRate: percent(v.sold, v.interactions),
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

// ─── Existing server functions ────────────────────────────────────────────────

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

// ─── Dev / Host-Admin server functions ───────────────────────────────────────

export const getDevTenants = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ token: z.string().min(10) }).parse(input),
  )
  .handler(async ({ data }): Promise<DevTenant[]> => {
    requireDev(data.token);

    const { data: tenants, error } = await supabaseAdmin
      .from("tenants")
      .select("id, account_code, name, address, status, created_at")
      .order("created_at", { ascending: false });

    if (error) throw new Error("Could not load tenants");

    const ids = (tenants ?? []).map((t) => t.id);
    if (!ids.length) return [];

    const [{ data: sessions }, { data: users }] = await Promise.all([
      supabaseAdmin.from("sessions").select("tenant_id").in("tenant_id", ids).is("deleted_at", null),
      supabaseAdmin.from("users").select("tenant_id").in("tenant_id", ids).eq("is_active", 1),
    ]);

    const sc = new Map<number, number>();
    const uc = new Map<number, number>();
    for (const s of sessions ?? []) sc.set(s.tenant_id, (sc.get(s.tenant_id) ?? 0) + 1);
    for (const u of users ?? []) {
      if (u.tenant_id) uc.set(u.tenant_id, (uc.get(u.tenant_id) ?? 0) + 1);
    }

    return (tenants ?? []).map((t) => ({
      id: t.id,
      account_code: t.account_code,
      name: t.name,
      address: t.address ?? "",
      status: t.status,
      session_count: sc.get(t.id) ?? 0,
      user_count: uc.get(t.id) ?? 0,
      created_at: t.created_at,
    }));
  });

export const getTenantDetails = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ token: z.string().min(10), tenantId: z.number() }).parse(input),
  )
  .handler(async ({ data }): Promise<DevTenantDetails> => {
    requireDev(data.token);

    const [{ data: tenant, error }, { data: users }, { count: sessionCount }] = await Promise.all([
      supabaseAdmin
        .from("tenants")
        .select("id, account_code, name, address, status, primary_color, accent_color, welcome_msg, logo_url, created_at")
        .eq("id", data.tenantId)
        .single(),
      supabaseAdmin
        .from("users")
        .select("id, username, display_name, email, role, is_active")
        .eq("tenant_id", data.tenantId)
        .order("role", { ascending: false }),
      supabaseAdmin
        .from("sessions")
        .select("id", { count: "exact", head: true })
        .eq("tenant_id", data.tenantId)
        .is("deleted_at", null),
    ]);

    if (error || !tenant) throw new Error("Tenant not found");

    return {
      id: tenant.id,
      account_code: tenant.account_code,
      name: tenant.name,
      address: tenant.address ?? "",
      status: tenant.status,
      logo_url: tenant.logo_url ?? "",
      primary_color: tenant.primary_color ?? "#003087",
      accent_color: tenant.accent_color ?? "#CC0000",
      welcome_msg: tenant.welcome_msg ?? "",
      created_at: tenant.created_at,
      session_count: sessionCount ?? 0,
      user_count: (users ?? []).length,
      users: (users ?? []).map((u) => ({
        id: u.id,
        username: u.username,
        display_name: u.display_name ?? "",
        email: u.email ?? "",
        role: u.role,
        is_active: u.is_active === 1,
      })),
    };
  });

export const updateTenantDetails = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        token: z.string().min(10),
        tenantId: z.number(),
        accountCode: z.string().min(1).max(100),
        name: z.string().min(1).max(200),
        address: z.string().default(""),
        status: z.enum(["active", "suspended", "disabled"]),
        logoUrl: z.string().default(""),
        primaryColor: z.string().default("#003087"),
        accentColor: z.string().default("#CC0000"),
        welcomeMsg: z.string().default(""),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<{ ok: true }> => {
    requireDev(data.token);

    const { data: existing } = await supabaseAdmin
      .from("tenants")
      .select("id")
      .eq("account_code", data.accountCode)
      .neq("id", data.tenantId)
      .maybeSingle();
    if (existing) throw new Error("Account code already in use by another tenant");

    const validHex = (c: string, fallback: string) =>
      /^#[0-9a-fA-F]{6}$/i.test(c) ? c : fallback;

    const { error } = await supabaseAdmin
      .from("tenants")
      .update({
        account_code: data.accountCode,
        name: data.name,
        address: data.address || null,
        status: data.status,
        logo_url: data.logoUrl || null,
        primary_color: validHex(data.primaryColor, "#003087"),
        accent_color: validHex(data.accentColor, "#CC0000"),
        welcome_msg: data.welcomeMsg || null,
        updated_at: Math.floor(Date.now() / 1000),
      })
      .eq("id", data.tenantId);

    if (error) throw new Error("Could not update tenant");
    return { ok: true };
  });

export const createDevTenant = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        token: z.string().min(10),
        accountCode: z.string().min(1).max(100),
        name: z.string().min(1).max(200),
        address: z.string().optional().default(""),
        adminEmail: z.string().email(),
        csrEmail: z.string().email(),
        adminPin: z.string().regex(/^\d{4}$/),
        csrPin: z.string().regex(/^\d{4}$/),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<{ id: number; accountCode: string }> => {
    requireDev(data.token);

    const { data: existing } = await supabaseAdmin
      .from("tenants")
      .select("id")
      .eq("account_code", data.accountCode)
      .maybeSingle();
    if (existing) throw new Error("Account code already exists");

    const { data: tenant, error } = await supabaseAdmin
      .from("tenants")
      .insert({
        account_code: data.accountCode,
        name: data.name,
        address: data.address || null,
        status: "active",
        primary_color: "#003087",
        accent_color: "#CC0000",
      })
      .select("id, account_code")
      .single();

    if (error || !tenant) throw new Error("Could not create tenant");

    const [adminPinHash, csrPinHash] = await Promise.all([
      bcrypt.hash(data.adminPin, 10),
      bcrypt.hash(data.csrPin, 10),
    ]);

    await Promise.all([
      supabaseAdmin.from("users").insert({
        tenant_id: tenant.id,
        username: data.adminEmail,
        email: data.adminEmail,
        role: "admin",
        pin_hash: adminPinHash,
        display_name: "Admin",
        is_active: 1,
      }),
      supabaseAdmin.from("users").insert({
        tenant_id: tenant.id,
        username: data.csrEmail,
        email: data.csrEmail,
        role: "csr",
        pin_hash: csrPinHash,
        display_name: "CSR",
        is_active: 1,
      }),
    ]);

    return { id: tenant.id, accountCode: tenant.account_code };
  });

export const updateTenantStatus = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        token: z.string().min(10),
        tenantId: z.number(),
        status: z.enum(["active", "suspended", "disabled"]),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<{ ok: true }> => {
    requireDev(data.token);
    const { error } = await supabaseAdmin
      .from("tenants")
      .update({ status: data.status, updated_at: Math.floor(Date.now() / 1000) })
      .eq("id", data.tenantId);
    if (error) throw new Error("Could not update tenant status");
    return { ok: true };
  });

export const updateTenantUser = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        token: z.string().min(10),
        userId: z.number(),
        tenantId: z.number(),
        username: z.string().min(1).max(255),
        displayName: z.string().max(255).default(""),
        email: z.string().email().max(255),
        role: z.enum(["admin", "csr"]),
        isActive: z.boolean(),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<{ ok: true }> => {
    requireDev(data.token);
    const { error } = await supabaseAdmin
      .from("users")
      .update({
        username: data.username,
        display_name: data.displayName || null,
        email: data.email,
        role: data.role,
        is_active: data.isActive ? 1 : 0,
      })
      .eq("id", data.userId)
      .eq("tenant_id", data.tenantId);
    if (error) throw new Error("Could not update user");
    return { ok: true };
  });

export const resetUserPin = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        token: z.string().min(10),
        userId: z.number(),
        tenantId: z.number(),
        pin: z.string().regex(/^\d{4}$/),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<{ ok: true }> => {
    requireDev(data.token);
    const pinHash = await bcrypt.hash(data.pin, 10);
    const { error } = await supabaseAdmin
      .from("users")
      .update({ pin_hash: pinHash })
      .eq("id", data.userId)
      .eq("tenant_id", data.tenantId);
    if (error) throw new Error("Could not reset PIN");
    return { ok: true };
  });

export const resetUserPassword = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        token: z.string().min(10),
        userId: z.number(),
        tenantId: z.number(),
        password: z.string().min(8).max(255),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<{ ok: true }> => {
    requireDev(data.token);
    const passwordHash = await bcrypt.hash(data.password, 10);
    const { error } = await supabaseAdmin
      .from("users")
      .update({ password_hash: passwordHash })
      .eq("id", data.userId)
      .eq("tenant_id", data.tenantId);
    if (error) throw new Error("Could not reset password");
    return { ok: true };
  });

export const emulateTenant = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ token: z.string().min(10), tenantId: z.number() }).parse(input),
  )
  .handler(
    async ({ data }): Promise<{ token: string; user: AuthUser; tenant: NonNullable<AuthTenant> }> => {
      const dev = requireDev(data.token);

      const { data: tenant, error } = await supabaseAdmin
        .from("tenants")
        .select("id, account_code, name, address, primary_color, accent_color, welcome_msg, logo_url")
        .eq("id", data.tenantId)
        .single();

      if (error || !tenant) throw new Error("Tenant not found");

      const { data: adminUser } = await supabaseAdmin
        .from("users")
        .select("id, display_name, email")
        .eq("tenant_id", data.tenantId)
        .eq("role", "admin")
        .eq("is_active", 1)
        .maybeSingle();

      await supabaseAdmin.from("emulation_log").insert({
        dev_user_id: dev.userId,
        tenant_id: data.tenantId,
        started_at: Math.floor(Date.now() / 1000),
      });

      const payload = {
        userId: adminUser?.id ?? 0,
        role: "admin" as const,
        tenantId: data.tenantId,
        displayName: `[Emulating] ${tenant.name}`,
      };
      const emulationToken = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: "8h" });

      return {
        token: emulationToken,
        user: { ...payload, email: adminUser?.email ?? "" },
        tenant: {
          id: tenant.id,
          accountCode: tenant.account_code,
          name: tenant.name,
          address: tenant.address ?? "",
          welcomeMsg: tenant.welcome_msg ?? "",
          primaryColor: tenant.primary_color ?? "#003087",
          accentColor: tenant.accent_color ?? "#CC0000",
          logoUrl: tenant.logo_url ?? "",
        },
      };
    },
  );

export const getEmulationLog = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ token: z.string().min(10) }).parse(input),
  )
  .handler(async ({ data }): Promise<EmulationLogEntry[]> => {
    requireDev(data.token);

    const { data: logs, error } = await supabaseAdmin
      .from("emulation_log")
      .select("id, dev_user_id, tenant_id, started_at, ended_at")
      .order("started_at", { ascending: false })
      .limit(100);

    if (error) throw new Error("Could not load emulation log");
    if (!logs?.length) return [];

    const devUserIds = [...new Set(logs.map((l) => l.dev_user_id))];
    const tenantIds = [...new Set(logs.map((l) => l.tenant_id))];

    const [{ data: devUsers }, { data: tenants }] = await Promise.all([
      supabaseAdmin.from("users").select("id, username, display_name").in("id", devUserIds),
      supabaseAdmin.from("tenants").select("id, name").in("id", tenantIds),
    ]);

    const userMap = new Map(
      (devUsers ?? []).map((u) => [u.id, u.username || u.display_name || String(u.id)]),
    );
    const tenantMap = new Map((tenants ?? []).map((t) => [t.id, t.name]));

    return logs.map((l) => ({
      id: l.id,
      dev_username: userMap.get(l.dev_user_id) ?? String(l.dev_user_id),
      tenant_name: tenantMap.get(l.tenant_id) ?? String(l.tenant_id),
      started_at: l.started_at,
      ended_at: l.ended_at,
    }));
  });
