import { c as createServerRpc, s as supabaseAdmin } from "./client.server-Cg8GFQtY.js";
import { a as createServerFn } from "../server.js";
import { z } from "zod";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import "@supabase/supabase-js";
import "node:async_hooks";
import "node:stream";
import "seroval";
import "seroval-plugins/web";
import "@tanstack/history";
import "cookie-es";
import "react";
import "@tanstack/react-router";
import "react/jsx-runtime";
import "@tanstack/react-router/ssr/server";
function requireAdmin(token) {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (decoded.role !== "admin" && decoded.role !== "dev") throw new Error("Forbidden");
  return decoded;
}
function requireDev(token) {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (decoded.role !== "dev") throw new Error("Forbidden");
  return decoded;
}
function dayBounds(date) {
  const start = /* @__PURE__ */ new Date(`${date}T00:00:00`);
  const end = /* @__PURE__ */ new Date(`${date}T23:59:59`);
  return {
    start: Math.floor(start.getTime() / 1e3),
    end: Math.floor(end.getTime() / 1e3)
  };
}
function percent(count, total) {
  if (!total) return 0;
  return Math.round(count / total * 100);
}
function asScore(row) {
  return {
    purchaseReadiness: Number(row.purchase_readiness ?? 0),
    urgency: row.urgency ?? "medium",
    budgetTier: row.budget_tier ?? "mid",
    frameStyle: String(row.frame_style ?? ""),
    faceShape: String(row.face_shape ?? ""),
    colorPref: String(row.color_pref ?? ""),
    usageEnv: String(row.usage_env ?? ""),
    lensFlags: parseJsonArray(row.lens_flags)
  };
}
function parseJsonArray(value) {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== "string" || !value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
function mapSession(row) {
  const outcome = row.csr_outcome ? String(row.csr_outcome) : "";
  return {
    id: String(row.id),
    timestamp: Number(row.timestamp ?? 0) * 1e3,
    isNewPatient: Number(row.is_new_patient ?? 0) === 1,
    deletedAt: row.deleted_at ? Number(row.deleted_at) : null,
    contact: {
      name: String(row.contact_name ?? ""),
      phone: String(row.contact_phone ?? ""),
      email: String(row.contact_email ?? "")
    },
    score: asScore(row),
    csrAssessment: outcome ? {
      outcome,
      purchaseAmount: Number(row.csr_purchase_amount ?? 0),
      invoiceNumber: String(row.csr_invoice_number ?? ""),
      purchaseType: String(row.csr_purchase_type ?? ""),
      noSaleReason: String(row.csr_no_sale_reason ?? ""),
      followupNote: String(row.csr_followup_note ?? ""),
      notes: String(row.csr_notes ?? ""),
      csrName: String(row.csr_name ?? "")
    } : null
  };
}
function buildDashboard(sessions) {
  const active = sessions.filter((s) => !s.deletedAt);
  const assessed = active.filter((s) => s.csrAssessment?.outcome);
  const sold = assessed.filter((s) => s.csrAssessment?.outcome === "purchased");
  const revenueToday = sold.reduce((sum, s) => sum + (s.csrAssessment?.purchaseAmount ?? 0), 0);
  const csrMap = /* @__PURE__ */ new Map();
  for (const s of assessed) {
    const name = s.csrAssessment?.csrName || "Unassigned";
    const cur = csrMap.get(name) ?? {
      interactions: 0,
      sold: 0,
      revenue: 0
    };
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
      avgReadiness: active.length ? Math.round(readinessSum / active.length) : 0
    },
    csrPerformance: Array.from(csrMap.entries()).map(([name, v]) => ({
      name,
      ...v,
      convRate: percent(v.sold, v.interactions)
    })),
    focus: {
      total: active.length,
      blueLight: percent(active.filter((s) => s.score.lensFlags.includes("blue-light")).length, active.length),
      progressive: percent(active.filter((s) => s.score.lensFlags.includes("progressive check")).length, active.length),
      premiumBudget: percent(active.filter((s) => ["premium", "luxury"].includes(s.score.budgetTier)).length, active.length),
      highUrgency: percent(active.filter((s) => s.score.urgency === "high").length, active.length),
      backupPair: percent(active.filter((s) => s.score.lensFlags.includes("backup pair opp.")).length, active.length),
      newPatient: percent(active.filter((s) => s.isNewPatient).length, active.length)
    },
    sessions
  };
}
const getAdminDashboard_createServerFn_handler = createServerRpc({
  id: "bd91712aa12a864ae43341e860d6d1c64b91b59ae5ce60ea0dbdc10eee9819c1",
  name: "getAdminDashboard",
  filename: "src/lib/admin.functions.ts"
}, (opts) => getAdminDashboard.__executeServer(opts));
const getAdminDashboard = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  includeDeleted: z.boolean().optional().default(false)
}).parse(input)).handler(getAdminDashboard_createServerFn_handler, async ({
  data
}) => {
  const user = requireAdmin(data.token);
  const bounds = dayBounds(data.date);
  let query = supabaseAdmin.from("sessions").select("id, tenant_id, timestamp, is_new_patient, contact_name, contact_phone, contact_email, purchase_readiness, urgency, budget_tier, frame_style, face_shape, color_pref, usage_env, lens_flags, csr_outcome, csr_purchase_amount, csr_invoice_number, csr_purchase_type, csr_no_sale_reason, csr_followup_note, csr_notes, csr_name, deleted_at").gte("timestamp", bounds.start).lte("timestamp", bounds.end).order("timestamp", {
    ascending: false
  });
  if (user.tenantId) query = query.eq("tenant_id", user.tenantId);
  if (!data.includeDeleted) query = query.is("deleted_at", null);
  const {
    data: rows,
    error
  } = await query;
  if (error) throw new Error("Could not load admin dashboard");
  return buildDashboard((rows ?? []).map((row) => mapSession(row)));
});
const getDevTenants_createServerFn_handler = createServerRpc({
  id: "5fe45f8a908275972f9f4652dc05fb3f3cc0ab8ea84f10ca02a01e4993698fdd",
  name: "getDevTenants",
  filename: "src/lib/admin.functions.ts"
}, (opts) => getDevTenants.__executeServer(opts));
const getDevTenants = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10)
}).parse(input)).handler(getDevTenants_createServerFn_handler, async ({
  data
}) => {
  requireDev(data.token);
  const {
    data: tenants,
    error
  } = await supabaseAdmin.from("tenants").select("id, account_code, name, address, status, created_at").order("created_at", {
    ascending: false
  });
  if (error) throw new Error("Could not load tenants");
  const ids = (tenants ?? []).map((t) => t.id);
  if (!ids.length) return [];
  const [{
    data: sessions
  }, {
    data: users
  }] = await Promise.all([supabaseAdmin.from("sessions").select("tenant_id").in("tenant_id", ids).is("deleted_at", null), supabaseAdmin.from("users").select("tenant_id").in("tenant_id", ids).eq("is_active", 1)]);
  const sc = /* @__PURE__ */ new Map();
  const uc = /* @__PURE__ */ new Map();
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
    created_at: t.created_at
  }));
});
const getTenantDetails_createServerFn_handler = createServerRpc({
  id: "fa6e8945734db5569224d96d06d23c2821ac3f5124ed91a1be0470e14ef7eedd",
  name: "getTenantDetails",
  filename: "src/lib/admin.functions.ts"
}, (opts) => getTenantDetails.__executeServer(opts));
const getTenantDetails = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  tenantId: z.number()
}).parse(input)).handler(getTenantDetails_createServerFn_handler, async ({
  data
}) => {
  requireDev(data.token);
  const [{
    data: tenant,
    error
  }, {
    data: users
  }, {
    count: sessionCount
  }] = await Promise.all([supabaseAdmin.from("tenants").select("id, account_code, name, address, status, primary_color, accent_color, welcome_msg, logo_url, created_at").eq("id", data.tenantId).single(), supabaseAdmin.from("users").select("id, username, display_name, email, role, is_active").eq("tenant_id", data.tenantId).order("role", {
    ascending: false
  }), supabaseAdmin.from("sessions").select("id", {
    count: "exact",
    head: true
  }).eq("tenant_id", data.tenantId).is("deleted_at", null)]);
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
      is_active: u.is_active === 1
    }))
  };
});
const updateTenantDetails_createServerFn_handler = createServerRpc({
  id: "da91779a814abd9d509f07235ff7dd975a539d0cd7161b912b1069095e7b58bd",
  name: "updateTenantDetails",
  filename: "src/lib/admin.functions.ts"
}, (opts) => updateTenantDetails.__executeServer(opts));
const updateTenantDetails = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  tenantId: z.number(),
  accountCode: z.string().min(1).max(100),
  name: z.string().min(1).max(200),
  address: z.string().default(""),
  status: z.enum(["active", "suspended", "disabled"]),
  logoUrl: z.string().default(""),
  primaryColor: z.string().default("#003087"),
  accentColor: z.string().default("#CC0000"),
  welcomeMsg: z.string().default("")
}).parse(input)).handler(updateTenantDetails_createServerFn_handler, async ({
  data
}) => {
  requireDev(data.token);
  const {
    data: existing
  } = await supabaseAdmin.from("tenants").select("id").eq("account_code", data.accountCode).neq("id", data.tenantId).maybeSingle();
  if (existing) throw new Error("Account code already in use by another tenant");
  const validHex = (c, fallback) => /^#[0-9a-fA-F]{6}$/i.test(c) ? c : fallback;
  const {
    error
  } = await supabaseAdmin.from("tenants").update({
    account_code: data.accountCode,
    name: data.name,
    address: data.address || null,
    status: data.status,
    logo_url: data.logoUrl || null,
    primary_color: validHex(data.primaryColor, "#003087"),
    accent_color: validHex(data.accentColor, "#CC0000"),
    welcome_msg: data.welcomeMsg || null,
    updated_at: Math.floor(Date.now() / 1e3)
  }).eq("id", data.tenantId);
  if (error) throw new Error("Could not update tenant");
  return {
    ok: true
  };
});
const createDevTenant_createServerFn_handler = createServerRpc({
  id: "be66476e609a7a9d11d6c7020badde0e30e32bab86a98ca60c9e5c2de98cad69",
  name: "createDevTenant",
  filename: "src/lib/admin.functions.ts"
}, (opts) => createDevTenant.__executeServer(opts));
const createDevTenant = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  accountCode: z.string().min(1).max(100),
  name: z.string().min(1).max(200),
  address: z.string().optional().default(""),
  adminEmail: z.string().email(),
  csrEmail: z.string().email(),
  adminPin: z.string().regex(/^\d{4}$/),
  csrPin: z.string().regex(/^\d{4}$/)
}).parse(input)).handler(createDevTenant_createServerFn_handler, async ({
  data
}) => {
  requireDev(data.token);
  const {
    data: existing
  } = await supabaseAdmin.from("tenants").select("id").eq("account_code", data.accountCode).maybeSingle();
  if (existing) throw new Error("Account code already exists");
  const {
    data: tenant,
    error
  } = await supabaseAdmin.from("tenants").insert({
    account_code: data.accountCode,
    name: data.name,
    address: data.address || null,
    status: "active",
    primary_color: "#003087",
    accent_color: "#CC0000"
  }).select("id, account_code").single();
  if (error || !tenant) throw new Error("Could not create tenant");
  const [adminPinHash, csrPinHash] = await Promise.all([bcrypt.hash(data.adminPin, 10), bcrypt.hash(data.csrPin, 10)]);
  await Promise.all([supabaseAdmin.from("users").insert({
    tenant_id: tenant.id,
    username: data.adminEmail,
    email: data.adminEmail,
    role: "admin",
    pin_hash: adminPinHash,
    display_name: "Admin",
    is_active: 1
  }), supabaseAdmin.from("users").insert({
    tenant_id: tenant.id,
    username: data.csrEmail,
    email: data.csrEmail,
    role: "csr",
    pin_hash: csrPinHash,
    display_name: "CSR",
    is_active: 1
  })]);
  return {
    id: tenant.id,
    accountCode: tenant.account_code
  };
});
const updateTenantStatus_createServerFn_handler = createServerRpc({
  id: "f4c08ca0cdeb637e70fc83c4cb247f3101cd8d57bf4d429834e5898f80f7a094",
  name: "updateTenantStatus",
  filename: "src/lib/admin.functions.ts"
}, (opts) => updateTenantStatus.__executeServer(opts));
const updateTenantStatus = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  tenantId: z.number(),
  status: z.enum(["active", "suspended", "disabled"])
}).parse(input)).handler(updateTenantStatus_createServerFn_handler, async ({
  data
}) => {
  requireDev(data.token);
  const {
    error
  } = await supabaseAdmin.from("tenants").update({
    status: data.status,
    updated_at: Math.floor(Date.now() / 1e3)
  }).eq("id", data.tenantId);
  if (error) throw new Error("Could not update tenant status");
  return {
    ok: true
  };
});
const updateTenantUser_createServerFn_handler = createServerRpc({
  id: "584436c2b107e80dec089e9245acefbe7980483596a2d0892f95dfcf4b94fb31",
  name: "updateTenantUser",
  filename: "src/lib/admin.functions.ts"
}, (opts) => updateTenantUser.__executeServer(opts));
const updateTenantUser = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  userId: z.number(),
  tenantId: z.number(),
  username: z.string().min(1).max(255),
  displayName: z.string().max(255).default(""),
  email: z.string().email().max(255),
  role: z.enum(["admin", "csr"]),
  isActive: z.boolean()
}).parse(input)).handler(updateTenantUser_createServerFn_handler, async ({
  data
}) => {
  requireDev(data.token);
  const {
    error
  } = await supabaseAdmin.from("users").update({
    username: data.username,
    display_name: data.displayName || null,
    email: data.email,
    role: data.role,
    is_active: data.isActive ? 1 : 0
  }).eq("id", data.userId).eq("tenant_id", data.tenantId);
  if (error) throw new Error("Could not update user");
  return {
    ok: true
  };
});
const resetUserPin_createServerFn_handler = createServerRpc({
  id: "80e0e022f8c7a4ba7e1543f04829927225ac27fbb1fdd1e972900498e87163bf",
  name: "resetUserPin",
  filename: "src/lib/admin.functions.ts"
}, (opts) => resetUserPin.__executeServer(opts));
const resetUserPin = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  userId: z.number(),
  tenantId: z.number(),
  pin: z.string().regex(/^\d{4}$/)
}).parse(input)).handler(resetUserPin_createServerFn_handler, async ({
  data
}) => {
  requireDev(data.token);
  const pinHash = await bcrypt.hash(data.pin, 10);
  const {
    error
  } = await supabaseAdmin.from("users").update({
    pin_hash: pinHash
  }).eq("id", data.userId).eq("tenant_id", data.tenantId);
  if (error) throw new Error("Could not reset PIN");
  return {
    ok: true
  };
});
const resetUserPassword_createServerFn_handler = createServerRpc({
  id: "ad94b442b4b58a20ca59ea52c0cf0af5c7ea7f1cb1b349c7ee7cba93b5934138",
  name: "resetUserPassword",
  filename: "src/lib/admin.functions.ts"
}, (opts) => resetUserPassword.__executeServer(opts));
const resetUserPassword = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  userId: z.number(),
  tenantId: z.number(),
  password: z.string().min(8).max(255)
}).parse(input)).handler(resetUserPassword_createServerFn_handler, async ({
  data
}) => {
  requireDev(data.token);
  const passwordHash = await bcrypt.hash(data.password, 10);
  const {
    error
  } = await supabaseAdmin.from("users").update({
    password_hash: passwordHash
  }).eq("id", data.userId).eq("tenant_id", data.tenantId);
  if (error) throw new Error("Could not reset password");
  return {
    ok: true
  };
});
const emulateTenant_createServerFn_handler = createServerRpc({
  id: "aecf10eac58b7c211bc2ce8cadc4737868e40e5f083d0e73595ef598d42ed692",
  name: "emulateTenant",
  filename: "src/lib/admin.functions.ts"
}, (opts) => emulateTenant.__executeServer(opts));
const emulateTenant = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  tenantId: z.number()
}).parse(input)).handler(emulateTenant_createServerFn_handler, async ({
  data
}) => {
  const dev = requireDev(data.token);
  const {
    data: tenant,
    error
  } = await supabaseAdmin.from("tenants").select("id, account_code, name, address, primary_color, accent_color, welcome_msg, logo_url").eq("id", data.tenantId).single();
  if (error || !tenant) throw new Error("Tenant not found");
  const {
    data: adminUser
  } = await supabaseAdmin.from("users").select("id, display_name, email").eq("tenant_id", data.tenantId).eq("role", "admin").eq("is_active", 1).maybeSingle();
  await supabaseAdmin.from("emulation_log").insert({
    dev_user_id: dev.userId,
    tenant_id: data.tenantId,
    started_at: Math.floor(Date.now() / 1e3)
  });
  const payload = {
    userId: adminUser?.id ?? 0,
    role: "admin",
    tenantId: data.tenantId,
    displayName: `[Emulating] ${tenant.name}`
  };
  const emulationToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "8h"
  });
  return {
    token: emulationToken,
    user: {
      ...payload,
      email: adminUser?.email ?? ""
    },
    tenant: {
      id: tenant.id,
      accountCode: tenant.account_code,
      name: tenant.name,
      address: tenant.address ?? "",
      welcomeMsg: tenant.welcome_msg ?? "",
      primaryColor: tenant.primary_color ?? "#003087",
      accentColor: tenant.accent_color ?? "#CC0000",
      logoUrl: tenant.logo_url ?? ""
    }
  };
});
const getEmulationLog_createServerFn_handler = createServerRpc({
  id: "3ee49da4d36ab94f79df819c6919c183f12742982f6300ce85776f06864af392",
  name: "getEmulationLog",
  filename: "src/lib/admin.functions.ts"
}, (opts) => getEmulationLog.__executeServer(opts));
const getEmulationLog = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10)
}).parse(input)).handler(getEmulationLog_createServerFn_handler, async ({
  data
}) => {
  requireDev(data.token);
  const {
    data: logs,
    error
  } = await supabaseAdmin.from("emulation_log").select("id, dev_user_id, tenant_id, started_at, ended_at").order("started_at", {
    ascending: false
  }).limit(100);
  if (error) throw new Error("Could not load emulation log");
  if (!logs?.length) return [];
  const devUserIds = [...new Set(logs.map((l) => l.dev_user_id))];
  const tenantIds = [...new Set(logs.map((l) => l.tenant_id))];
  const [{
    data: devUsers
  }, {
    data: tenants
  }] = await Promise.all([supabaseAdmin.from("users").select("id, username, display_name").in("id", devUserIds), supabaseAdmin.from("tenants").select("id, name").in("id", tenantIds)]);
  const userMap = new Map((devUsers ?? []).map((u) => [u.id, u.username || u.display_name || String(u.id)]));
  const tenantMap = new Map((tenants ?? []).map((t) => [t.id, t.name]));
  return logs.map((l) => ({
    id: l.id,
    dev_username: userMap.get(l.dev_user_id) ?? String(l.dev_user_id),
    tenant_name: tenantMap.get(l.tenant_id) ?? String(l.tenant_id),
    started_at: l.started_at,
    ended_at: l.ended_at
  }));
});
export {
  createDevTenant_createServerFn_handler,
  emulateTenant_createServerFn_handler,
  getAdminDashboard_createServerFn_handler,
  getDevTenants_createServerFn_handler,
  getEmulationLog_createServerFn_handler,
  getTenantDetails_createServerFn_handler,
  resetUserPassword_createServerFn_handler,
  resetUserPin_createServerFn_handler,
  updateTenantDetails_createServerFn_handler,
  updateTenantStatus_createServerFn_handler,
  updateTenantUser_createServerFn_handler
};
