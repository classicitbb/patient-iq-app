import { c as createSsrRpc } from "./createSsrRpc-MbvCcXGj.js";
import { a as createServerFn } from "../server.js";
import { z } from "zod";
const loginWithPin = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  email: z.string().email().max(255),
  pin: z.string().min(4).max(8).regex(/^\d+$/)
}).parse(input)).handler(createSsrRpc("eb443cb4d4db008126a834365cd1bf193abe2d722427d86fea21a647c311f95b"));
const loginAdminWithPassword = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  username: z.string().trim().min(1).max(255),
  password: z.string().min(1).max(255)
}).parse(input)).handler(createSsrRpc("76cec20844bd109ab7070960af8dd005dd9eac092affe121c9e4100b9dcf3131"));
const changeAdminPassword = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10),
  currentPassword: z.string().min(1).max(255),
  newPassword: z.string().min(8).max(255)
}).parse(input)).handler(createSsrRpc("e2228e7836c05d4a6b0d44462b34d22dfabc227aae95f5a31c52a7c579d3d684"));
createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  token: z.string().min(10)
}).parse(input)).handler(createSsrRpc("eb33c5e6687987286154bff9b0de8dc80ec371ad759277d7cf09ac77bde36038"));
export {
  loginWithPin as a,
  changeAdminPassword as c,
  loginAdminWithPassword as l
};
