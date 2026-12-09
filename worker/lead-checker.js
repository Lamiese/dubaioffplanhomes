/*
  Dubai Off Plan Homes: lead checker (Cloudflare Worker)

  Every website form sends here instead of straight to Formspree.
  The worker checks the Cloudflare Turnstile pass code, and only forwards
  genuine enquiries to the private Formspree form. Bots never see that address.

  Settings to add in Cloudflare (Worker > Settings > Variables and Secrets):
    TURNSTILE_SECRET  (type: Secret) the Turnstile Secret Key
    FORMSPREE_URL     (type: Secret) the new Formspree form address, e.g. https://formspree.io/f/abcd1234
*/

const ALLOWED_ORIGINS = [
  "https://www.dubaioffplanhomes.com",
  "https://dubaioffplanhomes.com",
];
const ALLOWED_HOSTNAMES = ["www.dubaioffplanhomes.com", "dubaioffplanhomes.com"];
const SITE = "https://www.dubaioffplanhomes.com/";

function cors(origin) {
  const allow = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...cors(origin) },
  });
}

// Send people who used a plain (non-JavaScript) form back to the page they came from.
function backToPage(request, ok) {
  let target = SITE;
  const ref = request.headers.get("Referer") || "";
  try {
    const u = new URL(ref);
    if (ALLOWED_HOSTNAMES.includes(u.hostname)) target = u.origin + u.pathname;
  } catch (e) {}
  return Response.redirect(target + (ok ? "?enquiry=sent#enquire" : "?enquiry=failed#enquire"), 303);
}

async function readBody(request) {
  const type = request.headers.get("Content-Type") || "";
  if (type.includes("application/json")) {
    const data = await request.json();
    return data && typeof data === "object" ? data : {};
  }
  const form = await request.formData();
  const data = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === "string") data[key] = value;
  }
  return data;
}

async function checkTurnstile(token, ip, secret) {
  if (!token || !secret) return false;
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  const out = await res.json();
  return out.success === true && ALLOWED_HOSTNAMES.includes(out.hostname);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const wantsJson = (request.headers.get("Accept") || "").includes("application/json")
      || (request.headers.get("Content-Type") || "").includes("application/json");

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method !== "POST") return json({ ok: false, error: "Not found" }, 404, origin);
    if (origin && !ALLOWED_ORIGINS.includes(origin)) return json({ ok: false, error: "Not allowed" }, 403, origin);

    let data;
    try {
      data = await readBody(request);
    } catch (e) {
      return wantsJson ? json({ ok: false, error: "Bad request" }, 400, origin) : backToPage(request, false);
    }

    // Honeypot filled in: a bot. Pretend it worked and drop it.
    if (data._gotcha || data.website) {
      return wantsJson ? json({ ok: true }, 200, origin) : backToPage(request, true);
    }

    const ip = request.headers.get("CF-Connecting-IP") || "";
    const human = await checkTurnstile(data["cf-turnstile-response"], ip, env.TURNSTILE_SECRET);
    if (!human) {
      return wantsJson
        ? json({ ok: false, error: "The security check failed. Please refresh the page and try again." }, 403, origin)
        : backToPage(request, false);
    }

    delete data["cf-turnstile-response"];
    delete data._gotcha;
    delete data.website;

    const res = await fetch(env.FORMSPREE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data),
    });

    if (!wantsJson) return backToPage(request, res.ok);
    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: { "Content-Type": "application/json", ...cors(origin) },
    });
  },
};
