import { c as createServerRpc, s as supabaseAdmin } from "./client.server-Cg8GFQtY.js";
import { a as createServerFn } from "../server.js";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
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
function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "8h"
  });
}
function adminUsername() {
  const username = process.env.PATIENT_IQ_ADMIN_USERNAME?.trim();
  if (!username) throw new Error("Admin login is not configured");
  return username;
}
function adminPassword() {
  const password = process.env.PATIENT_IQ_ADMIN_PASSWORD;
  if (!password) throw new Error("Admin login is not configured");
  return password;
}
function usernameMatches(value, expected) {
  return value.trim().toLowerCase() === expected.trim().toLowerCase();
}
async function findConfiguredAdminUser(username = adminUsername()) {
  const {
    data,
    error
  } = await supabaseAdmin.from("users").select("id, username, email, password_hash, display_name, is_active").eq("role", "dev").eq("is_active", 1).order("created_at", {
    ascending: false
  });
  if (error) throw new Error("Admin login failed");
  return (data ?? []).find((row) => usernameMatches(row.username ?? "", username) || usernameMatches(row.email ?? "", username)) ?? null;
}
async function saveConfiguredAdminPassword(passwordHash) {
  const username = adminUsername();
  const existing = await findConfiguredAdminUser(username);
  const email = username.includes("@") ? username.toLowerCase() : "";
  if (existing) {
    const {
      data: data2,
      error: error2
    } = await supabaseAdmin.from("users").update({
      password_hash: passwordHash
    }).eq("id", Number(existing.id)).select("id, username, email, password_hash, display_name, is_active").single();
    if (error2 || !data2) throw new Error("Could not save admin password");
    return data2;
  }
  const {
    data,
    error
  } = await supabaseAdmin.from("users").insert({
    tenant_id: null,
    username,
    role: "dev",
    pin_hash: "",
    password_hash: passwordHash,
    display_name: "Host Admin",
    email,
    is_active: 1
  }).select("id, username, email, password_hash, display_name, is_active").single();
  if (error || !data) throw new Error("Could not save admin password");
  return data;
}
async function verifyConfiguredAdminPassword(password) {
  const existing = await findConfiguredAdminUser();
  if (existing?.password_hash) {
    const ok = await bcrypt.compare(password, existing.password_hash);
    if (!ok) throw new Error("Invalid credentials");
    return existing;
  }
  if (password !== adminPassword()) throw new Error("Invalid credentials");
  const passwordHash = await bcrypt.hash(password, 10);
  return saveConfiguredAdminPassword(passwordHash);
}
const loginWithPin_createServerFn_handler = createServerRpc({
  id: "eb443cb4d4db008126a834365cd1bf193abe2d722427d86fea21a647c311f95b",
  name: "loginWithPin",
  filename: "src/lib/auth.functions.ts"
}, (opts) => loginWithPin.__executeServer(opts));
const loginWithPin = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  email: z.string().email().max(255),
  pin: z.string().min(4).max(8).regex(/^\d+$/)
}).parse(input)).handler(loginWithPin_createServerFn_handler, async ({
  data
}) => {
  const {
    data: user,
    error
  } = await supabaseAdmin.from("users").select("id, tenant_id, role, pin_hash, display_name, username, email, is_active").ilike("email", data.email.trim()).eq("is_active", 1).maybeSingle();
  if (error || !user) {
    throw new Error("Invalid credentials");
  }
  const ok = await bcrypt.compare(data.pin, user.pin_hash);
  if (!ok) throw new Error("Invalid credentials");
  let tenant = null;
  if (user.tenant_id) {
    const {
      data: t
    } = await supabaseAdmin.from("tenants").select("id, account_code, name, address, welcome_msg, primary_color, accent_color, logo_url, status").eq("id", user.tenant_id).maybeSingle();
    if (!t) throw new Error("Tenant not found");
    if (t.status !== "active") throw new Error(`Account is ${t.status}`);
    tenant = {
      id: t.id,
      accountCode: t.account_code,
      name: t.name,
      address: t.address ?? "",
      welcomeMsg: t.welcome_msg ?? "",
      primaryColor: t.primary_color ?? "#003087",
      accentColor: t.accent_color ?? "#CC0000",
      logoUrl: t.logo_url ?? ""
    };
  }
  const payload = {
    userId: Number(user.id),
    role: user.role,
    tenantId: user.tenant_id ? Number(user.tenant_id) : null,
    displayName: user.display_name || user.username || "User"
  };
  return {
    token: signToken(payload),
    user: {
      ...payload,
      email: user.email ?? ""
    },
    tenant
  };
});
const loginAdminWithPassword_createServerFn_handler = createServerRpc({
  id: "76cec20844bd109ab7070960af8dd005dd9eac092affe121c9e4100b9dcf3131",
  name: "loginAdminWithPassword",
  filename: "src/lib/auth.functions.ts"
}, (opts) => loginAdminWithPassword.__executeServer(opts));
const loginAdminWithPassword = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  username: z.string().trim().min(1).max(255),
  password: z.string().min(1).max(255)
}).parse(input)).handler(loginAdminWithPassword_createServerFn_handler, async ({
  data
}) => {
  if (!usernameMatches(data.username, adminUsername())) {
    throw new Error("Invalid credentials");
  }
  const admin = await verifyConfiguredAdminPassword(data.password);
  const payload = {
    userId: Number(admin.id),
    role: "dev",
    tenantId: null,
    displayName: admin.display_name || "Host Admin"
  };
  return {
    token: signToken(payload),
    user: {
      ...payload,
      email: admin.email ?? ""
    },
    tenant: null
  };
});
const changeAdminPassword_createServerFn_handler = createServerRpc({
  id: "e2228e7836c05d4a6b0d44462b34d22dfabc227aae95f5a31c52a7c579d3d684",
  name: "changeAdminPassword",
  filename: "src/lib/auth.functions.ts"
}, (opts) => changeAdminPassword.__executeServer(opts));
const changeAdminPassword = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  currentPassword: z.string().min(1).max(255),
  newPassword: z.string().min(8).max(255)
}).parse(input)).handler(changeAdminPassword_createServerFn_handler, async ({
  data
}) => {
  let decoded;
  try {
    decoded = jwt.verify(data.token, process.env.JWT_SECRET);
  } catch {
    throw new Error("Not authenticated");
  }
  if (decoded.role !== "dev") throw new Error("Forbidden");
  await verifyConfiguredAdminPassword(data.currentPassword);
  const passwordHash = await bcrypt.hash(data.newPassword, 10);
  await saveConfiguredAdminPassword(passwordHash);
  return {
    ok: true
  };
});
const verifyTokenFn_createServerFn_handler = createServerRpc({
  id: "eb33c5e6687987286154bff9b0de8dc80ec371ad759277d7cf09ac77bde36038",
  name: "verifyTokenFn",
  filename: "src/lib/auth.functions.ts"
}, (opts) => verifyTokenFn.__executeServer(opts));
const verifyTokenFn = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10)
}).parse(input)).handler(verifyTokenFn_createServerFn_handler, async ({
  data
}) => {
  try {
    const decoded = jwt.verify(data.token, process.env.JWT_SECRET);
    const {
      data: user
    } = await supabaseAdmin.from("users").select("email, is_active").eq("id", decoded.userId).maybeSingle();
    if (!user || user.is_active !== 1) return null;
    return {
      ...decoded,
      email: user.email ?? ""
    };
  } catch {
    return null;
  }
});
export {
  changeAdminPassword_createServerFn_handler,
  loginAdminWithPassword_createServerFn_handler,
  loginWithPin_createServerFn_handler,
  verifyTokenFn_createServerFn_handler
};
