// New Year greeting on the home pages (hy/ru/en): a small card over the page that fades out by itself after 7 s, or at ✕.
// It never moves the page, stops counting while the pointer or focus is on it, shows once per visitor,
// gives way to the trial card (app.js) if that one appears, and does nothing after 7 January 2027.
(function () {
  var END = Date.parse("2027-01-08T00:00:00+04:00"), KEY = "gn-ny2027", SHOW_MS = 7000;
  try { if (Date.now() >= END || localStorage.getItem(KEY)) return; } catch (e) { return; }
  var T = {
    hy: ["Շնորհավոր Ամանոր և Սուրբ Ծնունդ", "Մաղթում ենք Ձեզ հաջողված մրցույթներ և նոր պայմանագրեր 2027 թվականին։", "GnumnerAI թիմ", "Փակել"],
    ru: ["С Новым годом и Рождеством!", "Желаем Вам успешных тендеров и новых контрактов в 2027 году.", "Команда GnumnerAI", "Закрыть"],
    en: ["Happy New Year and Merry Christmas!", "Wishing you successful tenders and new contracts in 2027.", "The GnumnerAI team", "Close"],
  };
  var t = T[(document.documentElement.lang || "hy").slice(0, 2)] || T.hy;
  // computer: top right, under the header, over the sample tenders (not over the sign-up buttons); phone: at the bottom
  var css = ".nyc{position:fixed;right:24px;top:var(--nyc-top,88px);z-index:58;width:min(420px,calc(100vw - 24px));transform:translateY(-12px);opacity:0;"
    + "display:grid;grid-template-columns:auto 1fr;gap:4px 14px;align-items:start;background:var(--sheet,#fff);color:var(--ink,#14213d);"
    + "border:1px solid var(--rule,#d5dce6);border-radius:14px;padding:16px 40px 18px 16px;box-shadow:0 18px 40px -16px rgba(20,33,61,.5);"
    + "overflow:hidden;transition:transform .35s ease,opacity .35s ease}"
    + ".nyc.on{transform:none;opacity:1}.nyc svg{grid-row:span 3;width:40px;height:48px;margin-top:2px}"
    + ".nyc b{font-size:16.5px;line-height:1.3}.nyc p{margin:0;font-size:14.5px;line-height:1.45;color:var(--ink-2,#4a5672)}"
    + ".nyc small{font-size:13px;font-weight:700;color:var(--stamp,#4b3aa8)}"
    + ".nyc button{all:unset;cursor:pointer;position:absolute;top:6px;right:8px;width:30px;height:30px;display:grid;place-items:center;"
    + "font-size:22px;line-height:1;color:var(--ink-2,#4a5672);border-radius:6px}.nyc button:hover{background:var(--paper,#f2f5f8);color:var(--ink,#14213d)}"
    + ".nyc button:focus-visible{outline:2px solid var(--stamp,#4b3aa8)}"
    + ".nyc i{position:absolute;left:0;bottom:0;height:3px;width:100%;background:var(--stamp,#4b3aa8);transform-origin:left;"
    + "animation:nyc-t " + SHOW_MS + "ms linear forwards}.nyc.hold i{animation-play-state:paused}@keyframes nyc-t{to{transform:scaleX(0)}}"
    + "@media(max-width:600px){.nyc{top:auto;right:auto;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translate(-50%,14px)}.nyc.on{transform:translate(-50%,0)}}"
    + "@media(prefers-reduced-motion:reduce){.nyc{transition:none}}";
  // a plain fir tree with a star: our own drawing
  var tree = '<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 4l1.6 3.3 3.6.5-2.6 2.5.6 3.6L20 12.2l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#d9a520"/>'
    + '<path d="M20 13l8 10h-4l7 9h-5l7 9H7l7-9H9l7-9h-4z" fill="#1d7a52"/><rect x="17.5" y="41" width="5" height="6" rx="1" fill="#7a5230"/>'
    + '<circle cx="16" cy="27" r="1.6" fill="#c8321e"/><circle cx="24" cy="34" r="1.6" fill="#4b3aa8"/><circle cx="14" cy="37" r="1.6" fill="#d9a520"/></svg>';

  function start() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var bar = document.querySelector(".topbar"), top = bar ? Math.max(12, bar.getBoundingClientRect().bottom + 12) : 88;
    document.documentElement.style.setProperty("--nyc-top", top + "px");
    var el = document.createElement("aside");
    el.className = "nyc"; el.setAttribute("role", "status"); el.setAttribute("aria-label", t[0]);
    el.innerHTML = tree + "<b>" + t[0] + "</b><p>" + t[1] + "</p><small>" + t[2] + "</small>"
      + '<button type="button" aria-label="' + t[3] + '">&times;</button><i></i>';
    document.body.appendChild(el);
    try { localStorage.setItem(KEY, "1"); } catch (e) {}
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("on"); }); });
    var left = SHOW_MS, since = Date.now(), timer = setTimeout(close, left), gone = false;
    function close() {
      if (gone) return; gone = true; clearTimeout(timer); mo.disconnect();
      el.classList.remove("on"); setTimeout(function () { el.remove(); }, 400);
    }
    function hold() { if (gone || el.classList.contains("hold")) return; el.classList.add("hold"); clearTimeout(timer); left -= Date.now() - since; }
    function go() { if (gone || !el.classList.contains("hold") || el.matches(":hover") || el.contains(document.activeElement)) return;
      el.classList.remove("hold"); since = Date.now(); timer = setTimeout(close, Math.max(left, 800)); }
    el.addEventListener("mouseenter", hold); el.addEventListener("focusin", hold);
    el.addEventListener("mouseleave", go); el.addEventListener("focusout", function () { setTimeout(go, 0); });
    el.querySelector("button").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    var mo = new MutationObserver(function () { if (document.querySelector(".tcard")) close(); });   // the trial card takes over
    mo.observe(document.body, { childList: true });
  }
  if (document.readyState === "complete") setTimeout(start, 600);
  else window.addEventListener("load", function () { setTimeout(start, 600); });
})();
