{
  const P = window.PREVIEW;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ids = P.pages.map((p) => p.id);
  let prefill = {};

  /* ---------- routing ---------- */
  function show(id, scroll = true) {
    if (!ids.includes(id)) id = "start";
    for (const el of $$("[data-page]")) el.hidden = el.dataset.page !== id;
    const page = $(`[data-page="${id}"]`);
    document.title = id === "start" ? page.dataset.title : `${page.dataset.title} | Al Sole Catering`;
    for (const a of $$('header nav a[href^="#"]')) {
      const on = a.getAttribute("href") === `#${id}`;
      a.toggleAttribute("aria-current", on);
      if (on) a.setAttribute("aria-current", "page");
      a.classList.toggle("text-terracotta", on);
      a.classList.toggle("text-ink", !on);
    }
    const cta = $("div.fixed.bottom-0");
    if (cta) cta.style.display = id === "anfrage" ? "none" : "";
    if (id === "anfrage") renderQuote();
    closeMenu();
    if (scroll) window.scrollTo({ top: 0 });
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href^='#']");
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    if (!ids.includes(id)) return;
    e.preventDefault();
    prefill = Object.fromEntries(new URLSearchParams(a.dataset.prefill || ""));
    quoteState = null;
    if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
    show(id);
  });
  window.addEventListener("popstate", () => show(location.hash.slice(1)));
  window.addEventListener("hashchange", () => show(location.hash.slice(1)));

  /* ---------- mobile menu ---------- */
  const toggle = $('button[aria-controls="mobile-menu"]');
  let menu = null;
  const iconOpen = '<path d="M4 7h16M4 12h16M4 17h16"></path>';
  const iconClose = '<path d="M6 6l12 12M18 6L6 18"></path>';
  function closeMenu() {
    if (!menu) return;
    menu.remove();
    menu = null;
    document.body.style.overflow = "";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Menü öffnen");
    $("svg", toggle).innerHTML = iconOpen;
  }
  function openMenu() {
    const items = [["start", "Startseite"], ["hochzeit", "Hochzeiten"], ["firmen", "Firmen"], ["private-feiern", "Private Feiern"], ["menues", "Menüs"], ["liefergebiet", "Liefergebiet"], ["ueber-uns", "Über uns"], ["faq", "Häufige Fragen"], ["kontakt", "Kontakt"]];
    menu = document.createElement("div");
    menu.id = "mobile-menu";
    menu.className = "fixed inset-x-0 bottom-0 z-40 overflow-y-auto bg-cream lg:hidden";
    menu.style.top = `${$("header").getBoundingClientRect().bottom}px`;
    menu.innerHTML = `<nav aria-label="Mobile Navigation" class="container-page py-6"><ul class="divide-y divide-sand">${items
      .map(([id, l]) => `<li><a href="#${id}" class="flex items-center justify-between py-4 font-display text-2xl">${l}<span aria-hidden="true" class="text-terracotta">→</span></a></li>`)
      .join("")}</ul><div class="mt-8 grid gap-3"><a href="#anfrage" class="btn btn-primary w-full">Angebot anfragen</a></div></nav>`;
    document.body.appendChild(menu);
    document.body.style.overflow = "hidden";
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Menü schließen");
    $("svg", toggle).innerHTML = iconClose;
  }
  toggle?.addEventListener("click", () => (menu ? closeMenu() : openMenu()));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu) {
      closeMenu();
      toggle.focus();
    }
  });

  /* ---------- postcode checkers ---------- */
  for (const form of $$("form")) {
    const input = $('input[autocomplete="postal-code"]', form);
    if (!input || !/Prüfen/.test(form.textContent)) continue;
    const dark = !!$(".btn-light", form);
    const live = form.nextElementSibling;
    const accent = dark ? "text-[#f6cf8f]" : "text-terracotta";
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "").slice(0, 5);
      live.innerHTML = "";
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      $(".field-error", form)?.remove();
      const plz = input.value;
      if (!/^\d{5}$/.test(plz)) {
        input.setAttribute("aria-invalid", "true");
        input.insertAdjacentHTML("afterend", `<p class="field-error ${dark ? "!text-[#f6cf8f]" : ""}">Bitte geben Sie eine fünfstellige Postleitzahl ein.</p>`);
        live.innerHTML = "";
        return;
      }
      input.removeAttribute("aria-invalid");
      const area = P.areas.find((a) => a.postalCodes.includes(plz));
      const link = (t) => `<a href="#anfrage" data-prefill="plz=${plz}" class="mt-2 inline-block font-semibold underline underline-offset-4 ${accent}">${t}</a>`;
      live.innerHTML = area
        ? `<div class="mt-4 rounded-2xl p-4 ${dark ? "bg-cream/10 text-cream" : "bg-olive/10 text-olive-dark"}"><p class="font-semibold">Ja – ${plz} gehört zu unserem Liefergebiet (${esc(area.name)}).</p>${link("Jetzt unverbindlich anfragen →")}</div>`
        : `<div class="mt-4 rounded-2xl p-4 ${dark ? "bg-cream/10 text-cream" : "bg-linen text-ink"}"><p class="font-semibold">${plz} liegt außerhalb unseres Standard-Liefergebiets.</p><p class="mt-1 opacity-85">Fragen Sie trotzdem an – bei größeren Events liefern wir oft auch weiter.</p>${link("Anfrage stellen →")}</div>`;
    });
  }

  /* ---------- shared validation ---------- */
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const phoneOk = (v) => v === "" || /^[+()\d\s/-]{6,30}$/.test(v);
  const ref = () => "AS-VORSCHAU-" + Math.random().toString(36).slice(2, 7).toUpperCase();

  /* ---------- contact form ---------- */
  const contact = $$('[data-page="kontakt"] form').find((f) => /Nachricht senden/.test(f.textContent));
  if (contact) {
    contact.addEventListener("submit", (e) => {
      e.preventDefault();
      $$(".field-error", contact).forEach((n) => n.remove());
      $$("[aria-invalid]", contact).forEach((n) => n.removeAttribute("aria-invalid"));
      const field = (name) => contact.elements.namedItem(name);
      const consent = $('input[type="checkbox"]', contact);
      const errs = [];
      if (field("name").value.trim().length < 2) errs.push([field("name"), "Bitte geben Sie Ihren Namen an."]);
      if (!emailOk(field("email").value.trim())) errs.push([field("email"), "Bitte prüfen Sie Ihre E-Mail-Adresse."]);
      if (!phoneOk(field("phone").value.trim())) errs.push([field("phone"), "Bitte prüfen Sie die Telefonnummer."]);
      if (field("message").value.trim().length < 10) errs.push([field("message"), "Bitte schreiben Sie uns ein paar Worte."]);
      if (!consent.checked) errs.push([consent.closest("label"), "Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu."]);
      for (const [el, msg] of errs) {
        if (el.tagName !== "LABEL") el.setAttribute("aria-invalid", "true");
        el.insertAdjacentHTML("afterend", `<p class="field-error">${msg}</p>`);
      }
      if (errs.length) return (errs[0][0].tagName === "LABEL" ? consent : errs[0][0]).focus();
      contact.outerHTML = `<div role="status" class="rounded-[var(--radius-card)] bg-white p-8 ring-1 ring-sand"><h2 class="text-3xl">Danke für Ihre Nachricht!</h2><p class="mt-3 text-ink-soft">Wir antworten Ihnen so bald wie möglich. Ihre Referenz: <strong class="text-ink">${ref()}</strong></p><p class="mt-4 rounded-xl bg-linen p-3 text-sm">Vorschau: Diese Nachricht wurde nicht gesendet.</p></div>`;
    });
  }

  /* ---------- quote form ---------- */
  const STEPS = [
    { title: "Ihr Anlass", fields: ["occasion", "eventDate", "eventTime", "guests", "postalCode", "city"] },
    { title: "Essen & Service", fields: ["serviceLevel", "formats", "dietaryNotes", "budget"] },
    { title: "Ihre Kontaktdaten", fields: ["name", "email", "phone", "company", "message", "consent"] },
  ];
  let quoteState = null;
  const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  const plusDays = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

  function validate(v, fields) {
    const e = {};
    const need = (k) => fields.includes(k);
    if (need("occasion") && !v.occasion) e.occasion = "Bitte wählen Sie einen Anlass.";
    if (need("eventDate")) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v.eventDate)) e.eventDate = "Bitte wählen Sie ein Datum.";
      else if (v.eventDate < today()) e.eventDate = "Das Datum liegt in der Vergangenheit.";
    }
    if (need("guests")) {
      const g = Number(v.guests);
      if (!v.guests || !Number.isInteger(g) || g < 1) e.guests = "Bitte geben Sie die Gästezahl an.";
      else if (g > 2000) e.guests = "Für sehr große Events schreiben Sie uns bitte direkt.";
    }
    if (need("postalCode") && !/^\d{5}$/.test(v.postalCode)) e.postalCode = "Bitte eine fünfstellige Postleitzahl.";
    if (need("serviceLevel") && !v.serviceLevel) e.serviceLevel = "Bitte wählen Sie eine Option.";
    if (need("name") && v.name.trim().length < 2) e.name = "Bitte geben Sie Ihren Namen an.";
    if (need("email") && !emailOk(v.email.trim())) e.email = "Bitte prüfen Sie Ihre E-Mail-Adresse.";
    if (need("phone") && !phoneOk(v.phone.trim())) e.phone = "Bitte prüfen Sie die Telefonnummer.";
    if (need("consent") && !v.consent) e.consent = "Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu.";
    return e;
  }

  const labelReq = (t, req) => `${esc(t)}${req ? '<span class="text-terracotta" aria-hidden="true"> *</span>' : '<span class="font-normal text-ink-soft"> (optional)</span>'}`;
  function field(s, name, label, req, control, hint) {
    const err = s.errors[name];
    const id = `q-${name}`;
    const desc = err ? `${id}-err` : hint ? `${id}-hint` : "";
    return `<div><label for="${id}" class="field-label">${labelReq(label, req)}</label>${control(id, err ? ` aria-invalid="true"` : "", desc ? ` aria-describedby="${desc}"` : "")}${
      err ? `<p id="${id}-err" class="field-error">${esc(err)}</p>` : hint ? `<p id="${id}-hint" class="field-hint">${esc(hint)}</p>` : ""
    }</div>`;
  }
  function choices(s, name, legend, type, options, cols) {
    const v = s.values[name];
    const err = s.errors[name];
    return `<fieldset data-field="${name}"${err ? ` aria-describedby="q-${name}-err"` : ""}><legend class="field-label">${esc(legend)}${
      type === "radio" ? '<span class="text-terracotta" aria-hidden="true"> *</span>' : '<span class="font-normal text-ink-soft"> (Mehrfachauswahl)</span>'
    }</legend><div class="mt-1 grid gap-2.5 ${cols}">${options
      .map((o) => {
        const on = Array.isArray(v) ? v.includes(o.value) : v === o.value;
        return `<label class="flex cursor-pointer gap-3 rounded-xl border-[1.5px] bg-white p-3.5 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-saffron ${
          on ? "border-terracotta bg-terracotta/5" : "border-sand hover:border-[#cdb894]"
        }"><input type="${type}" name="${name}" value="${o.value}" ${on ? "checked" : ""} class="mt-1 h-4 w-4 shrink-0 accent-[#b8492a]"><span><span class="block font-medium">${esc(o.label)}</span>${
          o.hint ? `<span class="block text-sm text-ink-soft">${esc(o.hint)}</span>` : ""
        }</span></label>`;
      })
      .join("")}</div>${err ? `<p id="q-${name}-err" class="field-error">${esc(err)}</p>` : ""}</fieldset>`;
  }

  function renderQuote(focusHeading = false) {
    const root = $("#quote-root");
    if (!root) return;
    if (!quoteState) {
      quoteState = {
        step: 0,
        errors: {},
        done: null,
        values: { occasion: "", eventDate: "", eventTime: "", guests: "", postalCode: "", city: "", serviceLevel: "", formats: [], dietaryNotes: "", budget: "", name: "", email: "", phone: "", company: "", message: "", consent: false },
      };
      if (P.OCCASIONS.some((o) => o.value === prefill.anlass)) quoteState.values.occasion = prefill.anlass;
      if (/^\d{5}$/.test(prefill.plz || "")) quoteState.values.postalCode = prefill.plz;
    }
    const s = quoteState;
    const v = s.values;
    if (s.done) {
      root.innerHTML = `<div class="rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-sand md:p-10" role="status"><span aria-hidden="true" class="grid h-14 w-14 place-items-center rounded-full bg-olive text-cream"><svg viewBox="0 0 24 24" class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg></span><h2 tabindex="-1" class="mt-6 text-3xl outline-none md:text-4xl">Vielen Dank, ${esc(v.name.split(" ")[0])}!</h2><p class="mt-3 text-lg leading-relaxed text-ink-soft">Ihre Anfrage ist bei uns angekommen. Ihre Anfragenummer lautet <strong class="font-semibold text-ink">${s.done.ref}</strong>.</p><ul class="mt-6 space-y-2 leading-relaxed text-ink-soft"><li>• Wir melden uns per E-Mail${v.phone ? " oder telefonisch" : ""} mit Rückfragen oder einem Angebot.</li>${
        s.done.short ? "<li>• Ihr Termin ist recht kurzfristig – wir prüfen die Verfügbarkeit mit Vorrang.</li>" : ""
      }${s.done.outside ? "<li>• Ihr Ort liegt außerhalb unseres Standard-Liefergebiets. Wir prüfen die Lieferung und nennen Ihnen die Konditionen.</li>" : ""}<li>• Ihre Anfrage ist unverbindlich – verbindlich wird es erst mit Ihrer Bestätigung unseres Angebots.</li></ul><p class="mt-6 rounded-xl bg-linen p-3 text-sm">Vorschau: Diese Anfrage wurde nicht gesendet und nicht gespeichert.</p><div class="mt-8 flex flex-wrap gap-3"><a href="#start" class="btn btn-secondary">Zur Startseite</a><button type="button" data-new class="btn btn-secondary">Neue Anfrage testen</button></div></div>`;
      $("[data-new]", root).onclick = () => {
        quoteState = null;
        prefill = {};
        renderQuote(true);
      };
      $("h2", root).focus();
      return;
    }
    const area = /^\d{5}$/.test(v.postalCode) ? P.areas.find((a) => a.postalCodes.includes(v.postalCode)) : null;
    const short = v.eventDate && v.eventDate >= today() && v.eventDate < plusDays(P.minLeadDays);
    const few = v.guests !== "" && Number(v.guests) > 0 && Number(v.guests) < P.minGuests;
    let body = "";
    if (s.step === 0) {
      body = `${choices(s, "occasion", "Anlass", "radio", P.OCCASIONS, "sm:grid-cols-2")}
      <div class="grid gap-6 sm:grid-cols-2">${field(s, "eventDate", "Datum", true, (id, inv, d) => `<input id="${id}" name="eventDate" type="date" class="input" min="${today()}" value="${esc(v.eventDate)}"${inv}${d}>`, short ? "Kurzfristiger Termin – wir prüfen die Verfügbarkeit gern." : " ")}
      ${field(s, "eventTime", "Uhrzeit (Essensbeginn)", false, (id, inv, d) => `<input id="${id}" name="eventTime" type="time" class="input" value="${esc(v.eventTime)}"${inv}${d}>`)}</div>
      ${field(s, "guests", "Anzahl Gäste", true, (id, inv, d) => `<input id="${id}" name="guests" type="number" inputmode="numeric" min="1" max="2000" class="input sm:max-w-[12rem]" value="${esc(v.guests)}"${inv}${d}>`, few ? `Unsere Formate starten meist ab ${P.minGuests} Personen – fragen Sie trotzdem gern an.` : "Eine Schätzung genügt.")}
      <div class="grid gap-6 sm:grid-cols-[12rem_1fr]">${field(s, "postalCode", "PLZ Veranstaltungsort", true, (id, inv, d) => `<input id="${id}" name="postalCode" inputmode="numeric" autocomplete="postal-code" maxlength="5" class="input" value="${esc(v.postalCode)}"${inv}${d}>`)}
      ${field(s, "city", "Ort / Location", false, (id, inv, d) => `<input id="${id}" name="city" autocomplete="address-level2" class="input" placeholder="z. B. Wedel, Schulauer Fährhaus" value="${esc(v.city)}"${inv}${d}>`)}</div>
      <p aria-live="polite" class="-mt-3 text-sm" data-area>${area ? `<span class="font-medium text-olive-dark">✓ Im Liefergebiet: ${esc(area.name)}</span>` : /^\d{5}$/.test(v.postalCode) ? '<span class="text-ink-soft">Außerhalb unseres Standard-Liefergebiets – wir prüfen die Lieferung gern.</span>' : ""}</p>`;
    } else if (s.step === 1) {
      body = `${choices(s, "serviceLevel", "Wie viel Service wünschen Sie?", "radio", P.SERVICE_LEVELS, "sm:grid-cols-2")}
      ${choices(s, "formats", "Welche Formate interessieren Sie?", "checkbox", P.FORMATS, "grid-cols-2 sm:grid-cols-3")}
      ${field(s, "dietaryNotes", "Ernährungswünsche & Allergien", false, (id, inv, d) => `<textarea id="${id}" name="dietaryNotes" rows="3" class="input"${inv}${d}>${esc(v.dietaryNotes)}</textarea>`, "z. B. 8 vegetarisch, 2 vegan, 1× glutenfrei, Nussallergie")}
      ${field(s, "budget", "Budget", false, (id, inv, d) => `<select id="${id}" name="budget" class="input sm:max-w-sm"${inv}${d}>${P.BUDGETS.map((b) => `<option value="${b.value}" ${b.value === v.budget ? "selected" : ""}>${esc(b.label)}</option>`).join("")}</select>`)}`;
    } else {
      body = `<div class="grid gap-6 sm:grid-cols-2">
      ${field(s, "name", "Name", true, (id, inv, d) => `<input id="${id}" name="name" autocomplete="name" class="input" value="${esc(v.name)}"${inv}${d}>`)}
      ${field(s, "company", "Firma", false, (id, inv, d) => `<input id="${id}" name="company" autocomplete="organization" class="input" value="${esc(v.company)}"${inv}${d}>`)}
      ${field(s, "email", "E-Mail", true, (id, inv, d) => `<input id="${id}" name="email" type="email" autocomplete="email" class="input" value="${esc(v.email)}"${inv}${d}>`)}
      ${field(s, "phone", "Telefon", false, (id, inv, d) => `<input id="${id}" name="phone" type="tel" autocomplete="tel" class="input" value="${esc(v.phone)}"${inv}${d}>`, "Für schnelle Rückfragen")}</div>
      ${field(s, "message", "Ihre Nachricht", false, (id, inv, d) => `<textarea id="${id}" name="message" rows="4" class="input"${inv}${d}>${esc(v.message)}</textarea>`, "Ablauf, Location, besondere Wünsche – alles, was uns hilft.")}
      <div><label class="flex cursor-pointer gap-3"><input type="checkbox" name="consent" class="mt-1 h-5 w-5 shrink-0 accent-[#b8492a]" ${v.consent ? "checked" : ""}${s.errors.consent ? ' aria-invalid="true" aria-describedby="q-consent-err"' : ""}><span class="leading-relaxed text-ink-soft">Ich bin einverstanden, dass meine Angaben – einschließlich etwaiger Angaben zu Allergien und Unverträglichkeiten – zur Bearbeitung meiner Anfrage gespeichert und verwendet werden. Details in der <a href="#datenschutz" class="font-medium text-terracotta underline underline-offset-4">Datenschutzerklärung</a>.<span class="text-terracotta" aria-hidden="true"> *</span></span></label>${
        s.errors.consent ? `<p id="q-consent-err" class="field-error">${esc(s.errors.consent)}</p>` : ""
      }</div>`;
    }
    root.innerHTML = `<form novalidate class="relative rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-sand sm:p-7 md:p-10">
      <ol class="flex gap-2" aria-label="Fortschritt">${STEPS.map((st, i) => `<li class="flex-1"${i === s.step ? ' aria-current="step"' : ""}><span class="block h-1.5 rounded-full ${i <= s.step ? "bg-terracotta" : "bg-sand"}"></span><span class="mt-2 hidden text-sm sm:block ${i === s.step ? "font-semibold text-ink" : "text-ink-soft"}">${st.title}</span></li>`).join("")}</ol>
      <p class="mt-6 text-sm font-medium text-ink-soft">Schritt ${s.step + 1} von ${STEPS.length}</p>
      <h2 tabindex="-1" class="mt-1 text-3xl outline-none">${STEPS[s.step].title}</h2>
      <div class="mt-8 grid gap-7">${body}</div>
      <div class="mt-10 flex flex-col-reverse gap-3 border-t border-sand pt-6 sm:flex-row sm:items-center sm:justify-between">
        ${s.step > 0 ? '<button type="button" data-back class="btn btn-secondary">Zurück</button>' : '<span class="text-sm text-ink-soft">Kostenlos & unverbindlich</span>'}
        <button type="submit" class="btn btn-primary">${s.step < STEPS.length - 1 ? "Weiter" : "Anfrage absenden"}</button>
      </div></form>`;
    const form = $("form", root);
    const read = () => {
      for (const el of form.elements) {
        if (!el.name) continue;
        if (el.type === "radio") { if (el.checked) v[el.name] = el.value; }
        else if (el.type === "checkbox" && el.name === "formats") v.formats = $$('input[name="formats"]:checked', form).map((x) => x.value);
        else if (el.type === "checkbox") v[el.name] = el.checked;
        else v[el.name] = el.value;
      }
    };
    form.addEventListener("change", (e) => {
      read();
      if (e.target.type === "radio" || e.target.type === "checkbox") {
        delete s.errors[e.target.name];
        const pos = window.scrollY;
        renderQuote();
        window.scrollTo({ top: pos });
        $(`[name="${e.target.name}"]${e.target.type === "radio" || e.target.name === "formats" ? `[value="${e.target.value}"]` : ""}`, root)?.focus({ preventScroll: true });
      }
    });
    form.addEventListener("input", (e) => {
      if (e.target.name === "eventDate" || e.target.name === "guests") {
        read();
        const hint = $(`#q-${e.target.name}-hint`, root);
        if (hint && e.target.name === "eventDate") {
          const sh = v.eventDate && v.eventDate >= today() && v.eventDate < plusDays(P.minLeadDays);
          hint.textContent = sh ? "Kurzfristiger Termin – wir prüfen die Verfügbarkeit gern." : " ";
        }
        if (hint && e.target.name === "guests") {
          const f = v.guests !== "" && Number(v.guests) > 0 && Number(v.guests) < P.minGuests;
          hint.textContent = f ? `Unsere Formate starten meist ab ${P.minGuests} Personen – fragen Sie trotzdem gern an.` : "Eine Schätzung genügt.";
        }
      }
      if (e.target.name === "postalCode") {
        e.target.value = e.target.value.replace(/\D/g, "").slice(0, 5);
        read();
        const a = /^\d{5}$/.test(v.postalCode) ? P.areas.find((x) => x.postalCodes.includes(v.postalCode)) : null;
        $("[data-area]", root).innerHTML = a ? `<span class="font-medium text-olive-dark">✓ Im Liefergebiet: ${esc(a.name)}</span>` : /^\d{5}$/.test(v.postalCode) ? '<span class="text-ink-soft">Außerhalb unseres Standard-Liefergebiets – wir prüfen die Lieferung gern.</span>' : "";
      }
    });
    $("[data-back]", root)?.addEventListener("click", () => {
      read();
      s.errors = {};
      s.step--;
      renderQuote(true);
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      read();
      const fields = s.step < STEPS.length - 1 ? STEPS[s.step].fields : STEPS.flatMap((x) => x.fields);
      s.errors = validate(v, fields);
      if (Object.keys(s.errors).length) {
        const bad = STEPS.findIndex((x) => x.fields.some((f) => s.errors[f]));
        if (bad >= 0) s.step = bad;
        renderQuote();
        const target = $('[aria-invalid="true"], fieldset[aria-describedby] input', root);
        target?.scrollIntoView({ block: "center", behavior: "smooth" });
        target?.focus({ preventScroll: true });
        return;
      }
      if (s.step < STEPS.length - 1) {
        s.step++;
        renderQuote(true);
        return;
      }
      const inArea = P.areas.some((a) => a.postalCodes.includes(v.postalCode));
      s.done = { ref: ref(), short, outside: !inArea };
      renderQuote();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    if (focusHeading) {
      $("h2", root).focus({ preventScroll: true });
      root.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }

  show(location.hash.slice(1), false);
}
