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
const submitContactRequest_createServerFn_handler = createServerRpc({
  id: "fbaaeece99b2a6e0e7f784ac00cd87823d5155c1dc258d50c844c46fdfda3548",
  name: "submitContactRequest",
  filename: "src/lib/contact.functions.ts"
}, (opts) => submitContactRequest.__executeServer(opts));
const submitContactRequest = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(1).max(1200)
}).parse(input)).handler(submitContactRequest_createServerFn_handler, async ({
  data
}) => {
  const {
    error
  } = await supabaseAdmin.from("contact_submissions").insert({
    name: data.name,
    email: data.email,
    message: data.message,
    created_at: Math.floor(Date.now() / 1e3)
  });
  if (error) throw new Error("Failed to send. Please try again.");
  return {
    ok: true
  };
});
export {
  submitContactRequest_createServerFn_handler
};
