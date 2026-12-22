// Shared helpers for every page (built per language from src/app.js)
(function () {
  const A = window.APP;
  // Monitoring plans (flagged notices only); defaults so an older config.js keeps working
  // yearly Monitoring plans (watch_y, watch_org_y): about 8.5 months' price, like the supplier yearly plan
  A.PRICES = Object.assign({ watch: 3000, watch_org: 9900, watch_y: 25500, watch_org_y: 84900, consult_y: 212900, consult_pro: 49800, consult_pro_y: 425900, acc: 4900, acc_y: 49000 }, A.PRICES);
  A.LAUNCH_PRICES = A.LAUNCH_PRICES && Object.assign({ watch: 2000, watch_org: 6900, watch_y: 15900, watch_org_y: 54900, consult_y: 158900, consult_pro: 39800, consult_pro_y: 317900, acc: 3900, acc_y: 39000 }, A.LAUNCH_PRICES);
  A.CONSULT_CLIENTS = A.CONSULT_CLIENTS || 6;          // «Խորհրդատու»
  A.CONSULT_PRO_CLIENTS = A.CONSULT_PRO_CLIENTS || 15;  // «Խորհրդատու PRO»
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

  window.planLabel = p => ({ month: "Մատակարար, ամսական",
    year: "Մատակարար, տարեկան",
    consult: "Խորհրդատու, ամսական",
    consult_y: "Խորհրդատու, տարեկան",
    consult_pro: "Խորհրդատու PRO, ամսական",
    consult_pro_y: "Խորհրդատու PRO, տարեկան",
    acc: "Հաշվապահ, ամսական",
    acc_y: "Հաշվապահ, տարեկան",
    watch: "Մոնիտորինգ, անհատ, ամսական",
    watch_org: "Մոնիտորինգ, կազմակերպություն, ամսական",
    watch_y: "Մոնիտորինգ, անհատ, տարեկան",
    watch_org_y: "Մոնիտորինգ, կազմակերպություն, տարեկան" }[p] || p);
  window.isAcc = p => p === "acc" || p === "acc_y";
  window.isWatch = p => ["watch", "watch_org", "watch_y", "watch_org_y"].includes(p);
  window.isYearly = p => p === "year" || /_y$/.test(p || "");
  window.isOrgWatch = p => p === "watch_org" || p === "watch_org_y";
  window.isConsult = p => ["consult", "consult_y", "consult_pro", "consult_pro_y"].includes(p);
  window.isConsultPro = p => p === "consult_pro" || p === "consult_pro_y";
  // how many client companies a consultant may add (a per-account client_limit overrides the plan)
  window.clientLimit = sub => (sub && sub.client_limit) || (isConsultPro(sub && sub.plan) ? A.CONSULT_PRO_CLIENTS : A.CONSULT_CLIENTS);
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

  // package name as on the pricing page, and the bank-transfer reference (always in Armenian: it goes to an Armenian bank)
  window.pkgName = p => isAcc(p) ? "Հաշվապահ" : isConsultPro(p) ? "Խորհրդատու PRO" : isConsult(p) ? "Խորհրդատու" : isOrgWatch(p) ? "Մոնիտորինգ Կազմակերպություն" : isWatch(p) ? "Մոնիտորինգ Անհատ" : "Մատակարար";
  window.payPurpose = sub => {
    const head = `${sub.pay_code ?? ""}, «${pkgName(sub.plan)}» ${isYearly(sub.plan) ? "տարեկան" : "ամսական"} փաթեթ, `.replace(/^, /, "");
    const tail = sub.tin ? `, ՀՎՀՀ ${sub.tin}` : "";
    let who = ((sub.tin ? sub.company : (sub.full_name || sub.company)) || sub.email || "").trim();
    const room = 140 - head.length - tail.length;          // banks cut long references; shorten only the name
    if (who.length > room) who = who.slice(0, Math.max(room - 1, 8)).trim() + "…";
    return head + who + tail;
  };
  window.invoiceHtml = (sub) => {
    const P = A.PAYEE, ref = payPurpose(sub), code = esc(sub.pay_code ?? "");
    return `<dl class="inv">
      <dt>Ստացող</dt><dd>${esc(P.name)}</dd>
      <dt>ՀՎՀՀ</dt><dd>${esc(P.tin)}</dd>
      <dt>Բանկ</dt><dd>${esc(P.bank)}</dd>
      <dt>Հաշվեհամար</dt><dd><span class="copyval">${esc(P.account)}</span> <button type="button" class="linkbtn copybtn" data-copy="${esc(P.account)}">Պատճենել</button></dd>
      <dt>Գումար</dt><dd>${planPrice(sub.plan, sub)}</dd>
      <dt>Նպատակ</dt><dd><b class="copyval">${esc(ref)}</b> <button type="button" class="linkbtn copybtn" data-copy="${esc(ref)}">Պատճենել</button>
        <div class="small muted">Գրեք ճիշտ այսպես. Ձեր կոդով՝ ${code}, վճարումն ավելի արագ կգտնենք։</div></dd>
    </dl>
    <p class="small muted">Փոխանցումից հետո սեղմեք «Վճարել եմ» կոճակը։ Վճարումը կհաստատենք մեկ աշխատանքային օրվա ընթացքում։ Պաշտոնական հաշիվ-ապրանքագրի համար գրեք ${esc(P.contact)}</p>`;
  };
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest(".copybtn"); if (!b) return;
    const done = () => { const t = b.textContent; b.textContent = "Պատճենված է ✓"; setTimeout(() => b.textContent = t, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, () => {}); 
  });

  window.session = async () => sb ? (await sb.auth.getSession()).data.session : null;
  window.phoneOk = p => (p || "").replace(/\D/g, "").length >= 8;

  // phone with a country-code picker: Armenia first, then the usual neighbours, then the rest by name
  const CC = [["AM", "374"], ["RU", "7"], ["GE", "995"], ["US", "1"], ["FR", "33"], ["DE", "49"], ["GB", "44"], ["AE", "971"],
    ["IR", "98"], ["UA", "380"], ["BY", "375"], ["KZ", "7"], ["AT", "43"], ["AU", "61"], ["AR", "54"], ["BE", "32"], ["BG", "359"],
    ["BR", "55"], ["CA", "1"], ["CH", "41"], ["CN", "86"], ["CY", "357"], ["CZ", "420"], ["DK", "45"], ["EE", "372"], ["EG", "20"],
    ["ES", "34"], ["FI", "358"], ["GR", "30"], ["IL", "972"], ["IN", "91"], ["IQ", "964"], ["IT", "39"], ["JP", "81"], ["KG", "996"],
    ["KR", "82"], ["KW", "965"], ["LB", "961"], ["LT", "370"], ["LV", "371"], ["MD", "373"], ["NL", "31"], ["NO", "47"], ["PL", "48"],
    ["PT", "351"], ["QA", "974"], ["RO", "40"], ["RS", "381"], ["SA", "966"], ["SE", "46"], ["SY", "963"], ["TJ", "992"], ["TM", "993"],
    ["TR", "90"], ["UZ", "998"]];
  const TOP = 8;
  let names = null;
  try { names = new Intl.DisplayNames(["hy"], { type: "region" }); } catch (x) { /* older browsers: ISO code only */ }
  const flag = iso => String.fromCodePoint(...[...iso].map(c => 127397 + c.charCodeAt(0)));
  const HY = Object.fromEntries("AM:Հայաստան,RU:Ռուսաստան,GE:Վրաստան,US:ԱՄՆ,FR:Ֆրանսիա,DE:Գերմանիա,GB:Միացյալ Թագավորություն,AE:ԱՄԷ,IR:Իրան,UA:Ուկրաինա,BY:Բելառուս,KZ:Ղազախստան,AT:Ավստրիա,AU:Ավստրալիա,AR:Արգենտինա,BE:Բելգիա,BG:Բուլղարիա,BR:Բրազիլիա,CA:Կանադա,CH:Շվեյցարիա,CN:Չինաստան,CY:Կիպրոս,CZ:Չեխիա,DK:Դանիա,EE:Էստոնիա,EG:Եգիպտոս,ES:Իսպանիա,FI:Ֆինլանդիա,GR:Հունաստան,IL:Իսրայել,IN:Հնդկաստան,IQ:Իրաք,IT:Իտալիա,JP:Ճապոնիա,KG:Ղրղզստան,KR:Հարավային Կորեա,KW:Քուվեյթ,LB:Լիբանան,LT:Լիտվա,LV:Լատվիա,MD:Մոլդովա,NL:Նիդեռլանդներ,NO:Նորվեգիա,PL:Լեհաստան,PT:Պորտուգալիա,QA:Կատար,RO:Ռումինիա,RS:Սերբիա,SA:Սաուդյան Արաբիա,SE:Շվեդիա,SY:Սիրիա,TJ:Տաջիկստան,TM:Թուրքմենստան,TR:Թուրքիա,UZ:Ուզբեկստան".split(",").map(x => x.split(":")));
  const cname = iso => { if ("hy" === "hy") return HY[iso] || iso; try { return names ? names.of(iso) : iso; } catch (x) { return iso; } };
  const opts = () => {
    const rest = CC.slice(TOP).map(([iso, c]) => [iso, c, cname(iso)]).sort((a, b) => a[2].localeCompare(b[2], "hy"));
    const o = ([iso, c, n]) => `<option value="${iso}" data-cc="${c}">${flag(iso)} +${c} ${esc(n || cname(iso))}</option>`;
    return CC.slice(0, TOP).map(o).join("") + '<option disabled>──────────</option>' + rest.map(o).join("");
  };
  const ccOf = inp => (inp._cc && inp._cc.selectedOptions[0] && inp._cc.selectedOptions[0].dataset.cc) || "374";
  window.phoneField = inp => {   // wraps <input type=tel> with a country select; returns the input
    if (inp._cc) return inp;
    const box = document.createElement("div"); box.className = "phonebox";
    const sel = document.createElement("select"); sel.className = "cc"; sel.setAttribute("aria-label", "Երկրի կոդ");
    sel.innerHTML = opts(); sel.value = "AM";
    inp.parentNode.insertBefore(box, inp); box.append(sel, inp); inp._cc = sel;
    const ph = () => { inp.placeholder = ccOf(inp) === "374" ? "XX XXXXXX" : "համարը"; sel.title = sel.selectedOptions[0].textContent; };
    sel.addEventListener("change", ph); ph();
    return inp;
  };
  window.phoneDigits = inp => {   // national digits after the country code
    let d = (inp.value || "").trim();
    if (/^(\+|00)/.test(d)) return "";   // full international number typed: handled by phoneValue
    d = d.replace(/\D/g, "");
    if (ccOf(inp) !== "39") d = d.replace(/^0+/, "");
    return d;
  };
  window.phoneValue = inp => {   // "+374 99123456"
    const raw = (inp.value || "").trim();
    if (/^(\+|00)/.test(raw)) return "+" + raw.replace(/^00/, "").replace(/\D/g, "");
    return "+" + ccOf(inp) + " " + phoneDigits(inp);
  };
  window.phoneValid = inp => {
    const raw = (inp.value || "").trim();
    if (/^(\+|00)/.test(raw)) { const n = raw.replace(/^00/, "").replace(/\D/g, ""); return n.startsWith("374") ? n.length === 11 : n.length >= 8 && n.length <= 15; }
    const d = phoneDigits(inp);
    return ccOf(inp) === "374" ? d.length === 8 : d.length >= 6 && d.length <= 13;
  };
  window.phoneSet = (inp, v) => {   // fill from a stored value such as "+7 9161234567" or an old "099123456"
    v = (v || "").trim();
    const m = v.match(/^\+(\d+)\s+(.*)$/);
    if (m && inp._cc) {
      const o = [...inp._cc.options].find(x => x.dataset.cc === m[1]);
      if (o) { inp._cc.value = o.value; inp._cc.dispatchEvent(new Event("change")); inp.value = m[2]; return; }
    }
    if (inp._cc) { inp._cc.value = "AM"; inp._cc.dispatchEvent(new Event("change")); }
    inp.value = v.replace(/^\+374\s*/, "");
  };
  window.qs = k => new URLSearchParams(location.search).get(k) || "";
  // a config.js value given per language ({ hy, ru, en }) or as one string
  window.loc = v => v && typeof v === "object" ? (v[LANG] || v.hy || "") : (v || "");
  // footer contact line from config.js: address, phone, e-mail (contact.html lists the same)
  const contactLine = () => {
    const C = A.CONTACT || {}, ok = v => v && v.indexOf("ԼՐԱՑՆԵԼ") < 0, adr = loc(C.address);
    return (ok(adr) ? `<span>${esc(adr)}</span>` : "") +
      (ok(C.phone) ? `<a href="tel:${esc(C.phone.replace(/\s/g, ""))}">${esc(C.phone)}</a>` : "") +
      (ok(C.email) ? `<a href="mailto:${esc(C.email)}">${esc(C.email)}</a>` : "");
  };
  window.notConfigured = "Գրանցումը դեռ միացված չէ։ Փորձեք ավելի ուշ կամ գրեք մեզ։";

  document.addEventListener("DOMContentLoaded", () => {
    const f = document.querySelector(".fend, footer:not(.foot)");
    if (f) f.innerHTML = `<span>© ${new Date().getFullYear()} ${esc(A.BRAND)}</span>
      <span>Տվյալների աղբյուրը՝ gnumner.minfin.am, eauction.armeps.am</span>`;
    const fc = document.querySelector("[data-fcontact]"), cl = contactLine();
    if (fc && cl) fc.innerHTML = cl;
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
    document.querySelectorAll("[data-clients]").forEach(e => e.textContent = e.dataset.clients === "pro" ? A.CONSULT_PRO_CLIENTS : A.CONSULT_CLIENTS);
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
    hello: "Բարև Ձեզ։ Հարցրեք GnumnerAI-ի մասին՝ գներ, ոլորտներ, ինչպես սկսել։",
    chips: ["Ի՞նչ արժե", "Իմ ոլորտը կա՞", "Ի՞նչ է Մոնիտորինգը", "Ինչպե՞ս վճարել"],
    ph: "Գրեք Ձեր հարցը",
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
  const PAGES = { signup: "Գրանցվել", pricing: "Փաթեթներ", features: "Հնարավորություններ", tools: "Անվճար գործիքներ", contact: "Կապ", faq: "Հարցեր", monitor: "Մոնիտորինգ", "law-2027": "Օրենք 2027", account: "Իմ էջը", about: "Մեր մասին" };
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
  // phones: the panel is a full-screen sheet that follows the visible area, so the keyboard never covers or pushes it
  const phone = () => matchMedia("(max-width: 600px)").matches;
  const vv = window.visualViewport;
  const fit = () => {
    if (box.hidden || !phone()) { box.style.height = box.style.top = ""; return; }
    box.style.height = (vv ? vv.height : innerHeight) + "px"; box.style.top = (vv ? vv.offsetTop : 0) + "px";
    log.scrollTop = log.scrollHeight;
  };
  if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
  addEventListener("resize", fit);
  const toggle = open => {
    box.hidden = !open; fab.setAttribute("aria-expanded", String(open));
    w.classList.toggle("open", open); document.documentElement.classList.toggle("gchat-lock", open && phone());
    if (open) { render(); fit(); if (!phone()) inp.focus(); }   // on a phone the keyboard opens only when the visitor taps the field
  };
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
  // the header gets ~16px lower when "scrolled": with one threshold the page jumps back and forth across it and the
  // header shakes, so it turns on past 40px and off only near the very top (below 4px)
  const f = () => { const y = window.scrollY, on = t.classList.contains("scrolled");
    if (!on && y > 40) t.classList.add("scrolled"); else if (on && y < 4) t.classList.remove("scrolled"); };
  f(); window.addEventListener("scroll", f, { passive: true }); });

// header: after sign-in "Log in" becomes "My account" (subscribers -> account, buyers -> post-tender) and "Try free" hides
function authHeader() {
  const a = document.querySelector(".acts .login"), cta = document.querySelector(".acts [data-guest]");
  if (!a) return;
  let s = null;
  try {
    for (const k of Object.keys(localStorage)) if (/^sb-.+-auth-token$/.test(k)) { const v = JSON.parse(localStorage.getItem(k)); s = v && (v.user ? v : v.currentSession) || s; }
  } catch (e) { s = null; }
  const on = !!(s && s.user && s.refresh_token);
  if (!a.dataset.guestText) { a.dataset.guestText = a.textContent; a.dataset.guestHref = a.getAttribute("href"); }
  const buyer = on && (s.user.user_metadata || {}).role === "buyer";
  a.textContent = on ? "Իմ էջը" : a.dataset.guestText;
  a.setAttribute("href", on ? (buyer ? "post-tender.html" : "account.html") : a.dataset.guestHref);
  if (cta) cta.style.display = on ? "none" : "";
  // phone menu: the header button already opens "My account", so the menu offers "Log out" instead
  let lo = document.querySelector(".acts .logout");
  if (!lo) {
    lo = document.createElement("button"); lo.type = "button"; lo.className = "login logout"; lo.textContent = "Ելք";
    a.after(lo);
    lo.onclick = async () => {
      try { if (window.sb) await window.sb.auth.signOut(); } catch (e) {}
      try { for (const k of Object.keys(localStorage)) if (/^sb-.+-auth-token$/.test(k)) localStorage.removeItem(k); } catch (e) {}
      location.href = "index.html";
    };
  }
  a.classList.toggle("is-on", on); lo.classList.toggle("is-on", on);
  const m = document.querySelector(".mast .mcta");   // phone header button: "Try" for guests, "My account" after sign-in
  if (m) {
    if (!m.dataset.guestHtml) { m.dataset.guestHtml = m.innerHTML; m.dataset.guestLabel = m.getAttribute("aria-label") || ""; }
    if (on) { m.textContent = "Իմ էջը"; m.setAttribute("href", buyer ? "post-tender.html" : "account.html"); m.removeAttribute("aria-label"); }
    else { m.innerHTML = m.dataset.guestHtml; m.setAttribute("href", "signup.html"); m.setAttribute("aria-label", m.dataset.guestLabel); }
  }
}
document.addEventListener("DOMContentLoaded", () => {
  authHeader();
  if (window.sb) sb.auth.onAuthStateChange(() => setTimeout(authHeader, 0));
  window.addEventListener("storage", e => { if (/auth-token/.test(e.key || "")) authHeader(); });
});

// trial offer: a small card (a strip on phones) once a visitor has looked around - half the page scrolled or 35 s on it.
// Marketing pages only, never to someone signed in or who has opened the sign-up page, and once per visitor.
(function () {
  const page = location.pathname.replace(/^.*\//, "") || "index.html";
  const store = (v) => { try { if (v) localStorage.setItem("gn-promo", v); return localStorage.getItem("gn-promo"); } catch (e) { return "x"; } };
  if (page === "signup.html") { store("signup"); return; }
  if (!/^(index|features|pricing|faq|about|law-2027|tools)\.html$/.test(page) || store()) return;
  try { for (const k of Object.keys(localStorage)) if (/^sb-.+-auth-token$/.test(k)) return; } catch (e) { return; }
  let done = false, timer = 0;
  const show = () => {
    if (done || store() || document.querySelector(".mbar")) return;
    done = true; clearTimeout(timer); window.removeEventListener("scroll", onScroll);
    store("shown");
    const days = esc(String((window.APP || {}).TRIAL_DAYS || 7));
    const el = document.createElement("aside");
    el.className = "tcard"; el.setAttribute("aria-label", "Անվճար փորձաշրջան");
    el.innerHTML = `<button type="button" class="tcard-x" aria-label="Փակել">&times;</button>
      <b class="tcard-h">Փորձեք ${days} օր անվճար</b>
      <p class="tcard-t">Ընտրեք Ձեր ոլորտները, և առաջին ծանուցումը կստանաք վաղը առավոտյան։ Բանկային քարտ պետք չէ։</p>
      <span class="tcard-s">Առաջին ծանուցումը՝ վաղը առավոտյան, առանց քարտի</span>
      <a class="btn accent sm tcard-go" href="signup.html?src=promo">Գրանցվել</a>`;
    document.body.appendChild(el); document.body.classList.add("has-tcard");
    requestAnimationFrame(() => el.classList.add("on"));
    el.querySelector(".tcard-x").onclick = () => { el.remove(); document.body.classList.remove("has-tcard"); };
    // the button pulses three times as the card appears and twice more 12 s later, then stays still
    setTimeout(() => { const go = el.querySelector(".tcard-go"); if (go) go.classList.add("again"); }, 12000);
  };
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0 && scrollY / h >= 0.5) show();
  };
  document.addEventListener("DOMContentLoaded", () => {
    timer = setTimeout(show, 35000);
    window.addEventListener("scroll", onScroll, { passive: true });
  });
})();

// «Բեր ընկեր»: ?ref=GN-1234 on any page is kept for 30 days and sent with the sign-up / claimed in the account page
(function () {
  try {
    const r = new URLSearchParams(location.search).get("ref");
    if (r && /^GN-\d{3,6}$/i.test(r.trim())) localStorage.setItem("gn-ref", JSON.stringify({ c: r.trim().toUpperCase(), t: Date.now() }));
  } catch (e) {}
})();
window.refCode = function () {
  try {
    const v = JSON.parse(localStorage.getItem("gn-ref") || "null");
    if (v && Date.now() - v.t < 30 * 864e5) return v.c;
  } catch (e) {}
  return "";
};

// install as an app: service worker + the browser's own install prompt (Android / desktop Chrome); iPhone gets instructions
(function () {
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("/sw.js").catch(() => {});
  window.isAppMode = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  window.isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); window.pwaPrompt = e; document.dispatchEvent(new Event("pwa-ready")); });
  window.addEventListener("appinstalled", () => { window.pwaPrompt = null; document.dispatchEvent(new Event("pwa-installed")); });
})();
// Meta Pixel (ad measurement): page views and completed sign-ups
(function () {
  if (window.fbq || /admin/.test(location.pathname)) return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', '1838802363998694');
  fbq('track', 'PageView');
  document.addEventListener('DOMContentLoaded', function () {
    var d = document.getElementById('done');
    if (!d || !/signup/.test(location.pathname)) return;
    new MutationObserver(function (m, o) {
      if (!d.classList.contains('hidden')) { fbq('track', 'CompleteRegistration'); o.disconnect(); }
    }).observe(d, { attributes: true, attributeFilter: ['class'] });
  });
})();
