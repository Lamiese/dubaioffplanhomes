// Deploy as a Cloudflare Worker module. Set TURNSTILE_SECRET and
// FORMSPREE_URL as Worker secrets (a NEW, unpublished Formspree endpoint).
const ORIGINS = ["https://www.dubaioffplanhomes.com", "https://dubaioffplanhomes.com"];
const HOSTS = ORIGINS.map(x => new URL(x).hostname);
const MAX_BODY = 32768;
const FIELDS = ["name", "first", "last", "firstName", "lastName", "email", "phone", "budget", "message", "project", "property", "area", "interest", "purpose", "unit_type", "document_requested", "request", "code", "country", "page"];
function headers(origin) {
  return { "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Vary": "Origin", "Cache-Control": "no-store" };
}
function reply(request, origin, body, status) {
  const json = (request.headers.get("Accept") || "").includes("application/json") ||
    (request.headers.get("Content-Type") || "").includes("application/json");
  if (json || request.method !== "POST") return new Response(JSON.stringify(body), {
    status, headers: { ...headers(origin), "Content-Type": "application/json" } });
  let page = ORIGINS[0] + "/";
  try { const ref = new URL(request.headers.get("Referer")); if (ORIGINS.includes(ref.origin)) page = ref.origin + ref.pathname; } catch {}
  return new Response(null, { status: 303, headers: { ...headers(origin), Location: page + (body.ok ? "?enquiry=sent#enquire" : "?enquiry=failed#enquire") } });
}
function endpoint(value) {
  try { const u = new URL(value); return u.protocol === "https:" && u.hostname === "formspree.io" && !u.username && !u.password && !u.port && /^\/f\/[a-zA-Z0-9]+$/.test(u.pathname) && !u.search && !u.hash; } catch { return false; }
}
async function readBody(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("empty");
  let size = 0, chunks = [];
  try { for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > MAX_BODY) { await reader.cancel(); throw new Error("large"); } chunks.push(value); } } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const type = request.headers.get("Content-Type") || "";
  const body = new Response(bytes, { headers: { "Content-Type": type } });
  if (type.includes("application/json")) {
    const data = await body.json();
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("invalid");
    return data;
  }
  if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)/i.test(type)) throw new Error("unsupported");
  return Object.fromEntries(await body.formData());
}
async function verify(token, ip, secret) {
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  if (!res.ok) throw new Error("verification unavailable");
  const result = await res.json();
  return result.success === true && HOSTS.includes(result.hostname);
}
function clean(data) {
  const out = {};
  for (const key of FIELDS) {
    if (typeof data[key] === "string") out[key] = data[key].trim().slice(0, key === "message" ? 4000 : 500);
  }
  out.name = out.name || [out.first || out.firstName, out.last || out.lastName].filter(Boolean).join(" ");
  out.phone = (out.phone || "").replace(/[\s().-]/g, "");
  if (!out.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email || "") || !/^\+[1-9]\d{7,14}$/.test(out.phone)) return null;
  try { const u = new URL(out.page || "/", ORIGINS[0]); out.page = ORIGINS.includes(u.origin) ? u.origin + u.pathname : ORIGINS[0] + "/"; } catch { out.page = ORIGINS[0] + "/"; }
  out._subject = "Dubai Off Plan Homes enquiry";
  return out;
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const fail = (status, error) => reply(request, origin, { ok: false, error }, status);
    if (origin && !ORIGINS.includes(origin)) return new Response("Not allowed", { status: 403, headers: headers(origin) });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: headers(origin) });
    if (request.method !== "POST") return fail(405, "Method not allowed");
    if (!env.TURNSTILE_SECRET || !endpoint(env.FORMSPREE_URL)) return fail(503, "Enquiries are temporarily unavailable.");
    let data;
    try { data = await readBody(request); } catch { return fail(400, "Invalid enquiry."); }
    if (data._gotcha || data.website) return reply(request, origin, { ok: true, delivered: false }, 200);
    const token = data["cf-turnstile-response"];
    if (typeof token !== "string" || !token || token.length > 2048) return fail(403, "Please complete the security check.");
    const lead = clean(data);
    if (!lead) return fail(422, "Please enter your name, email and international phone number.");
    try {
      if (!await verify(token, request.headers.get("CF-Connecting-IP"), env.TURNSTILE_SECRET)) return fail(403, "The security check failed. Please try again.");
      const result = await fetch(env.FORMSPREE_URL, { method: "POST", redirect: "error", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(lead) });
      if (!result.ok) return fail(503, "Your enquiry could not be sent. Please try again.");
      return reply(request, origin, { ok: true, delivered: true }, 200);
    } catch { return fail(503, "Your enquiry could not be sent. Please try again."); }
  }
};
