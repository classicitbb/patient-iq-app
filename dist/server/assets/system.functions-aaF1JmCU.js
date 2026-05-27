import { c as createServerRpc, s as supabaseAdmin } from "./client.server-Cg8GFQtY.js";
import { a as createServerFn } from "../server.js";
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
const getSystemStats_createServerFn_handler = createServerRpc({
  id: "eacca41b9ad9c78a424028a850044b48f7fdacaf046ee3c13ba30c90ce56dad5",
  name: "getSystemStats",
  filename: "src/lib/system.functions.ts"
}, (opts) => getSystemStats.__executeServer(opts));
const getSystemStats = createServerFn({
  method: "GET"
}).handler(getSystemStats_createServerFn_handler, async () => {
  const started = Date.now();
  let dbOk = false;
  let dbErr;
  try {
    const {
      error
    } = await supabaseAdmin.from("tenants").select("id", {
      count: "exact",
      head: true
    }).limit(1);
    if (error) dbErr = error.message;
    else dbOk = true;
  } catch (e) {
    dbErr = e instanceof Error ? e.message : String(e);
  }
  return {
    ok: dbOk,
    time: (/* @__PURE__ */ new Date()).toISOString(),
    db: {
      ok: dbOk,
      latencyMs: Date.now() - started,
      error: dbErr
    },
    env: {
      hasJwtSecret: !!process.env.JWT_SECRET,
      hasServiceRole: !!process.env.PATIENT_IQ_SUPABASE_SERVICE_ROLE_KEY,
      nodeEnv: "production"
    }
  };
});
export {
  getSystemStats_createServerFn_handler
};
