// Shared helpers for every page (built per language from src/app.js)
(function () {
  const A = window.APP;
  const LANG = "ru";
  window.LANG = LANG;
  const LOCALE = "ru-RU";
  const configured = A.SUPABASE_URL.indexOf("YOUR-PROJECT") < 0 && A.SUPABASE_ANON_KEY.indexOf("YOUR-") < 0;
  window.sb = configured && window.supabase ? window.supabase.createClient(A.SUPABASE_URL, A.SUPABASE_ANON_KEY) : null;

  // Category ids must match scripts/categories.py
  A.CATEGORIES = [
    ["food", "Продукты питания и напитки"],
    ["medical", "Лекарства и медицинские товары"],
    ["it", "Компьютерная техника и ПО"],
    ["telecom", "Связь и интернет"],
    ["works", "Строительные и ремонтные работы"],
    ["materials", "Стройматериалы, электротехника, инструменты"],
    ["design", "Проектирование, экспертиза, технадзор"],
    ["fuel_auto", "Топливо, автомобили, запчасти"],
    ["transport", "Перевозки и транспортные услуги"],
    ["office", "Канцтовары и мебель"],
    ["household", "Хозтовары и клининг"],
    ["security", "Охрана и системы безопасности"],
    ["engineering", "Отопление, кондиционирование, инженерные системы"],
    ["equipment", "Оборудование и бытовая техника"],
    ["events", "Мероприятия, реклама, полиграфия"],
    ["textile", "Одежда, униформа, спортинвентарь"],
    ["services", "Профессиональные услуги"],
    ["agro", "Сельское хозяйство и озеленение"],
    ["other", "Прочее (без категории)"]
  ];
  A.KINDS = [
    ["gnanshum", "Запросы котировок"],
    ["bac", "Открытые конкурсы"],
    ["achurd", "Электронные аукционы"]
  ];
  A.NOTIFY_LANGS = [["hy", "Հայերեն"], ["ru", "Русский"], ["en", "English"]];

  window.fmtNum = n => new Intl.NumberFormat(LOCALE).format(n);
  window.amd = n => fmtNum(n) + " драм";
  window.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  window.catName = id => (A.CATEGORIES.find(c => c[0] === id) || [id, id])[1];
  window.fmtDate = d => d ? new Date(d + (d.length === 10 ? "T00:00:00" : "")).toLocaleDateString(LOCALE, { year: "numeric", month: "long", day: "numeric" }) : "—";

  window.checkboxes = (el, list, name, selected) => {
    el.innerHTML = list.map(([id, label]) =>
      `<label class="chk"><input type="checkbox" name="${name}" value="${id}"${selected.includes(id) ? " checked" : ""}><span>${esc(label)}</span></label>`).join("");
  };
  window.checked = (form, name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map(i => i.value);
  window.say = (el, text, kind) => { el.className = "msg" + (kind ? " " + kind : ""); el.textContent = text || ""; };

  window.planLabel = p => ({ month: "Месячный", year: "Годовой", consult: "Консультант" }[p] || p);
  window.planPrice = p => p === "year" ? `${amd(A.PRICES.year)} (1 год)` :
    p === "consult" ? `${amd(A.PRICES.consult)} (1 месяц)` : `${amd(A.PRICES.month)} (1 месяц)`;
  window.statusLabel = s => ({ trial: "Пробный период", active: "Активна",
    paused: "Приостановлена", expired: "Срок истёк" }[s] || s);

  window.invoiceHtml = (sub) => {
    const P = A.PAYEE;
    return `<dl class="inv">
      <dt>Получатель</dt><dd>${esc(P.name)}</dd>
      <dt>ИНН (ՀՎՀՀ)</dt><dd>${esc(P.tin)}</dd>
      <dt>Банк</dt><dd>${esc(P.bank)}</dd>
      <dt>Счёт</dt><dd>${esc(P.account)}</dd>
      <dt>Сумма</dt><dd>${planPrice(sub.plan)}</dd>
      <dt>Назначение</dt><dd>Уведомления о закупках, ИНН ${esc(sub.tin || "—")}</dd>
    </dl>
    <p class="small muted">После перевода напишите на ${esc(P.contact)}, и мы активируем подписку в течение одного рабочего дня. Официальный счёт можем отправить по почте.</p>`;
  };

  window.session = async () => sb ? (await sb.auth.getSession()).data.session : null;
  window.qs = k => new URLSearchParams(location.search).get(k) || "";
  window.notConfigured = "Регистрация пока не подключена. Попробуйте позже или напишите нам.";

  document.addEventListener("DOMContentLoaded", () => {
    const f = document.querySelector("footer");
    if (f) f.innerHTML = `<span>© ${new Date().getFullYear()} ${esc(A.BRAND)}</span>
      <span>Источник данных: gnumner.minfin.am, eauction.armeps.am</span>`;
    document.querySelectorAll("[data-brand]").forEach(e => e.textContent = A.BRAND);
    document.querySelectorAll("[data-price]").forEach(e => e.textContent = amd(A.PRICES[e.dataset.price]));
    document.querySelectorAll("[data-trial]").forEach(e => e.textContent = A.TRIAL_DAYS);
    document.querySelectorAll("[data-clients]").forEach(e => e.textContent = A.CONSULT_CLIENTS);
    document.querySelectorAll("[data-contact]").forEach(e => e.textContent = A.PAYEE.contact);
    // mobile menu
    const mb = document.querySelector(".menu"), nb = document.getElementById("nav");
    if (mb) mb.onclick = () => { const o = mb.getAttribute("aria-expanded") !== "true"; mb.setAttribute("aria-expanded", o); nb.classList.toggle("open", o); };
    if (!configured && !document.body.dataset.quiet) {
      const b = document.createElement("div"); b.className = "cfg";
      b.textContent = "Регистрация ещё не подключена: заполните config.js (см. INTEGRATION.md).";
      document.body.prepend(b);
    }
  });
})();
