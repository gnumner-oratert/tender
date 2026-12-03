// Shared helpers for every page (built per language from src/app.js)
(function () {
  const A = window.APP;
  // Monitoring plans (flagged notices only); defaults so an older config.js keeps working
  // yearly Monitoring plans (watch_y, watch_org_y): about 8.5 months' price, like the supplier yearly plan
  A.PRICES = Object.assign({ watch: 3000, watch_org: 9900, watch_y: 25500, watch_org_y: 84900, consult_y: 212900 }, A.PRICES);
  A.LAUNCH_PRICES = A.LAUNCH_PRICES && Object.assign({ watch: 2000, watch_org: 6900, watch_y: 15900, watch_org_y: 54900, consult_y: 158900 }, A.LAUNCH_PRICES);
  A.CONSULT_CLIENTS = A.CONSULT_CLIENTS || 15;
  A.WATCH_CC = A.WATCH_CC || 5;
  // New Year offer: % off one plan until a date (inclusive); config.js may override or set PROMO: null
  // optional offer: % off some plans until a date, e.g. PROMO: { plans: ["year"], pct: 20, until: "2027-01-10" } in config.js (off by default)
  A.PROMO = A.PROMO ? Object.assign({ plans: ["year"], pct: 20, until: "2000-01-01" }, A.PROMO) : null;
  if (A.PROMO && !A.PROMO.plans) A.PROMO.plans = [A.PROMO.plan];
  const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Yerevan" });
  window.promoOn = p => !!(A.PROMO && (!p || A.PROMO.plans.includes(p)) && today() <= A.PROMO.until);
  const promo = (p, v) => promoOn(p) ? Math.round(v * (100 - A.PROMO.pct) / 10000) * 100 : v;
  const LANG = "hy";
  window.LANG = LANG;
  const LOCALE = "hy-AM";
  const configured = A.SUPABASE_URL.indexOf("YOUR-PROJECT") < 0 && A.SUPABASE_ANON_KEY.indexOf("YOUR-") < 0;
  window.sb = configured && window.supabase ? window.supabase.createClient(A.SUPABASE_URL, A.SUPABASE_ANON_KEY) : null;

  // Category ids must match scripts/categories.py
  A.CATEGORIES = [
    ["food", "Սննդամթերք և խմիչքներ"],
    ["medical", "Դեղեր և բժշկական ապրանքներ"],
    ["it", "Համակարգչային տեխնիկա և ծրագրեր"],
    ["telecom", "Կապ և ինտերնետ"],
    ["works", "Շինարարական և նորոգման աշխատանքներ"],
    ["materials", "Շինանյութեր, էլեկտրատեխնիկա, գործիքներ"],
    ["design", "Նախագծում, փորձաքննություն, տեխհսկողություն"],
    ["fuel_auto", "Վառելիք, ավտոմեքենաներ, պահեստամասեր"],
    ["transport", "Փոխադրում և տրանսպորտային ծառայություններ"],
    ["office", "Գրասենյակային ապրանքներ և կահույք"],
    ["household", "Տնտեսական ապրանքներ և մաքրման ծառայություններ"],
    ["security", "Պահնորդություն և անվտանգության համակարգեր"],
    ["engineering", "Ջեռուցում, օդորակում, ինժեներական համակարգեր"],
    ["equipment", "Սարքավորումներ և կենցաղային տեխնիկա"],
    ["events", "Միջոցառումներ, գովազդ, տպագրություն"],
    ["textile", "Հագուստ, համազգեստ, սպորտային գույք"],
    ["services", "Մասնագիտական ծառայություններ"],
    ["agro", "Գյուղատնտեսություն և կանաչապատում"],
    ["other", "Այլ (չդասակարգված)"]
  ];
  A.KINDS = [
    ["gnanshum", "Գնանշման հարցումներ"],
    ["bac", "Բաց մրցույթներ"],
    ["achurd", "Էլեկտրոնային աճուրդներ"]
  ];
  A.NOTIFY_LANGS = [["hy", "Հայերեն"], ["ru", "Русский"], ["en", "English"]];

  window.fmtNum = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, LANG === "ru" ? "\u00a0" : ",");
  window.amd = n => fmtNum(n) + " դրամ";
  window.esc = s => String(s ?? "").replace(/\uf6b6/g, "«").replace(/\uf6b7/g, "»").replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\ue000-\uf8ff]/g, "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  window.catName = id => (A.CATEGORIES.find(c => c[0] === id) || [id, id])[1];
  // dates are formatted by hand: some browsers lack Armenian locale data and fall back to Russian
  const MONTHS = "հունվարի փետրվարի մարտի ապրիլի մայիսի հունիսի հուլիսի օգոստոսի սեպտեմբերի հոկտեմբերի նոյեմբերի դեկտեմբերի".split(" ");
  window.fmtDate = d => {
    if (!d) return "—";
    const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
    if (!y || !m || !day) return String(d);
    return `${day} ${MONTHS[m - 1]} ${y} թ.`.trim();
  };

  window.checkboxes = (el, list, name, selected) => {
    el.innerHTML = list.map(([id, label]) =>
      `<label class="chk"><input type="checkbox" name="${name}" value="${id}"${selected.includes(id) ? " checked" : ""}><span>${esc(label)}</span></label>`).join("");
  };
  window.checked = (form, name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map(i => i.value);
  window.say = (el, text, kind) => { el.className = "msg" + (kind ? " " + kind : ""); el.textContent = text || ""; };

  window.planLabel = p => ({ month: "Ամսական", year: "Տարեկան", consult: "Խորհրդատու",
    watch: "Մոնիտորինգ (անհատ)", watch_org: "Մոնիտորինգ (կազմակերպություն)",
    watch_y: "Մոնիտորինգ (անհատ, տարեկան)",
    watch_org_y: "Մոնիտորինգ (կազմակերպություն, տարեկան)",
    consult_y: "Խորհրդատու (տարեկան)" }[p] || p);
  window.isWatch = p => ["watch", "watch_org", "watch_y", "watch_org_y"].includes(p);
  window.isYearly = p => p === "year" || /_y$/.test(p || "");
  window.isOrgWatch = p => p === "watch_org" || p === "watch_org_y";
  window.isConsult = p => p === "consult" || p === "consult_y";
  // launch price applies to subscribers who signed up among the first LAUNCH_SEATS, for 12 months
  window.hasLaunch = sub => !!(sub && sub.launch && (!sub.launch_until || sub.launch_until >= new Date().toISOString().slice(0, 10)));
  window.basePriceOf = (p, sub) => (hasLaunch(sub) && A.LAUNCH_PRICES ? A.LAUNCH_PRICES : A.PRICES)[p] || A.PRICES.month;
  window.priceOf = (p, sub) => promo(p, basePriceOf(p, sub));
  window.planPrice = (p, sub) => `${amd(priceOf(p, sub))} (${isYearly(p) ? "1 տարի" : "1 ամիս"})` +
    (hasLaunch(sub) ? " — մեկնարկային գին" : "") +
    (promoOn(p) ? ` — ամանորյա զեղչ ${A.PROMO.pct}%` : "");
  // seats left at the launch price (null when unknown)
  window.launchSeats = async (watch) => { if (!sb) return null; const { data, error } = await sb.rpc(watch ? "launch_seats_left_watch" : "launch_seats_left"); return error ? null : data; };
  window.statusLabel = s => ({ trial: "Փորձաշրջան", active: "Ակտիվ",
    paused: "Դադարեցված", expired: "Ժամկետն անցել է" }[s] || s);

  window.invoiceHtml = (sub) => {
    const P = A.PAYEE;
    return `<dl class="inv">
      <dt>Ստացող</dt><dd>${esc(P.name)}</dd>
      <dt>ՀՎՀՀ</dt><dd>${esc(P.tin)}</dd>
      <dt>Բանկ</dt><dd>${esc(P.bank)}</dd>
      <dt>Հաշվեհամար</dt><dd>${esc(P.account)}</dd>
      <dt>Գումար</dt><dd>${planPrice(sub.plan, sub)}</dd>
      <dt>Նպատակ</dt><dd>${sub.tin ? "Գնումների ծանուցումներ, ՀՎՀՀ " + esc(sub.tin) : "Գնումների ծանուցումներ, " + esc(sub.email)}</dd>
    </dl>
    <p class="small muted">Փոխանցումից հետո գրեք ${esc(P.contact)}, և մեկ աշխատանքային օրվա ընթացքում կակտիվացնենք բաժանորդագրությունը։ Պաշտոնական հաշիվ-ապրանքագիր կարող ենք ուղարկել նաև էլ. փոստով։</p>`;
  };

  window.session = async () => sb ? (await sb.auth.getSession()).data.session : null;
  window.phoneOk = p => (p || "").replace(/\D/g, "").length >= 8;
  window.qs = k => new URLSearchParams(location.search).get(k) || "";
  window.notConfigured = "Գրանցումը դեռ միացված չէ։ Փորձեք ավելի ուշ կամ գրեք մեզ։";

  document.addEventListener("DOMContentLoaded", () => {
    const f = document.querySelector("footer");
    if (f) f.innerHTML = `<span>© ${new Date().getFullYear()} ${esc(A.BRAND)}</span>
      <span>Տվյալների աղբյուրը՝ gnumner.minfin.am, eauction.armeps.am</span>`;
    document.querySelectorAll("[data-brand]").forEach(e => e.textContent = A.BRAND);
    const show = (e, p, v) => { if (promoOn(p)) e.innerHTML = `<s class="was">${amd(v)}</s>${amd(promo(p, v))}`; else e.textContent = amd(v); };
    document.querySelectorAll("[data-price]").forEach(e => show(e, e.dataset.price, A.PRICES[e.dataset.price]));
    document.querySelectorAll("[data-launch]").forEach(e => show(e, e.dataset.launch, (A.LAUNCH_PRICES || A.PRICES)[e.dataset.launch]));
    // New Year offer ribbon and plan badge
    if (promoOn()) {
      const [, pm, pd] = A.PROMO.until.split("-").map(Number);
      const MON = ["հունվարի", "փետրվարի", "մարտի", "ապրիլի", "մայիսի", "հունիսի",
                   "հուլիսի", "օգոստոսի", "սեպտեմբերի", "հոկտեմբերի", "նոյեմբերի", "դեկտեմբերի"][pm - 1];
      const d = "hy" === "hy" ? `${MON} ${pd}` : `${pd} ${MON}`;
      let closed = false; try { closed = localStorage.getItem("promo-closed") === A.PROMO.until; } catch (e) {}
      document.querySelectorAll("[data-promo]").forEach(b => {
        if (closed) return;
        b.querySelector("[data-promo-text]").innerHTML = `Ամանորյա առաջարկ. <b>տարեկան փաթեթ՝ ${A.PROMO.pct}% զեղչով</b> մինչև ${d}-ը։`;
        b.hidden = false;
        b.querySelector("[data-promo-close]").onclick = () => { b.hidden = true; try { localStorage.setItem("promo-closed", A.PROMO.until); } catch (e) {} };
      });
      document.querySelectorAll("[data-promo-badge]").forEach(e => { if (!promoOn(e.dataset.promoBadge)) return; e.textContent = `−${A.PROMO.pct}% մինչև ${d}`; e.hidden = false; });
    }
    document.querySelectorAll("[data-seats-total]").forEach(e => e.textContent = A.LAUNCH_SEATS || 50);
    // launch offer: show while seats are left (or when the count is unknown)
    // the main plans and the Monitoring plans have separate seat counts (data-w marks the Monitoring ones)
    for (const w of [false, true]) {
      const sel = x => `[${x}]${w ? "[data-w]" : ":not([data-w])"}`;
      if (document.querySelector(sel("data-launch-box")) && A.LAUNCH_PRICES) launchSeats(w).then(n => {
        document.querySelectorAll(sel("data-launch-box")).forEach(b => b.hidden = n === 0);
        if (n !== null) document.querySelectorAll(sel("data-seats")).forEach(e => e.textContent = n);
        document.querySelectorAll(sel("data-seats-line")).forEach(e => e.hidden = n === null);
      });
    }
    document.querySelectorAll("[data-trial]").forEach(e => e.textContent = A.TRIAL_DAYS);
    document.querySelectorAll("[data-clients]").forEach(e => e.textContent = A.CONSULT_CLIENTS);
    document.querySelectorAll("[data-contact]").forEach(e => e.textContent = A.PAYEE.contact);
    // mobile menu
    const mb = document.querySelector(".menu"), nb = document.getElementById("nav");
    if (mb) mb.onclick = () => { const o = mb.getAttribute("aria-expanded") !== "true"; mb.setAttribute("aria-expanded", o); nb.classList.toggle("open", o); };
    if (!configured && !document.body.dataset.quiet) {
      const b = document.createElement("div"); b.className = "cfg";
      b.textContent = "Գրանցումը դեռ միացված չէ. լրացրեք config.js ֆայլը (տես INTEGRATION.md)։";
      document.body.prepend(b);
    }
  });
})();

// ---------- site assistant (bottom-right chat; Edge Function "chat") ----------
document.addEventListener("DOMContentLoaded", () => {
  if (!window.sb || document.body.dataset.nochat !== undefined) return;
  const T = {
    title: "GnumnerAI օգնական",
    sub: "Պատասխանում է հայերեն, ռուսերեն, անգլերեն",
    hello: "Բարև ձեզ։ Հարցրեք GnumnerAI-ի մասին՝ գներ, ոլորտներ, ինչպես սկսել։",
    chips: ["Ինչ արժե", "Իմ ոլորտը կա՞", "Ինչ է Մոնիտորինգը", "Ինչպես վճարել"],
    ph: "Գրեք ձեր հարցը",
    send: "Ուղարկել", open: "Հարց տվեք", close: "Փակել",
    wait: "Մտածում եմ…",
    mail: "Այս հարցին ավելի լավ կպատասխանենք նամակով՝",
    err: "Չհաջողվեց պատասխանել։ Փորձեք մի քիչ հետո կամ գրեք մեզ։",
    limit: "Այսօրվա հարցերի սահմանաչափը լրացել է։ Գրեք մեզ, կպատասխանենք։",
    foot: "Պատասխանները AI-ից են և կարող են անճշտություններ պարունակել։"
  };
  const em = (APP.CONTACT && /@/.test(APP.CONTACT.email || "") && !/ԼՐԱՑՆԵԼ/.test(APP.CONTACT.email)) ? APP.CONTACT.email : "";
  const mailLink = () => em ? `<a href="mailto:${esc(em)}">${esc(em)}</a>` : `<a href="contact.html">Կապ</a>`;
  let hist = []; try { hist = JSON.parse(sessionStorage.getItem("gai-chat") || "[]"); } catch (e) {}
  const save = () => { try { sessionStorage.setItem("gai-chat", JSON.stringify(hist.slice(-12))); } catch (e) {} };
  const PAGES = { signup: "Գրանցվել", pricing: "Գներ", features: "Հնարավորություններ", tools: "Սև ցուցակ և գներ", contact: "Կապ", faq: "Հարցեր", monitor: "Մոնիտորինգ", "law-2027": "Օրենք 2027", account: "Իմ էջը", about: "Մեր մասին" };
  const fmt = t => esc(t).replace(/\(?\b([a-z0-9-]+)\.html(#[\w-]+)?\)?/g, (m, u, h) => ` <a href="${u}.html${h || ""}">${PAGES[u] || u}</a>`).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/^#+\s*/gm, "").replace(/\n/g, "<br>");

  const w = document.createElement("div"); w.className = "gchat";
  w.innerHTML = `<button type="button" class="gchat-fab" aria-expanded="false" aria-controls="gchat-box" aria-label="${T.open}"><span class="gchat-ai" aria-hidden="true">AI</span><i class="gsp g1" aria-hidden="true">✦</i><i class="gsp g2" aria-hidden="true">✦</i><i class="gsp g3" aria-hidden="true">✦</i></button>
  <div class="gchat-box" id="gchat-box" role="dialog" aria-label="${T.title}" hidden>
    <div class="gchat-hd"><div><b>${T.title}</b><small>${T.sub}</small></div><button type="button" class="gchat-x" aria-label="${T.close}">×</button></div>
    <div class="gchat-log" aria-live="polite"></div>
    <div class="gchat-chips"></div>
    <form class="gchat-f"><input type="text" maxlength="500" placeholder="${T.ph}" aria-label="${T.ph}"><button type="submit" aria-label="${T.send}">➤</button></form>
    <p class="gchat-foot">${T.foot}</p>
  </div>`;
  document.body.appendChild(w);
  const box = w.querySelector(".gchat-box"), log = w.querySelector(".gchat-log"), f = w.querySelector("form"), inp = f.querySelector("input"), fab = w.querySelector(".gchat-fab");
  const add = (cls, html) => { const d = document.createElement("div"); d.className = "gmsg " + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  const render = () => {
    log.innerHTML = ""; add("bot", esc(T.hello));
    hist.forEach(m => add(m.role === "user" ? "me" : "bot", m.role === "user" ? esc(m.text) : fmt(m.text) + (m.contact ? `<div class="gmail">${T.mail} ${mailLink()}</div>` : "")));
    w.querySelector(".gchat-chips").innerHTML = hist.length ? "" : T.chips.map(c => `<button type="button">${esc(c)}</button>`).join("");
  };
  const toggle = open => { box.hidden = !open; fab.setAttribute("aria-expanded", String(open)); if (open) { render(); inp.focus(); } };
  fab.onclick = () => toggle(box.hidden);
  w.querySelector(".gchat-x").onclick = () => { toggle(false); fab.focus(); };
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden) { toggle(false); fab.focus(); } });
  w.querySelector(".gchat-chips").onclick = e => { if (e.target.tagName === "BUTTON") { inp.value = e.target.textContent; f.requestSubmit(); } };
  let busy = false;
  f.onsubmit = async e => {
    e.preventDefault();
    const q = inp.value.trim(); if (!q || busy) return;
    busy = true; inp.value = ""; w.querySelector(".gchat-chips").innerHTML = "";
    add("me", esc(q)); const wait = add("bot wait", esc(T.wait));
    try {
      const { data, error } = await sb.functions.invoke("chat", { body: { q, lang: "hy", page: location.pathname.split("/").pop(), history: hist.slice(-6) } });
      wait.remove();
      if (error) {
        const st = error.context && error.context.status;
        add("bot", (st === 429 ? esc(T.limit) : esc(T.err)) + `<div class="gmail">${mailLink()}</div>`);
      } else {
        hist.push({ role: "user", text: q }, { role: "assistant", text: data.answer, contact: !!data.contact }); save();
        add("bot", fmt(data.answer) + (data.contact ? `<div class="gmail">${T.mail} ${mailLink()}</div>` : ""));
      }
    } catch (x) { wait.remove(); add("bot", esc(T.err) + `<div class="gmail">${mailLink()}</div>`); }
    busy = false; inp.focus();
  };
});

// sticky header: a thin line and shadow once the page is scrolled
document.addEventListener("DOMContentLoaded", () => { const t = document.querySelector(".topbar"); if (!t) return;
  const f = () => t.classList.toggle("scrolled", window.scrollY > 8); f(); window.addEventListener("scroll", f, { passive: true }); });
