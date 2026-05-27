import { c as createServerRpc, s as supabaseAdmin } from "./client.server-Cg8GFQtY.js";
import { a as createServerFn } from "../server.js";
import { z } from "zod";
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
const pick = (map, k, fallback) => k !== void 0 && map[k] !== void 0 ? map[k] : fallback;
function scoreAnswers(ans) {
  const pr = pick({ a: 25, b: 18, c: 8, d: 15 }, ans.q4, 0) + pick({ a: 5, b: 15, c: 25, d: 35 }, ans.q6, 0) + pick({ a: 8, b: 18, c: 28, d: 40 }, ans.q8, 0);
  const lensFlags = [];
  if (ans.q3 === "c" || ans.q3 === "d") lensFlags.push("blue-light");
  if (ans.q1 === "c") lensFlags.push("backup pair opp.");
  if (ans.q6 === "c" || ans.q6 === "d") lensFlags.push("progressive check");
  if (ans.q1 === "a") lensFlags.push("premium coatings");
  if (ans.q3 === "d") lensFlags.push("transitions");
  return {
    purchaseReadiness: Math.min(100, Math.round(pr)),
    urgency: pick({ a: "low", b: "low", c: "medium", d: "high" }, ans.q6, "medium"),
    budgetTier: pick({ a: "value", b: "mid", c: "premium", d: "luxury" }, ans.q8, "mid"),
    frameStyle: pick(
      { a: "Classic & Polished", b: "Modern & Bold", c: "Relaxed & Practical", d: "Creative & Unique" },
      ans.q2,
      "Classic & Polished"
    ),
    faceShape: pick({ a: "Round", b: "Oval", c: "Square", d: "Heart/Diamond" }, ans.q9, "Oval"),
    colorPref: pick(
      { a: "Classic blacks & darks", b: "Warm browns & tortoise", c: "Metallics", d: "Bold & bright" },
      ans.q10,
      "Classic blacks & darks"
    ),
    usageEnv: pick(
      { a: "Office/screens", b: "Outdoors & active", c: "Everywhere", d: "Formal/professional" },
      ans.q12,
      "Everywhere"
    ),
    lensFlags
  };
}
const RECORD_LIMIT = 1e3;
const getPublicTenant_createServerFn_handler = createServerRpc({
  id: "330e341a63b5ca477914ec16f753e658e892531a3d915070a979234a5eb026a7",
  name: "getPublicTenant",
  filename: "src/lib/intake.functions.ts"
}, (opts) => getPublicTenant.__executeServer(opts));
const getPublicTenant = createServerFn({
  method: "GET"
}).inputValidator((input) => z.object({
  code: z.string().min(1).max(64)
}).parse(input)).handler(getPublicTenant_createServerFn_handler, async ({
  data
}) => {
  const {
    data: t,
    error
  } = await supabaseAdmin.from("tenants").select("name, welcome_msg, primary_color, accent_color, logo_url, status").eq("account_code", data.code).eq("status", "active").maybeSingle();
  if (error || !t) throw new Error("Store not found");
  return {
    name: t.name,
    welcomeMsg: t.welcome_msg ?? "",
    primaryColor: t.primary_color ?? "#003087",
    accentColor: t.accent_color ?? "#CC0000",
    logoUrl: t.logo_url ?? ""
  };
});
const ContactSchema = z.object({
  name: z.string().max(120).optional().default(""),
  phone: z.string().max(40).optional().default(""),
  email: z.string().max(255).optional().default("")
});
const AnswerSchema = z.enum(["a", "b", "c", "d"]).optional();
const AnswersSchema = z.object({
  q1: AnswerSchema,
  q2: AnswerSchema,
  q3: AnswerSchema,
  q4: AnswerSchema,
  q5: AnswerSchema,
  q6: AnswerSchema,
  q7: AnswerSchema,
  q8: AnswerSchema,
  q9: AnswerSchema,
  q10: AnswerSchema,
  q11: AnswerSchema,
  q12: AnswerSchema
});
function generateSessionId() {
  return "ps-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
}
const submitPublicIntake_createServerFn_handler = createServerRpc({
  id: "0371f67492bd6afff4f7501fb4b957c154be18b48fc898d52ff5527f84a426c9",
  name: "submitPublicIntake",
  filename: "src/lib/intake.functions.ts"
}, (opts) => submitPublicIntake.__executeServer(opts));
const submitPublicIntake = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  accountCode: z.string().min(1).max(64),
  isNewPatient: z.boolean().optional().default(false),
  contact: ContactSchema.optional().default({
    name: "",
    phone: "",
    email: ""
  }),
  answers: AnswersSchema
}).parse(input)).handler(submitPublicIntake_createServerFn_handler, async ({
  data
}) => {
  const {
    data: tenant,
    error: tenantErr
  } = await supabaseAdmin.from("tenants").select("id, status").eq("account_code", data.accountCode).eq("status", "active").maybeSingle();
  if (tenantErr || !tenant) throw new Error("Store not found");
  const {
    count
  } = await supabaseAdmin.from("sessions").select("id", {
    count: "exact",
    head: true
  }).eq("tenant_id", tenant.id).is("deleted_at", null);
  if ((count ?? 0) >= RECORD_LIMIT) {
    throw new Error("Record limit reached. Please speak to a staff member.");
  }
  const score = scoreAnswers(data.answers);
  const now = Math.floor(Date.now() / 1e3);
  const {
    error: insertErr
  } = await supabaseAdmin.from("sessions").insert({
    id: generateSessionId(),
    tenant_id: tenant.id,
    timestamp: now,
    is_new_patient: data.isNewPatient ? 1 : 0,
    contact_name: data.contact.name ?? "",
    contact_phone: data.contact.phone ?? "",
    contact_email: data.contact.email ?? "",
    answers: JSON.stringify(data.answers),
    purchase_readiness: score.purchaseReadiness,
    urgency: score.urgency,
    budget_tier: score.budgetTier,
    frame_style: score.frameStyle,
    face_shape: score.faceShape,
    color_pref: score.colorPref,
    usage_env: score.usageEnv,
    lens_flags: JSON.stringify(score.lensFlags),
    created_at: now,
    updated_at: now
  });
  if (insertErr) throw new Error("Could not save your form");
  return {
    ok: true,
    score
  };
});
export {
  getPublicTenant_createServerFn_handler,
  submitPublicIntake_createServerFn_handler
};
