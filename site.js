/* Shared behaviour for every page: spam controls, lead validation,
   document gate, contact buttons, licensing footer, analytics. */
(function () {
  if (window.__dopBoot) return;
  window.__dopBoot = true;

  var FORM_URL = "https://formspree.io/f/xnjrobnq";
  var cfg = window.SITE_CONFIG || {};
  // Capture the exact form before async handlers disable or hide the button.
  var pendingLeadScope = null;
  var pendingLeadTime = 0;

  function captureLeadScope(scope) {
    pendingLeadScope = scope;
    pendingLeadTime = Date.now();
  }

  function requestScope() {
    if (pendingLeadScope && Date.now() - pendingLeadTime < 15000) return pendingLeadScope;
    return leadScope(document.activeElement);
  }
  var CODES = [["+971", "UAE"], ["+44", "UK"], ["+1", "USA / Canada"], ["+353", "Ireland"], ["+61", "Australia"], ["+27", "South Africa"], ["+91", "India"], ["+92", "Pakistan"], ["+966", "Saudi Arabia"], ["+974", "Qatar"], ["+965", "Kuwait"], ["+973", "Bahrain"], ["+968", "Oman"], ["+20", "Egypt"], ["+90", "Turkey"], ["+7", "Russia / Kazakhstan"], ["+49", "Germany"], ["+33", "France"], ["+34", "Spain"], ["+39", "Italy"], ["+31", "Netherlands"], ["+41", "Switzerland"], ["+46", "Sweden"], ["+86", "China"], ["+65", "Singapore"], ["+234", "Nigeria"], ["+254", "Kenya"]];

  function pageFile() {
    var parts = (location.pathname || "").split("/");
    var last = parts[parts.length - 1] || "index.html";
    return last || "index.html";
  }

  function projectName() {
    var h1 = document.querySelector("h1");
    if (h1) {
      var c = h1.cloneNode(true);
      var extra = c.querySelectorAll("em, br, span, small");
      for (var i = 0; i < extra.length; i++) extra[i].parentNode.removeChild(extra[i]);
      var text = (c.textContent || "").replace(/\s+/g, " ").trim();
      if (text) return text;
    }
    return (document.title || "Dubai Off Plan Homes").replace(/\s+/g, " ").trim();
  }

  function validPhone(value) {
    if (!value) return false;
    var compact = String(value).replace(/[^\d+]/g, "");
    return /^\+\d{8,15}$/.test(compact);
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
  }

  function leadScope(node) {
    if (!node || !node.closest) return null;
    return node.closest("form, .form-card, .download-card, .register-form, .enquiry-card, .lead-modal, .dop-modal, .form-section, .sidebar, .qe-card");
  }

  function composePhone(scope) {
    if (!scope) return { ok: true, absent: true };
    var tel = scope.querySelector('input[type="tel"]');
    if (!tel) return { ok: true, absent: true };
    var raw = (tel.value || "").trim();
    if (raw.charAt(0) === "+") {
      if (validPhone(raw)) tel.dataset.dopFull = raw;
      return validPhone(raw) ? { ok: true, value: raw, el: tel } : { ok: false, el: tel };
    }
    var codeSel = scope.querySelector("select.dop-code, select[name='code']");
    if (!codeSel) return { ok: false, el: tel };
    var digits = raw.replace(/\D/g, "").replace(/^0+/, "");
    if (digits.length < 6 || digits.length > 14) return { ok: false, el: tel };
    var pretty = codeSel.value + " " + digits;
    if (codeSel.classList.contains("dop-code")) tel.value = pretty;
    if (validPhone(pretty)) tel.dataset.dopFull = pretty;
    return validPhone(pretty) ? { ok: true, value: pretty, el: tel } : { ok: false, el: tel };
  }

  function rememberedPhone(phone) {
    if (validPhone(phone)) return String(phone).trim();
    var submitted = String(phone || "").replace(/\D/g, "");
    var scope = requestScope();
    var tels = scope ? scope.querySelectorAll('input[type="tel"]') : [];
    for (var i = 0; i < tels.length; i++) {
      var full = tels[i].dataset.dopFull;
      if (!full || !validPhone(full)) continue;
      var national = (tels[i].value || "").replace(/\D/g, "");
      var fullDigits = full.replace(/\D/g, "");
      if (!submitted || submitted === national || submitted === fullDigits) return full;
    }
    return phone || "";
  }

  function gateFieldsOk(scope) {
    if (!scope || !scope.querySelector) return { ok: true };
    var nameEl = scope.querySelector('input[name="name"], input[name="firstName"], input[name="first"], #firstName, #dopFirst');
    if (nameEl && !nameEl.value.trim()) {
      return { ok: false, el: nameEl, message: "Please enter your name." };
    }
    var emailEl = scope.querySelector('input[type="email"], input[name="email"]');
    if (!emailEl || !validEmail(emailEl.value)) {
      return { ok: false, el: emailEl, message: "Please enter a valid email address. Email is required." };
    }
    var phone = composePhone(scope);
    if (phone.absent || !phone.ok) {
      return { ok: false, el: phone.el, message: "Please enter a mobile number with a country code, for example +971501234567." };
    }
    return { ok: true };
  }

  window.dopFormError = function (anchor, message) {
    var scope = leadScope(anchor) || (anchor && anchor.parentNode) || document.body;
    var err = scope.querySelector(".dop-error");
    if (!err) {
      err = document.createElement("div");
      err.className = "dop-error";
      err.setAttribute("role", "alert");
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(err, anchor);
      else scope.insertBefore(err, scope.firstChild);
    }
    err.textContent = message;
    err.style.display = "block";
  };

  function clearError(scope) {
    if (!scope) return;
    var err = scope.querySelector(".dop-error");
    if (err) err.style.display = "none";
  }

  function patchGtag() {
    if (window.__dopGtagPatched || typeof window.gtag !== "function") return;
    var orig = window.gtag;
    window.gtag = function () {
      if (arguments[0] === "event" && arguments[1] === "generate_lead") {
        var stamp = window.__dopLead;
        if (stamp && !stamp.sending && (Date.now() - stamp.t) < 2500) return;
      }
      return orig.apply(this, arguments);
    };
    window.__dopGtagPatched = true;
  }

  window.dopTrackLead = function (project) {
    var name = project || projectName();
    patchGtag();
    window.__dopLead = { t: Date.now(), project: name, sending: true };
    try {
      if (typeof window.gtag === "function") {
        window.gtag("event", "generate_lead", { project: name, page_location: location.origin + location.pathname });
      }
    } catch (e) {}
    if (window.__dopLead) window.__dopLead.sending = false;
  };

  window.dopDocumentFile = function (title, kind) {
    var docs = cfg.documents || {};
    var key = kind === "floorplan" || kind === "floorPlans" ? "floorPlans" : (kind === "presentation" ? "presentation" : "brochure");
    var mapped = cfg.titlePages && title ? cfg.titlePages[title] : "";
    if (mapped && docs[mapped] && docs[mapped][key]) return docs[mapped][key];
    var file = pageFile();
    if (docs[file] && docs[file][key]) return docs[file][key];
    return "";
  };

  function gotchaValue() {
    var scope = requestScope();
    if (!scope) return "";
    var inputs = scope.querySelectorAll('[name="_gotcha"], [name="website"]');
    for (var i = 0; i < inputs.length; i++) {
      if (inputs[i].value) return inputs[i].value;
    }
    return "";
  }

  function turnstileToken(scope) {
    if (!cfg.turnstileSiteKey) return "";
    var root = scope || requestScope();
    if (root) {
      var slot = root.querySelector ? root.querySelector(".dop-turnstile[data-token]") : null;
      return slot ? (slot.getAttribute("data-token") || "") : "";
    }
    // Only use an unambiguous visible widget when no form could be identified.
    var visible = Array.prototype.filter.call(document.querySelectorAll(".dop-turnstile[data-token]"), function (slot) {
      return slot.getClientRects().length > 0;
    });
    return visible.length === 1 ? (visible[0].getAttribute("data-token") || "") : "";
  }

  function prepareLead(opts) {
    opts = opts || {};
    var project = projectName();
    var headers = opts.headers || {};
    var contentType = "";
    if (typeof headers.get === "function") contentType = headers.get("Content-Type") || "";
    else contentType = headers["Content-Type"] || headers["content-type"] || "";

    if (typeof opts.body === "string" && contentType.indexOf("json") !== -1) {
      try {
        var data = JSON.parse(opts.body);
        if (!data.page) data.page = location.href;
        if (!data.project) data.project = project;
        project = data.project || data.property || data.area || project;
        var trap = gotchaValue();
        if (trap && !data._gotcha) data._gotcha = trap;
        var token = turnstileToken(null);
        if (cfg.turnstileSiteKey && !token && !data["cf-turnstile-response"]) {
          return { error: "Please complete the security check." };
        }
        if (token && !data["cf-turnstile-response"]) data["cf-turnstile-response"] = token;
        data.phone = rememberedPhone(data.phone);
        if (!data._gotcha && !validEmail(data.email)) {
          return { error: "Please enter a valid email address. Email is required." };
        }
        if (!data._gotcha && !validPhone(data.phone)) {
          return { error: "Please enter a mobile number with a country code, for example +971501234567." };
        }
        opts.body = JSON.stringify(data);
        return { opts: opts, project: project, skipTrack: !!data._gotcha };
      } catch (e) {
        return { error: "The enquiry could not be prepared. Please try again." };
      }
    }

    if (typeof FormData !== "undefined" && opts.body instanceof FormData) {
      if (!opts.body.get("page")) opts.body.set("page", location.href);
      if (!opts.body.get("project")) opts.body.set("project", project);
      project = opts.body.get("project") || opts.body.get("property") || project;
      var trap2 = gotchaValue();
      if (trap2 && !opts.body.get("_gotcha")) opts.body.set("_gotcha", trap2);
      var token2 = turnstileToken(null);
      if (cfg.turnstileSiteKey && !token2 && !opts.body.get("cf-turnstile-response")) {
        return { error: "Please complete the security check." };
      }
      if (token2 && !opts.body.get("cf-turnstile-response")) opts.body.set("cf-turnstile-response", token2);
      var phone2 = rememberedPhone(opts.body.get("phone"));
      if (phone2) opts.body.set("phone", phone2);
      if (!opts.body.get("_gotcha") && !validEmail(opts.body.get("email"))) {
        return { error: "Please enter a valid email address. Email is required." };
      }
      if (!opts.body.get("_gotcha") && !validPhone(opts.body.get("phone"))) {
        return { error: "Please enter a mobile number with a country code, for example +971501234567." };
      }
      return { opts: opts, project: project, skipTrack: !!opts.body.get("_gotcha") };
    }

    return { opts: opts, project: project };
  }

  var origFetch = window.fetch;
  if (typeof origFetch === "function") {
    window.fetch = function (url, opts) {
      var target = typeof url === "string" ? url : (url && url.url) || "";
      var isLegacy = target === FORM_URL;
      var isWorker = !!cfg.formEndpoint && target === cfg.formEndpoint;
      if (!isLegacy && !isWorker) return origFetch.apply(this, arguments);
      var prepared = prepareLead(opts || {});
      if (prepared.error) {
        if (window.dopFormError) window.dopFormError(document.activeElement, prepared.error);
        return Promise.resolve(new Response(JSON.stringify({ ok: false, error: prepared.error }), {
          status: 422,
          headers: { "Content-Type": "application/json" }
        }));
      }
      var dest = cfg.formEndpoint ? cfg.formEndpoint : url;
      var submittedScope = requestScope();
      return origFetch.call(this, dest, prepared.opts).then(function (res) {
        resetTurnstile(submittedScope);
        if (res && res.ok && !prepared.skipTrack) {
          // Worker reports a real delivery, not just an HTTP 200 honeypot response.
          if (cfg.formEndpoint) {
            res.clone().json().then(function (data) {
              if (data && data.delivered === true) window.dopTrackLead(prepared.project);
            }).catch(function () {});
          } else {
            window.dopTrackLead(prepared.project);
          }
        }
        return res;
      }, function (err) {
        resetTurnstile(submittedScope);
        throw err;
      });
    };
  }

  function isLeadTrigger(el) {
    if (!el || (el.tagName !== "BUTTON" && el.tagName !== "INPUT")) return false;
    if (el.classList.contains("dop-close")) return false;
    var type = (el.getAttribute("type") || "").toLowerCase();
    if (el.classList.contains("form-submit") || el.classList.contains("dl-btn") || el.classList.contains("dop-submit")) return true;
    return type === "submit";
  }

  function blockLead(e, scope, message, el) {
    e.preventDefault();
    e.stopImmediatePropagation();
    window.dopFormError(el || (scope && scope.querySelector("button")) || scope, message);
  }

  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("button, input") : null;
    if (!isLeadTrigger(btn)) return;
    var scope = leadScope(btn);
    if (!scope || !scope.querySelector('input[type="tel"], input[type="email"]')) return;
    captureLeadScope(scope);
    clearError(scope);
    var fields = gateFieldsOk(scope);
    if (!fields.ok) {
      blockLead(e, scope, fields.message, fields.el || btn);
      return;
    }
    if (cfg.turnstileSiteKey && !turnstileToken(scope)) {
      blockLead(e, scope, "Please complete the security check.", btn);
    }
  }, true);

  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || !form.querySelector) return;
    if ((form.getAttribute("action") || "").indexOf("formspree.io") === -1 && !form.querySelector('input[type="tel"]')) return;
    if (!form.querySelector('input[type="tel"]') && (form.getAttribute("action") || "").indexOf("formspree.io") === -1) return;
    captureLeadScope(form);
    clearError(form);
    var fields = gateFieldsOk(form);
    if (!fields.ok) {
      blockLead(e, form, fields.message, fields.el || form.querySelector("button"));
      return;
    }
    if (cfg.turnstileSiteKey && !turnstileToken(form)) {
      blockLead(e, form, "Please complete the security check.", form.querySelector("button"));
      return;
    }
    if ((form.getAttribute("action") || "").indexOf("formspree.io") !== -1) {
      if (cfg.formEndpoint) {
        form.setAttribute("action", cfg.formEndpoint);
        var tok = turnstileToken(form);
        if (tok) {
          var tf = form.querySelector('input[name="cf-turnstile-response"]');
          if (!tf) { tf = document.createElement("input"); tf.type = "hidden"; tf.name = "cf-turnstile-response"; form.appendChild(tf); }
          tf.value = tok;
        }
      }
      if (!form.querySelector('input[name="page"]')) {
        var page = document.createElement("input");
        page.type = "hidden";
        page.name = "page";
        page.value = location.href;
        form.appendChild(page);
      } else if (!form.querySelector('input[name="page"]').value) {
        form.querySelector('input[name="page"]').value = location.href;
      }
      if (!form.querySelector('input[name="project"]')) {
        var proj = document.createElement("input");
        proj.type = "hidden";
        proj.name = "project";
        proj.value = projectName();
        form.appendChild(proj);
      }
    }
  }, true);

  function injectStyles() {
    var css = ""
      + ".dop-hp{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important}"
      + ".dop-error{color:#e08a7a;font-size:.75rem;line-height:1.5;margin:0 0 12px;font-family:Montserrat,sans-serif}"
      + ".dop-phone{display:grid;grid-template-columns:118px 1fr;gap:8px}"
      + ".dop-phone select,.dop-phone input{width:100%;background:#111;border:1px solid rgba(201,168,76,.25);color:#f5f2ec;padding:13px 12px;font-size:16px;font-family:Montserrat,sans-serif}"
      + ".dop-actions{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;max-width:860px;margin:28px auto;padding:0 20px}"
      + ".dop-actions button{flex:1;min-width:200px;padding:16px 18px;border-radius:2px;font-family:Montserrat,sans-serif;font-size:.72rem;font-weight:600;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;background:#c9a84c;color:#111;border:1px solid #c9a84c}"
      + ".dop-actions button.dop-alt{background:transparent;color:#c9a84c}"
      + ".dop-actions button:hover{background:#e8c97a;color:#111}"
      + ".dop-overlay{display:none;position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.82);align-items:center;justify-content:center;padding:20px;overflow-y:auto}"
      + ".dop-overlay.open{display:flex}"
      + ".dop-modal{background:#1a1a1a;border:1px solid rgba(201,168,76,.3);width:100%;max-width:440px;padding:36px 32px;position:relative;font-family:Montserrat,sans-serif;color:#f5f2ec;margin:auto}"
      + ".dop-close{position:absolute;top:8px;right:14px;background:none;border:none;color:#c9a84c;font-size:1.8rem;cursor:pointer;line-height:1}"
      + ".dop-title{font-family:'Cormorant Garamond',serif;font-size:1.6rem;font-weight:400;margin:0 0 6px}"
      + ".dop-sub{font-size:.74rem;color:#888;margin:0 0 18px;line-height:1.6}"
      + ".dop-modal label{display:block;font-size:.6rem;letter-spacing:.18em;text-transform:uppercase;color:#888;margin:0 0 6px}"
      + ".dop-modal input{width:100%;background:#111;border:1px solid rgba(201,168,76,.25);color:#f5f2ec;padding:13px 14px;font-size:16px;font-family:Montserrat,sans-serif;margin-bottom:14px;outline:none}"
      + ".dop-modal input:focus,.dop-modal select:focus{border-color:#c9a84c}"
      + ".dop-submit{width:100%;background:#c9a84c;color:#111;border:none;padding:15px;font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;font-weight:600;cursor:pointer;font-family:Montserrat,sans-serif}"
      + ".dop-submit:disabled{opacity:.6;cursor:default}"
      + ".dop-note{font-size:.62rem;color:#888;text-align:center;margin-top:10px}"
      + ".dop-thanks{display:none;text-align:center}"
      + ".dop-thanks p{font-size:.84rem;line-height:1.7;color:rgba(245,242,236,.8)}"
      + ".dop-thanks a{display:inline-block;margin-top:16px;background:#c9a84c;color:#111;padding:13px 22px;font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;font-weight:600;text-decoration:none}"
      + ".dop-turnstile{margin:0 0 14px}"
      + ".dop-fabs{position:fixed;right:18px;bottom:18px;z-index:180;display:flex;flex-direction:column;gap:10px;align-items:flex-end}"
      + ".dop-fabs a{display:flex;align-items:center;justify-content:center;gap:8px;min-width:56px;height:56px;padding:0 16px;border-radius:999px;text-decoration:none;font-family:Montserrat,sans-serif;font-size:.72rem;font-weight:600;letter-spacing:.06em;box-shadow:0 6px 20px rgba(0,0,0,.35)}"
      + ".dop-wa{background:#25D366;color:#08301a}"
      + ".dop-call{background:#c9a84c;color:#111}"
      + ".dop-compliance{max-width:1100px;margin:0 auto;padding:18px 20px 8px;border-top:1px solid rgba(201,168,76,.2);color:#8a8a8a;font-size:.68rem;line-height:1.7;font-family:Montserrat,sans-serif}"
      + ".dop-compliance strong{color:#c9a84c;font-weight:500}"
      + ".dop-compliance img{display:block;margin-top:8px;width:88px;height:88px;object-fit:contain;background:#fff}"
      + ".dop-footlinks{display:flex;gap:14px;flex-wrap:wrap}"
      + ".dop-footlinks a{color:#888;text-decoration:none;font-size:.75rem}"
      + ".dop-footlinks a:hover{color:#c9a84c}"
      + "@media(max-width:760px){.dop-fabs{left:12px;right:12px;bottom:12px;flex-direction:row}.dop-fabs a{flex:1;height:52px;border-radius:6px;font-size:.78rem}.dop-actions{margin:20px 16px}.dop-modal{padding:28px 18px}}";
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
  }

  function ensureContactFields(root) {
    var forms = root.querySelectorAll("form");
    for (var i = 0; i < forms.length; i++) {
      var form = forms[i];
      var action = form.getAttribute("action") || "";
      if (action.indexOf("formspree.io") === -1 && !form.classList.contains("lead-form") && form.id !== "dopGateForm") continue;
      var anchor = form.querySelector("button, .form-submit, .qe-submit");
      if (!form.querySelector('input[type="email"], input[name="email"]')) {
        var email = document.createElement("input");
        email.type = "email";
        email.name = "email";
        email.required = true;
        email.placeholder = "Email address";
        email.setAttribute("aria-label", "Email address");
        if (anchor) form.insertBefore(email, anchor); else form.appendChild(email);
      }
      if (!form.querySelector('input[type="tel"]')) {
        var tel = document.createElement("input");
        tel.type = "tel";
        tel.name = "phone";
        tel.required = true;
        tel.placeholder = "Mobile number";
        tel.setAttribute("aria-label", "Mobile number");
        if (anchor) form.insertBefore(tel, anchor); else form.appendChild(tel);
      }
    }
  }

  function upgradePhones(root) {
    var tels = (root || document).querySelectorAll('input[type="tel"]');
    for (var i = 0; i < tels.length; i++) {
      var tel = tels[i];
      if (tel.dataset.dopPhone) continue;
      var scope = leadScope(tel) || tel.parentNode;
      if (scope.querySelector("select[name='code'], select.dop-code")) {
        tel.dataset.dopPhone = "1";
        if (!tel.getAttribute("placeholder")) tel.setAttribute("placeholder", "Mobile number");
        continue;
      }
      tel.dataset.dopPhone = "1";
      tel.setAttribute("inputmode", "tel");
      tel.setAttribute("autocomplete", "tel");
      if ((tel.getAttribute("placeholder") || "").indexOf("50 000 0000") !== -1) {
        tel.setAttribute("placeholder", "5X XXX XXXX");
      }
      var wrap = document.createElement("div");
      wrap.className = "dop-phone";
      var sel = document.createElement("select");
      sel.className = "dop-code";
      sel.setAttribute("aria-label", "Country code");
      for (var c = 0; c < CODES.length; c++) {
        var opt = document.createElement("option");
        opt.value = CODES[c][0];
        opt.textContent = CODES[c][0] + " " + CODES[c][1];
        if (CODES[c][0] === "+971") opt.selected = true;
        sel.appendChild(opt);
      }
      tel.parentNode.insertBefore(wrap, tel);
      wrap.appendChild(sel);
      wrap.appendChild(tel);
    }
  }

  function addHoneypot(box) {
    if (!box || box.querySelector('[name="_gotcha"], [name="website"]')) return;
    var hp = document.createElement("input");
    hp.type = "text";
    hp.name = "_gotcha";
    hp.className = "dop-hp";
    hp.tabIndex = -1;
    hp.autocomplete = "off";
    hp.setAttribute("aria-hidden", "true");
    box.appendChild(hp);
  }

  function addTurnstileSlot(box) {
    if (!cfg.turnstileSiteKey || !box || box.querySelector(".dop-turnstile")) return;
    var slot = document.createElement("div");
    slot.className = "dop-turnstile";
    var btn = box.querySelector("button, .form-submit, .dl-btn, .dop-submit");
    if (btn && btn.parentNode) btn.parentNode.insertBefore(slot, btn);
    else box.appendChild(slot);
  }

  /* Turnstile pass codes work once. After each send, get a fresh one. */
  function resetTurnstile(scope) {
    if (!cfg.turnstileSiteKey || !window.turnstile) return;
    var slots = (scope || document).querySelectorAll(".dop-turnstile[data-rendered]");
    for (var i = 0; i < slots.length; i++) {
      slots[i].removeAttribute("data-token");
      try { window.turnstile.reset(slots[i].dataset.widgetId); } catch (e) {}
    }
  }

  /* Message for people returning from a plain form post. */
  function sentNotice() {
    var m = /[?&]enquiry=(sent|failed)/.exec(location.search || "");
    if (!m) return;
    var ok = m[1] === "sent";
    // A URL parameter alone is not proof that a lead was delivered.
    var box = document.createElement("div");
    box.setAttribute("role", "status");
    box.style.cssText = "position:fixed;left:50%;top:90px;transform:translateX(-50%);z-index:2000;background:#1a1a1a;border:1px solid #c9a84c;color:#f5f2ec;padding:16px 22px;font-family:Montserrat,sans-serif;font-size:.85rem;max-width:90vw;text-align:center";
    box.textContent = ok ? "Thank you, your enquiry has been sent. We will be in touch shortly." : "Sorry, your enquiry did not send. Please try again or use the live chat.";
    document.body.appendChild(box);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 8000);
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
  }

  function loadTurnstile() {
    if (!cfg.turnstileSiteKey) return;
    var slots = document.querySelectorAll(".dop-turnstile");
    if (!slots.length) return;
    function renderEach() {
      if (!window.turnstile) return;
      for (var i = 0; i < slots.length; i++) {
        (function (slot) {
          if (slot.dataset.rendered) return;
          try {
            var widget = window.turnstile.render(slot, {
              sitekey: cfg.turnstileSiteKey,
              callback: function (token) { slot.setAttribute("data-token", token); },
              "expired-callback": function () { slot.removeAttribute("data-token"); },
              "error-callback": function () { slot.removeAttribute("data-token"); }
            });
            slot.dataset.widgetId = widget;
            slot.dataset.rendered = "1";
          } catch (e) {
            slot.removeAttribute("data-rendered");
          }
        })(slots[i]);
      }
    }
    if (window.turnstile) { renderEach(); return; }
    var s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = renderEach;
    document.head.appendChild(s);
  }

  function labelButtons() {
    var buttons = document.querySelectorAll("button, .form-submit, .dl-btn");
    for (var i = 0; i < buttons.length; i++) {
      if (!buttons[i].getAttribute("data-dop-label")) {
        buttons[i].setAttribute("data-dop-label", (buttons[i].textContent || "").trim());
      }
    }
  }

  function ensureLink(container, href, text, asItem) {
    if (!container) return;
    var links = container.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) {
      if ((links[i].getAttribute("href") || "") === href) return;
      if ((links[i].textContent || "").replace(/\s+/g, " ").trim().toLowerCase() === text.toLowerCase()) return;
    }
    var a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    if (asItem) {
      var li = document.createElement("li");
      li.appendChild(a);
      container.appendChild(li);
    } else {
      container.appendChild(a);
    }
  }

  function fixNav() {
    document.querySelectorAll("a").forEach(function (a) {
      var text = (a.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      var href = a.getAttribute("href") || "";
      if ((text === "privacy policy" || text === "privacy") && (href === "#" || href === "")) a.setAttribute("href", "privacy.html");
      if ((text === "about us" || text === "about") && (href === "#" || href === "#about")) a.setAttribute("href", "about.html");
      if (text === "contact" && (href === "#contact" || href === "index.html#contact")) a.setAttribute("href", "contact.html");
      if (text === "contact us" && (href === "#contact" || href === "index.html#contact" || href === "#")) a.setAttribute("href", "contact.html");
      if (href === "#contact" && !document.getElementById("contact")) a.setAttribute("href", "contact.html");
      if (href === "#about" && !document.getElementById("about")) a.setAttribute("href", "about.html");
      if ((text === "terms" || text === "terms of use") && (href === "#" || href === "")) a.parentNode && a.parentNode.removeChild(a);
    });
    document.querySelectorAll(".nav-links").forEach(function (ul) {
      ensureLink(ul, "about.html", "About", true);
      ensureLink(ul, "contact.html", "Contact", true);
    });
    document.querySelectorAll(".mobile-menu").forEach(function (menu) {
      ensureLink(menu, "about.html", "About", false);
      ensureLink(menu, "contact.html", "Contact", false);
      ensureLink(menu, "privacy.html", "Privacy", false);
    });
    var footer = document.querySelector("footer");
    if (!footer) return;
    var holder = footer.querySelector(".dop-footlinks");
    if (!holder) {
      holder = document.createElement("div");
      holder.className = "dop-footlinks";
      footer.appendChild(holder);
    }
    if (!footer.querySelector('a[href="about.html"]')) ensureLink(holder, "about.html", "About", false);
    if (!footer.querySelector('a[href="contact.html"]')) ensureLink(holder, "contact.html", "Contact", false);
    if (!footer.querySelector('a[href="privacy.html"]')) ensureLink(holder, "privacy.html", "Privacy", false);
  }

  function complianceBlock() {
    var footer = document.querySelector("footer");
    if (!footer || footer.querySelector(".dop-compliance")) return;
    var comp = cfg.compliance || {};
    var lines = [];
    if (comp.agentName) lines.push("Licensed agent: " + comp.agentName);
    if (comp.reraBrn) lines.push("RERA BRN " + comp.reraBrn);
    if (comp.brokerageName) lines.push(comp.brokerageName);
    if (comp.orn) lines.push("ORN " + comp.orn);
    var file = pageFile();
    var permit = cfg.trakheesi && cfg.trakheesi[file];
    if (permit) lines.push("DLD Trakheesi permit " + permit);
    var qr = cfg.madmounQr && cfg.madmounQr[file];
    if (!lines.length && !qr) return;
    var box = document.createElement("div");
    box.className = "dop-compliance";
    var html = "";
    if (lines.length) html += "<div>" + lines.map(function (line) { return escapeHtml(line); }).join(" · ") + "</div>";
    if (qr) html += '<img src="' + escapeAttr(qr) + '" alt="Madmoun permit QR">';
    box.innerHTML = html;
    footer.appendChild(box);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }
  function escapeAttr(s) { return escapeHtml(s); }

  function contactFabs() {
    if (document.querySelector(".dop-fabs")) return;
    var wa = String(cfg.whatsappNumber || "").replace(/\D/g, "");
    var phone = String(cfg.phoneNumber || "").trim();
    var phoneOk = /^\+\d{8,15}$/.test(phone.replace(/[^\d+]/g, "")) && phone.replace(/[^\d+]/g, "").charAt(0) === "+";
    if (!/^\d{8,15}$/.test(wa) && !phoneOk) return;
    var wrap = document.createElement("div");
    wrap.className = "dop-fabs";
    if (/^\d{8,15}$/.test(wa)) {
      var msg = cfg.whatsappMessage || "Hello, I would like to ask about off-plan property in Dubai.";
      var a = document.createElement("a");
      a.className = "dop-wa";
      a.href = "https://wa.me/" + wa + "?text=" + encodeURIComponent(msg);
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "WhatsApp";
      wrap.appendChild(a);
    }
    if (phoneOk) {
      var call = document.createElement("a");
      call.className = "dop-call";
      call.href = "tel:" + phone.replace(/[^\d+]/g, "");
      call.textContent = "Call";
      wrap.appendChild(call);
    }
    document.body.appendChild(wrap);
    var existing = document.getElementById("waFloat");
    if (existing && /^\d{8,15}$/.test(wa)) {
      existing.hidden = true;
    }
  }

  function featuredCount() {
    var el = document.getElementById("featuredCount");
    var n = document.querySelectorAll("#propertiesGrid .property-card").length;
    if (el && n) el.textContent = String(n);
  }

  function metaPixel() {
    var id = String(cfg.metaPixelId || "").trim();
    if (!/^\d{5,20}$/.test(id)) return;
    if (window.fbq) return;
    /* Standard Meta Pixel base code. Loaded only when an ID is set. */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", id);
    window.fbq("track", "PageView");
  }

  var gateKind = "brochure";

  function buildGate() {
    var pages = cfg.projectPages || [];
    if (pages.indexOf(pageFile()) === -1) return;
    if (document.querySelector(".dop-actions")) return;
    var bar = document.createElement("div");
    bar.className = "dop-actions";
    function buttonLabel(kind) {
      var entry = (cfg.documents || {})[pageFile()] || {};
      if (entry.labels && entry.labels[kind]) return entry.labels[kind];
      if (kind === "floorPlans") return "Download floor plans";
      if (kind === "presentation") return "Download full presentation";
      return "Download brochure";
    }
    function addGateButton(kind, alt) {
      var button = document.createElement("button");
      button.type = "button";
      button.setAttribute("data-kind", kind);
      if (alt) button.className = "dop-alt";
      button.textContent = buttonLabel(kind);
      bar.appendChild(button);
    }
    addGateButton("brochure", false);
    addGateButton("floorPlans", true);
    var presentationReady = window.dopDocumentFile(projectName(), "presentation");
    if (presentationReady) addGateButton("presentation", true);
    var anchor = document.querySelector(".stats-bar") || document.querySelector(".hero") || document.querySelector(".article-hero");
    if (anchor && anchor.parentNode) anchor.insertAdjacentElement("afterend", bar);
    else {
      var main = document.querySelector("main") || document.querySelector("h1");
      if (main && main.parentNode) main.parentNode.insertBefore(bar, main);
      else document.body.appendChild(bar);
    }

    var options = CODES.map(function (c) {
      return '<option value="' + c[0] + '"' + (c[0] === "+971" ? " selected" : "") + ">" + c[0] + " " + c[1] + "</option>";
    }).join("");
    var overlay = document.createElement("div");
    overlay.className = "dop-overlay";
    overlay.innerHTML = ''
      + '<div class="dop-modal" role="dialog" aria-modal="true">'
      + '<button type="button" class="dop-close" aria-label="Close">&times;</button>'
      + '<div class="dop-formwrap">'
      + '<div class="dop-title" id="dopGateTitle">Download</div>'
      + '<p class="dop-sub">Enter your details. If the file is on file, it downloads straight away.</p>'
      + '<form id="dopGateForm">'
      + '<label for="dopFirst">First name</label><input id="dopFirst" name="first" autocomplete="given-name" required>'
      + '<label for="dopEmail">Email</label><input id="dopEmail" name="email" type="email" autocomplete="email" required>'
      + '<label for="dopPhone">Mobile number</label>'
      + '<div class="dop-phone"><select class="dop-code" id="dopCode" aria-label="Country code">' + options + '</select>'
      + '<input id="dopPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="5X XXX XXXX" required></div>'
      + '<input name="_gotcha" class="dop-hp" tabindex="-1" autocomplete="off" aria-hidden="true">'
      + '<div class="dop-error" id="dopGateError" role="alert" style="display:none"></div>'
      + '<button type="submit" class="dop-submit">Send and download</button>'
      + '<div class="dop-note">Free service. Used only to contact you about this property.</div>'
      + '</form></div>'
      + '<div class="dop-thanks"><div class="dop-title">Thank you</div><p class="dop-thanks-text"></p></div>'
      + '</div>';
    document.body.appendChild(overlay);
    addTurnstileSlot(overlay.querySelector("form"));

    function open(kind, buttonText) {
      gateKind = kind;
      var label = kind === "floorPlans" ? "floor plans" : (kind === "presentation" ? "presentation" : "brochure");
      overlay.querySelector("#dopGateTitle").textContent = buttonText || ("Download " + label);
      overlay.querySelector(".dop-formwrap").style.display = "block";
      overlay.querySelector(".dop-thanks").style.display = "none";
      overlay.querySelector("#dopGateError").style.display = "none";
      overlay.classList.add("open");
    }
    function close() { overlay.classList.remove("open"); }
    bar.addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;
      open(btn.getAttribute("data-kind") || "brochure", btn.textContent);
    });
    overlay.querySelector(".dop-close").addEventListener("click", close);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

    overlay.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var form = e.target;
      if (form.elements._gotcha && form.elements._gotcha.value) return;
      var first = form.querySelector("#dopFirst").value.trim();
      var email = form.querySelector("#dopEmail").value.trim();
      var phone = composePhone(form);
      var err = overlay.querySelector("#dopGateError");
      if (!first || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone.ok) {
        err.textContent = "Please enter your first name, a valid email, and a mobile number with a country code.";
        err.style.display = "block";
        return;
      }
      if (cfg.turnstileSiteKey && !turnstileToken(form)) {
        err.textContent = "Please complete the security check.";
        err.style.display = "block";
        return;
      }
      var btn = form.querySelector(".dop-submit");
      btn.disabled = true;
      btn.textContent = "Sending...";
      var entry = (cfg.documents || {})[pageFile()] || {};
      var custom = entry.labels && entry.labels[gateKind];
      var kindLabel = custom || (gateKind === "floorPlans" ? "Floor plans" : (gateKind === "presentation" ? "Presentation" : "Brochure"));
      var project = projectName();
      fetch(FORM_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          name: first,
          email: email,
          phone: phone.value,
          project: project,
          page: location.href,
          document_requested: kindLabel,
          request: kindLabel + " request",
          _subject: kindLabel + " request: " + project
        })
      }).then(function (r) { return !!(r && r.ok); }).catch(function () { return false; }).then(function (ok) {
        btn.disabled = false;
        btn.textContent = "Send and download";
        if (!ok) {
          err.textContent = "Sorry, that did not send. Please check your connection and try again.";
          err.style.display = "block";
          return;
        }
        var file = window.dopDocumentFile(project, gateKind);
        var thanks = overlay.querySelector(".dop-thanks");
        var text = thanks.querySelector(".dop-thanks-text");
        form.parentNode.style.display = "none";
        thanks.style.display = "block";
        var old = thanks.querySelector("a");
        if (old) old.parentNode.removeChild(old);
        if (file) {
          text.textContent = "Thank you, " + first + ". Your " + kindLabel.toLowerCase() + " is ready.";
          var a = document.createElement("a");
          a.href = file;
          a.setAttribute("download", "");
          a.textContent = "Download " + kindLabel.toLowerCase();
          thanks.appendChild(a);
          a.click();
        } else {
          text.textContent = "Thank you, " + first + ". We'll send the " + kindLabel.toLowerCase() + " for " + project + " to you shortly.";
        }
      });
    });
  }

  /* Tawk.to live chat. Moves the bubble up on phones when a page has a
     fixed bar along the bottom, and records chats in Google Analytics. */
  function liveChat() {
    if (!cfg.tawkSrc || window.__dopTawk) return;
    window.__dopTawk = true;
    var lift = 20;
    if (window.innerWidth < 900) {
      var all = document.body ? document.body.getElementsByTagName("*") : [];
      for (var i = 0; i < all.length; i++) {
        var st = window.getComputedStyle(all[i]);
        if (st.position !== "fixed" || st.display === "none" || st.visibility === "hidden") continue;
        var r = all[i].getBoundingClientRect();
        if (r.height > 0 && r.height < 160 && r.width > window.innerWidth * 0.6 && r.bottom >= window.innerHeight - 2) {
          lift = Math.max(lift, Math.round(r.height) + 16);
        }
      }
    }
    var api = window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();
    api.customStyle = { visibility: {
      desktop: { position: "br", xOffset: 20, yOffset: 20 },
      mobile: { position: "br", xOffset: 12, yOffset: lift }
    } };
    function track(name) {
      try {
        if (typeof window.gtag === "function") window.gtag("event", name, { project: projectName(), page_location: location.href });
      } catch (e) {}
    }
    api.onChatStarted = function () { track("chat_started"); };
    api.onOfflineSubmit = function () { track("chat_offline_message"); };
    var s1 = document.createElement("script");
    s1.async = true;
    s1.src = cfg.tawkSrc;
    s1.charset = "UTF-8";
    s1.setAttribute("crossorigin", "*");
    document.body.appendChild(s1);
  }

  function boot() {
    injectStyles();
    patchGtag();
    labelButtons();
    var boxes = document.querySelectorAll("form, .form-card, .download-card, .register-form, .enquiry-card, #contactForm, #enquiryForm");
    for (var i = 0; i < boxes.length; i++) {
      addHoneypot(boxes[i]);
      addTurnstileSlot(boxes[i]);
    }
    ensureContactFields(document);
    upgradePhones(document);
    fixNav();
    complianceBlock();
    contactFabs();
    featuredCount();
    metaPixel();
    buildGate();
    loadTurnstile();
    liveChat();
    sentNotice();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
