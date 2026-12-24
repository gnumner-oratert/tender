#!/usr/bin/env python3
"""Public tender pages for search engines: gnumnerai.am/gnumner/...

  /gnumner/                         hub: industries, recent days, main buyers
  /gnumner/olort/<industry>.html    open notices of one industry (19 pages)
  /gnumner/YYYY-MM-DD.html          all notices published that day, by industry
  /gnumner/patvirator/<slug>.html   one buyer's notices (buyers with 3+ notices)
  /sitemap-gnumner.xml

Pages show what is public on gnumner.minfin.am / armeps.am anyway: subject, buyer, procedure, deadline,
and whether the AI flagged the specification. The AI explanation, past prices and documents stay for subscribers.

Notices accumulate in gnumner/data/archive.json (data/days.json of the digest only holds the last two weeks),
so day and buyer pages keep their history. Buyer slugs are kept in gnumner/data/slugs.json so URLs never change.

usage: python3 tools/seo_build.py public.json    (run from the site repo root; .github/workflows/seo.yml)
The input is the digest's data/public.json: code, subject, buyer, deadline, industry and a flagged yes/no only
(the full notices with the AI results are not public). The older data/days.json format works the same way.
"""
import datetime as dt, html, json, os, re, sys
from collections import Counter, defaultdict
from zoneinfo import ZoneInfo

ROOT = os.getcwd()
SITE = "https://gnumnerai.am"
OUT = os.path.join(ROOT, "gnumner")
DATA = os.path.join(OUT, "_store")   # "_" folders are not published by GitHub Pages (Jekyll): the full archive stays off the site
PUB = os.path.join(OUT, "data")      # public: only the buyer -> page map used by the subscribers' full lists
TPL = os.path.join(OUT, "_template.html")
KEEP_DAYS = 400
MIN_BUYER = 3
SHOW_OPEN = 3         # industry pages list only the latest open notices; the rest are for subscribers
DAY_DELAY = 2         # day pages appear two days later; today's and yesterday's notices are for subscribers
NOW = dt.datetime.now(ZoneInfo("Asia/Yerevan"))
NOWS = NOW.strftime("%Y-%m-%d %H:%M")
e = html.escape

CATS = {
    "food": ("Սննդամթերք և խմիչքներ", "Սննդամթերքի և խմիչքների"),
    "medical": ("Դեղեր և բժշկական ապրանքներ", "Դեղերի և բժշկական ապրանքների"),
    "it": ("Համակարգչային տեխնիկա և ծրագրեր", "Համակարգչային տեխնիկայի և ծրագրերի"),
    "telecom": ("Կապ և ինտերնետ", "Կապի և ինտերնետ ծառայությունների"),
    "works": ("Շինարարական և նորոգման աշխատանքներ", "Շինարարական և նորոգման աշխատանքների"),
    "materials": ("Շինանյութեր, էլեկտրատեխնիկա, գործիքներ", "Շինանյութերի, էլեկտրատեխնիկայի և գործիքների"),
    "design": ("Նախագծում, փորձաքննություն, տեխհսկողություն", "Նախագծման, փորձաքննության և տեխհսկողության"),
    "fuel_auto": ("Վառելիք, ավտոմեքենաներ, պահեստամասեր", "Վառելիքի, ավտոմեքենաների և պահեստամասերի"),
    "transport": ("Փոխադրում և տրանսպորտային ծառայություններ", "Փոխադրման և տրանսպորտային ծառայությունների"),
    "office": ("Գրասենյակային ապրանքներ և կահույք", "Գրասենյակային ապրանքների և կահույքի"),
    "household": ("Տնտեսական ապրանքներ և մաքրման ծառայություններ", "Տնտեսական ապրանքների և մաքրման ծառայությունների"),
    "security": ("Պահնորդություն և անվտանգության համակարգեր", "Պահնորդության և անվտանգության համակարգերի"),
    "engineering": ("Ջեռուցում, օդորակում, ինժեներական համակարգեր", "Ջեռուցման, օդորակման և ինժեներական համակարգերի"),
    "equipment": ("Սարքավորումներ և կենցաղային տեխնիկա", "Սարքավորումների և կենցաղային տեխնիկայի"),
    "events": ("Միջոցառումներ, գովազդ, տպագրություն", "Միջոցառումների, գովազդի և տպագրության"),
    "textile": ("Հագուստ, համազգեստ, սպորտային գույք", "Հագուստի, համազգեստի և սպորտային գույքի"),
    "services": ("Մասնագիտական ծառայություններ", "Մասնագիտական ծառայությունների"),
    "agro": ("Գյուղատնտեսություն և կանաչապատում", "Գյուղատնտեսության և կանաչապատման"),
    "other": ("Այլ (չդասակարգված)", "Այլ"),
}
KIND = {"gnanshum": "Գնանշման հարցում", "bac": "Բաց մրցույթ", "achurd": "Էլեկտրոնային աճուրդ"}
# region of a notice (backend scripts/regions.py): key -> name; "" = not clear; no key = notice from before regions were added
REG = {"yerevan": "Երևան", "aragatsotn": "Արագածոտն", "ararat": "Արարատ", "armavir": "Արմավիր", "gegharkunik": "Գեղարքունիք",
       "kotayk": "Կոտայք", "lori": "Լոռի", "shirak": "Շիրակ", "syunik": "Սյունիք", "tavush": "Տավուշ", "vayots_dzor": "Վայոց ձոր"}
REG_NONE = "մարզը պարզ չէ"
MON = ["հունվարի", "փետրվարի", "մարտի", "ապրիլի", "մայիսի", "հունիսի", "հուլիսի", "օգոստոսի", "սեպտեմբերի", "հոկտեմբերի", "նոյեմբերի", "դեկտեմբերի"]
MON_N = ["Հունվար", "Փետրվար", "Մարտ", "Ապրիլ", "Մայիս", "Հունիս", "Հուլիս", "Օգոստոս", "Սեպտեմբեր", "Հոկտեմբեր", "Նոյեմբեր", "Դեկտեմբեր"]
WD = ["երկուշաբթի", "երեքշաբթի", "չորեքշաբթի", "հինգշաբթի", "ուրբաթ", "շաբաթ", "կիրակի"]
TR = dict(zip("աբգդեզէըթժիլխծկհձղճմյնշոչպջռսվտրցւփքօֆ",
              "a b g d e z e y t zh i l kh ts k h dz gh ch m y n sh o ch p j r s v t r ts v p q o f".split()))
TR.update({"և": "ev", "ու": "u"})
DATED = re.compile(r"^\d{4}-\d{2}-\d{2}")


def clean(s):
    return re.sub(r"\s+", " ", (s or "").replace("", "«").replace("", "»")).strip()


QUOTES = re.compile(r"[«»\"“”„'‘’]")


def norm_buyer(name):
    """One spelling per buyer: the same buyer arrives as «X» ՓԲԸ, X ՓԲԸ, X» ՓԲԸ, X ՓԲԸ-ը, or in capitals."""
    b = clean(name).replace("<<", "«").replace(">>", "»")
    b = re.sub(r"\s*-?ը,?\s*$", "", b) if re.search(r"(-ը,?|ը,)\s*$", b) else b
    if re.search(r"[Ա-Ֆա-ֆ]{4,}ը$", b): b = b[:-1]          # «Սիսիան համայնքը» -> «Սիսիան համայնք»
    b = b.strip(" ,;:-–—")
    return b if re.search(r"[0-9A-Za-zԱ-Ֆա-ֆ]", b) else ""


def buyer_key(name):
    return re.sub(r"\s+", " ", QUOTES.sub("", norm_buyer(name).replace("․", "."))).strip().casefold()


def pick_name(variants):
    """Best spelling among the variants of one buyer: balanced quotes, not all capitals, most frequent."""
    def score(v):
        n, b = variants[v], norm_buyer(v)
        letters = [c for c in b if c.isalpha()]
        caps = letters and sum(c.isupper() for c in letters) > 0.7 * len(letters)
        return (b.count("«") == b.count("»"), not caps, n, -len(b))
    best = norm_buyer(max(variants, key=score))
    if best.count("«") != best.count("»"): best = re.sub(r"\s+", " ", QUOTES.sub("", best)).strip()
    return best


def day(s, year=False):
    y, m, d = map(int, s[:10].split("-"))
    out = f"{MON[m - 1]} {d}"
    if year: out = f"{y} թ. {out}"
    if len(s) > 10: out += f", {s[11:16]}"
    return out


def slugify(name):
    s = clean(name).lower().replace("ու", "u")
    s = "".join(TR.get(c, c) for c in s)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:70].rstrip("-") or "buyer"


def is_open(t):
    return bool(DATED.match(t.get("dl") or "")) and t["dl"] > NOWS


# ---------- data ----------
def load_json(p, default):
    try: return json.load(open(p, encoding="utf8"))
    except Exception: return default


def merge(days_file):
    old_pub = os.path.join(PUB, "archive.json")   # before Dec 2026 the archive was published; move it once
    arch = {r["key"]: r for r in load_json(os.path.join(DATA, "archive.json"), None) or load_json(old_pub, [])}
    for r in arch.values():          # only "flagged by the AI: yes/no" is public; the finer AI verdicts stay with subscribers
        r["v"] = "risk" if r.get("v") == "risk" else ""
    for d in json.load(open(days_file, encoding="utf8"))["days"]:
        for t in d["tenders"]:
            code = clean(t.get("code"))
            key = f"{t.get('kind', '')}:{code or t.get('url', '')}"
            arch[key] = {"key": key, "d": d["date"], "k": t.get("kind", ""), "c": code, "s": clean(t.get("subj")),
                         "b": clean(t.get("cust")), "dl": (t.get("dl") or "").strip(),
                         "cats": t.get("cats") or ["other"], "v": "risk" if t.get("v") == "risk" else ""}
            if "reg" in t: arch[key]["g"] = t["reg"] or ""
    # one name per buyer (raw spellings differ in quotes, case and endings)
    groups = defaultdict(Counter)
    for r in arch.values():
        k = buyer_key(r["b"])
        if k: groups[k][r["b"]] += 1
    canon = {k: pick_name(v) for k, v in groups.items()}
    old = str((NOW - dt.timedelta(days=KEEP_DAYS)).date())
    recs = sorted((r for r in arch.values() if r["d"] >= old and r["s"]), key=lambda r: (r["d"], r["key"]))
    os.makedirs(DATA, exist_ok=True)
    json.dump(recs, open(os.path.join(DATA, "archive.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    # pages use the merged name; the archive keeps the spelling as published (the notices table has the same)
    out = []
    for r in recs:
        b = canon.get(buyer_key(r["b"]), "")
        if b: VARIANTS[b].add(r["b"])
        out.append(dict(r, b=b))
    return out


VARIANTS = defaultdict(set)   # merged buyer name -> spellings as published
ORIG_SLUGS = {}   # every spelling -> the URL it had before this run, so old buyer pages can point to the merged one


def buyer_slugs(recs):
    slugs = load_json(os.path.join(DATA, "slugs.json"), None) or load_json(os.path.join(PUB, "slugs.json"), {})
    ORIG_SLUGS.update(slugs)
    used = set(slugs.values())
    by_key = defaultdict(list)
    for name, sl in slugs.items(): by_key[buyer_key(name)].append(sl)
    res = {}
    for b in sorted({r["b"] for r in recs if r["b"]}):
        old = sorted(by_key.get(buyer_key(b), []), key=lambda x: (len(x), x))
        if old: res[b] = old[0]; continue            # the shortest URL any spelling of this buyer already had
        s, i = slugify(b), 2
        base = s
        while s in used: s, i = f"{base}-{i}", i + 1
        res[b] = slugs[b] = s; used.add(s)
    # slugs.json only grows: a spelling keeps the URL it was given, so old links can be pointed to the merged page
    json.dump(slugs, open(os.path.join(DATA, "slugs.json"), "w", encoding="utf8"), ensure_ascii=False, indent=0, sort_keys=True)
    return res


# ---------- html ----------
TEMPLATE = None


def page(path, title, desc, body, crumbs, cta_cat=""):
    """path: site path like /gnumner/olort/medical.html"""
    t = TEMPLATE
    url = SITE + path
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + (u or path)} for i, (n, u) in enumerate(crumbs)]}
    head = (f'<base href="/"><link rel="canonical" href="{url}">'
            f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>')
    t = t.replace('<meta name="robots" content="noindex">', head)
    t = t.replace(f'content="{SITE}/_seo.html"', f'content="{url}"')
    t = t.replace("%%TITLE%%", e(title)).replace("%%DESC%%", e(desc))
    t = t.replace('href="#main"', f'href="{path}#main"')
    signup = "signup.html" + (f"?cat={cta_cat}" if cta_cat else "")
    bar = f'<div class="mbar"><span>Նոր մրցույթներն ամեն առավոտ</span><a class="btn" href="{signup}">7 օր անվճար</a></div>'
    cr = " / ".join(f'<a href="{u}">{e(n)}</a>' if u else e(n) for n, u in crumbs)
    t = t.replace("<!--SEO_BODY-->", bar + f'<div class="wrap"><p class="crumbs" style="margin-top:28px">{cr}</p>{body}</div>')
    t = t.replace("<body>", '<body class="has-mbar">', 1)
    t = t.replace("</body>", MOTION + UNLOCK + "</body>", 1)
    full = os.path.join(ROOT, path.lstrip("/"))
    if full.endswith("/"): full += "index.html"
    os.makedirs(os.path.dirname(full), exist_ok=True)
    old = open(full, encoding="utf8").read() if os.path.exists(full) else None
    if old != t:
        open(full, "w", encoding="utf8").write(t)
    return path


def reg_html(r):
    return f' · <span class="nreg" style="white-space:nowrap">📍 {e(REG.get(r["g"], REG_NONE))}</span>' if "g" in r else ""


def row(r, slugs, show_date=False, hide_dl=False):
    flagged = r["v"] == "risk"
    op = is_open(r)
    cls = "nrow" + (" flagged" if flagged else "") + ("" if op or not DATED.match(r["dl"]) else " closed")
    b = r["b"]
    bl = f'<a href="/gnumner/patvirator/{slugs[b]}.html">{e(b)}</a>' if b in slugs and BUYER_OK.get(b) else e(b)
    dl = (f'Վերջնաժամկետ՝ <b>{day(r["dl"])}</b>' if DATED.match(r["dl"]) else (f'Վերջնաժամկետ՝ <b>{e(r["dl"])}</b>' if r["dl"] else ""))
    if DATED.match(r["dl"]) and not op: dl += " · <span>ավարտված</span>"
    if hide_dl and op: dl = 'Վերջնաժամկետ՝ <a href="signup.html">բաժանորդներին</a>'

    meta = [e(KIND.get(r["k"], "")), e(r["c"])]
    if show_date:
        meta.append(f'Հրապարակվել է՝ <a href="/gnumner/{r["d"]}.html">{day(r["d"])}</a>' if r["d"] in PUBLISHED else f'Հրապարակվել է՝ {day(r["d"])}')
    return (f'<article class="{cls}"><div class="nmeta">' + "".join(f"<span>{m}</span>" for m in meta if m) + '</div>'
            f'<h3>{e(r["s"][:160])}</h3><p class="ncust">{bl}{reg_html(r)}</p>'
            f'<div class="nfoot"><span class="ndl">{dl}</span>'
            + ('<span class="tag red">AI․ խտրական բնութագիր</span>' if flagged else "")
            + f'<a class="nmore" href="signup.html?cat={r["cats"][0]}">Մանրամասներ ու նախկին գներ՝ բաժանորդներին</a></div>'
            + ('<p class="nlock" aria-hidden="true">Բնութագրում նշված են կոնկրետ ապրանքանիշեր և մոդելներ առանց «կամ համարժեք»-ի, ինչը սահմանափակում է մրցակցությունը։</p>' if flagged else "")
            + "</article>")


def cta(title, cat=""):
    return (f'<div class="cta-card"><h3>{e(title)}</h3><p>Էլ. փոստով կամ Telegram-ով՝ AI-ի վերլուծությամբ, նախկին հաղթող գներով և հիշեցումներով։ '
            f'Միայն Ձեր ոլորտները։</p><a class="btn" href="signup.html{"?cat=" + cat if cat else ""}">Փորձել 7 օր անվճար</a></div>')


def num(n):
    """1920 -> "1 920" with a no-break space, so the figure never splits across lines."""
    return f"{n:,}".replace(",", "\u00a0")


def stats(items):
    return '<div class="gstats">' + "".join(f'<div><b{" class=flag" if f else ""} data-n="{n}">{num(n)}</b><span>{e(l)}</span></div>' for n, l, f in items) + "</div>"


def deck_card(r, hide_dl=False):
    """A notice slip for the moving stack at the top of a page (same look as the home page)."""
    flagged = r["v"] == "risk"
    dl = ""
    if DATED.match(r["dl"]):
        dl = ('Վերջնաժամկետ՝ <b>բաժանորդներին</b>' if hide_dl and is_open(r) else f'Վերջնաժամկետ՝ <b>{day(r["dl"])}</b>')
    return (f'<article class="slip{" flagged" if flagged else ""}">'
            + ('<span class="stamp">Խտրական<small>բնութագիր</small></span>' if flagged else "")
            + f'<div class="code">{e(KIND.get(r["k"], ""))} · {e(r["c"])}</div><div class="subj">{e(r["s"][:110])}</div>'
            f'<div class="cust">{e(r["b"][:90])}</div>' + (f'<div class="dl">{dl}</div>' if dl else "") + "</article>")


def locked_block(n, what, cat=""):
    """Dark box in place of the notices that are for subscribers only."""
    return (f'<div class="cta-card" style="margin-top:18px"><h3>Եվս {num(n)} {what}</h3>'
            + '<p>Ամբողջական ցանկը, ամեն առավոտ նորերը, AI-ի վերլուծությունը և նախկին գները ստանում են բաժանորդները։</p>'
            f'<a class="btn" href="signup.html{"?cat=" + cat if cat else ""}">Ստանալ բոլորը՝ 7 օր անվճար</a></div>')


def teaser_card(n, cat="", what="բաց հայտարարություն"):
    return (f'<article class="slip locked"><div class="code">Միայն բաժանորդներին</div>'
            f'<div class="subj">Եվս {num(n)} {what}</div>'
            + f'<div class="cust">Ամեն առավոտ՝ էլ. փոստով կամ Telegram-ով</div>'
            f'<div class="dl"><a href="signup.html{"?cat=" + cat if cat else ""}">Փորձել 7 օր անվճար →</a></div></article>')


def ghero(header, cards):
    """Page top: title, text and figures on the left, a moving stack of real notices on the right."""
    deck = f'<figure class="slips gdeck" aria-label="Հայտարարությունների օրինակներ">{"".join(cards)}</figure>' if cards else ""
    return f'<section class="ghero{" nodeck" if not cards else ""}">{header}{deck}</section>'


def buyers_box(recs, slugs, title="Ամենաշատ գնող պատվիրատուները", k=8):
    top = Counter(r["b"] for r in recs if r["b"]).most_common(k)
    if not top: return ""
    li = "".join((f'<li><a href="/gnumner/patvirator/{slugs[b]}.html">{e(b[:70])}</a> <span>· {n}</span></li>' if BUYER_OK.get(b)
                  else f'<li>{e(b[:70])} <span>· {n}</span></li>') for b, n in top)
    return f'<div class="gbox"><h3>{e(title)}</h3><ol>{li}</ol></div>'


def cat_chips(counts, skip=""):
    return '<div class="chips">' + "".join(f'<a class="chip" href="/gnumner/olort/{c}.html">{e(CATS[c][0])}<b>{counts.get(c, 0)}</b></a>'
                                           for c in CATS if c != skip) + "</div>"


MOTION = r"""<script>
(function () {
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fmt = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); };
  // figures count up once
  document.querySelectorAll(".gstats b[data-n]").forEach(function (el) {
    var v = +el.dataset.n; if (calm || !v) return;
    var t0 = performance.now(); el.textContent = "0";
    var step = function (t) { var k = Math.max(0, Math.min(1, (t - t0) / 1300)), q = 1 - Math.pow(1 - k, 4); el.textContent = fmt(Math.round(v * q)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  // stack of notices: the bottom slip moves to the top every few seconds
  var fig = document.querySelector(".gdeck");
  if (!fig || calm || fig.children.length < 4) return;
  var hold = false, seen = true;
  fig.addEventListener("pointerenter", function () { hold = true; }); fig.addEventListener("pointerleave", function () { hold = false; });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, { threshold: .3 }).observe(fig);
  if (matchMedia("(hover: hover)").matches) {
    var hero = fig.parentElement;
    hero.addEventListener("pointermove", function (ev) { var r = fig.getBoundingClientRect();
      fig.style.setProperty("--ry", ((ev.clientX - r.left) / r.width - .5) * 7 + "deg"); fig.style.setProperty("--rx", -((ev.clientY - r.top) / r.height - .5) * 5 + "deg"); });
    hero.addEventListener("pointerleave", function () { fig.style.setProperty("--ry", "0deg"); fig.style.setProperty("--rx", "0deg"); });
  }
  setInterval(function () {
    if (hold || !seen || document.hidden) return;
    var vis = [].slice.call(fig.children, 0, 3), tops = vis.map(function (a) { return a.getBoundingClientRect().top; });
    fig.style.minHeight = fig.offsetHeight + "px";
    var next = fig.lastElementChild; next.classList.remove("in"); fig.insertBefore(next, fig.firstElementChild);
    void next.offsetWidth; next.classList.add("in");
    vis.slice(0, 2).forEach(function (a, i) { var d = tops[i] - a.getBoundingClientRect().top;
      if (a.animate) a.animate([{ transform: "translateY(" + d + "px)" }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" }); });
  }, 4500);
})();
</script>"""
# Subscribers (signed in, access not expired) see the full lists: the page loads gnumner/data/archive.json
# and replaces the 3-notice preview. Visitors keep the preview.
UNLOCK = r"""<script>
(function () {
  var box = document.getElementById("glist"); if (!box || !window.sb) return;
  var KIND = { gnanshum: "Գնանշման հարցում", bac: "Բաց մրցույթ", achurd: "Էլեկտրոնային աճուրդ" };
  var REG = { yerevan: "Երևան", aragatsotn: "Արագածոտն", ararat: "Արարատ", armavir: "Արմավիր", gegharkunik: "Գեղարքունիք", kotayk: "Կոտայք",
              lori: "Լոռի", shirak: "Շիրակ", syunik: "Սյունիք", tavush: "Տավուշ", vayots_dzor: "Վայոց ձոր" };
  var MON = ["հունվարի", "փետրվարի", "մարտի", "ապրիլի", "մայիսի", "հունիսի", "հուլիսի", "օգոստոսի", "սեպտեմբերի", "հոկտեմբերի", "նոյեմբերի", "դեկտեմբերի"];
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var day = function (s) { var p = s.slice(0, 10).split("-"); return MON[+p[1] - 1] + " " + (+p[2]) + (s.length > 10 ? ", " + s.slice(11, 16) : ""); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var d0 = new Date(), now = d0.getFullYear() + "-" + pad(d0.getMonth() + 1) + "-" + pad(d0.getDate()) + " " + pad(d0.getHours()) + ":" + pad(d0.getMinutes());
  var dated = function (v) { return /^\d{4}-\d{2}-\d{2}/.test(v || ""); };
  var open = function (r) { return dated(r.dl) && r.dl > now; };
  // the full list comes from Supabase (table notices): row-level security gives rows only to active subscribers and admins,
  // so a visitor gets nothing and keeps the 3-notice preview
  var sc = box.dataset.scope || "", ci = sc.indexOf(":"), kind = sc.slice(0, ci), val = sc.slice(ci + 1);
  sb.auth.getSession().then(function (res) {
    if (!(res && res.data && res.data.session)) return null;
    var q = sb.from("notices").select("key,day,kind,code,subj,cust,dl,v,cats,reg");
    if (kind === "cat") q = q.contains("cats", [val]).gt("dl", now.slice(0, 10)).order("dl").limit(1000);
    else if (kind === "day") q = q.eq("day", val).limit(1000);
    else if (kind === "buyer") { var names = []; try { names = JSON.parse(box.dataset.names || "[]"); } catch (e) {}
      q = (names.length > 1 ? q.in("cust", names) : q.eq("cust", val)).order("day", { ascending: false }).limit(500); }
    else return null;
    return Promise.all([q, fetch("/gnumner/data/buyers.json").then(function (r) { return r.json(); }).catch(function () { return {}; })]);
  }).then(function (x) {
    if (!x || x[0].error || !x[0].data || !x[0].data.length) return;
    show(x[0].data.map(function (n) { return { d: n.day, k: n.kind, c: n.code, s: n.subj, b: n.cust, dl: n.dl || "", v: n.v, cats: n.cats || [], g: n.reg }; }), x[1]);
  }).catch(function () {});
  function show(recs, slugs) {
    var list;
    if (kind === "cat") list = recs.filter(open);
    else if (kind === "buyer") list = recs.slice().sort(function (a, b) { return (open(b) - open(a)) || (a.d < b.d ? 1 : -1); });
    else list = recs;
    if (!list.length) return;
    var row = function (r) {
      var f = r.v === "risk", op = open(r), b = r.b;
      var bl = slugs[b] ? '<a href="/gnumner/patvirator/' + slugs[b] + '.html">' + esc(b) + "</a>" : esc(b);
      var dl = dated(r.dl) ? "Վերջնաժամկետ՝ <b>" + day(r.dl) + "</b>" + (op ? "" : " · <span>ավարտված</span>") : (r.dl ? "Վերջնաժամկետ՝ <b>" + esc(r.dl) + "</b>" : "");
      return '<article class="nrow' + (f ? " flagged" : "") + (op || !dated(r.dl) ? "" : " closed") + '"><div class="nmeta"><span>' + esc(KIND[r.k] || "") + "</span><span>" + esc(r.c) +
        "</span><span>Հրապարակվել է՝ " + day(r.d) + "</span></div><h3>" + esc(r.s) + '</h3><p class="ncust">' + bl + (r.g == null ? "" : ' · <span class="nreg" style="white-space:nowrap">📍 ' + esc(REG[r.g] || "մարզը պարզ չէ") + "</span>") + '</p><div class="nfoot"><span class="ndl">' + dl + "</span>" +
        (f ? '<span class="tag red">AI․ խտրական բնութագիր</span>' : "") + '<a class="nmore" href="/account.html">Մանրամասները՝ Ձեր ծանուցումներում</a></div></article>';
    };
    var head = kind === "cat" ? "Բոլոր բաց հայտարարությունները" : "Բոլոր հայտարարությունները";
    box.innerHTML = '<h2 class="grp">' + head + " <small>" + list.length + '</small></h2><p class="muted small">Դուք բաժանորդ եք, ուստի տեսնում եք ամբողջական ցանկը։</p>' + list.slice(0, 400).map(row).join("");
    document.querySelectorAll(".gdeck .slip.locked, .mbar, .gside .cta-card").forEach(function (el) { el.remove(); });
    document.body.classList.remove("has-mbar");
  }
})();
</script>"""
BUYER_OK = {}
PUBLISHED = set()     # day pages that exist (old enough)


def redirect_old_buyer_pages(slugs, by_buyer):
    """Pages made for a variant spelling now point to the buyer's page; pages of empty names ("—") go away."""
    target = {buyer_key(b): slugs[b] for b in by_buyer if BUYER_OK.get(b) and b in slugs}
    live = set(target.values())
    for name, sl in ORIG_SLUGS.items():
        f = os.path.join(OUT, "patvirator", f"{sl}.html")
        k = buyer_key(name); to = target.get(k)
        if sl in live or not os.path.exists(f): continue
        if not k:
            os.remove(f); continue
        if not to: continue
        url = f"{SITE}/gnumner/patvirator/{to}.html"
        page_ = (f'<!DOCTYPE html><html lang="hy"><head><meta charset="utf-8"><meta name="robots" content="noindex">'
                 f'<link rel="canonical" href="{url}"><meta http-equiv="refresh" content="0; url={url}"><title>GnumnerAI</title></head>'
                 f'<body><a href="{url}">{e(url)}</a></body></html>')
        if open(f, encoding="utf8").read() != page_: open(f, "w", encoding="utf8").write(page_)


def main():
    global TEMPLATE
    if len(sys.argv) < 2: sys.exit(__doc__)
    TEMPLATE = open(TPL, encoding="utf8").read()
    recs = merge(sys.argv[1])
    slugs = buyer_slugs(recs)
    by_buyer = defaultdict(list)
    for r in recs: by_buyer[r["b"]].append(r)
    for b, rs in by_buyer.items(): BUYER_OK[b] = bool(b) and len(rs) >= MIN_BUYER
    redirect_old_buyer_pages(slugs, by_buyer)
    os.makedirs(PUB, exist_ok=True)
    json.dump({v: slugs[b] for b in by_buyer if BUYER_OK.get(b) for v in sorted(VARIANTS[b] | {b})}, open(os.path.join(PUB, "buyers.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    for f in ("archive.json", "slugs.json"):
        if os.path.exists(os.path.join(PUB, f)): os.remove(os.path.join(PUB, f))
    days = sorted({r["d"] for r in recs})
    last = days[-1]
    cutoff = str(NOW.date() - dt.timedelta(days=DAY_DELAY))
    fresh = [d for d in days if d > cutoff]
    days = [d for d in days if d <= cutoff]
    PUBLISHED.update(days)
    for d in fresh:   # a day page made before the delay rule (or by a clock skew) must not stay public
        f = os.path.join(OUT, f"{d}.html")
        if os.path.exists(f): os.remove(f)
    d30 = str((NOW - dt.timedelta(days=30)).date())
    recent = [r for r in recs if r["d"] >= d30]
    open_all = [r for r in recs if is_open(r)]
    upd = f'<span class="live"></span>Թարմացվել է՝ {day(NOWS)}'
    pages = []   # (path, lastmod)

    # industries
    open_by = Counter(c for r in open_all for c in r["cats"])
    for c, (name, gen) in CATS.items():
        mine = [r for r in recs if c in r["cats"]]
        op = sorted([r for r in mine if is_open(r)], key=lambda r: (r["dl"], r["key"]))
        rec30 = [r for r in mine if r["d"] >= d30]
        title = f"{gen} պետական գնումներ" if c != "other" else "Այլ պետական գնումներ"
        body = (f'<header class="phead" style="padding-top:8px"><h1>{e(title)}</h1>'
                f'<p class="lede">Բաց գնանշման հարցումներ, մրցույթներ և էլեկտրոնային աճուրդներ՝ gnumner.minfin.am-ից և armeps.am-ից։ {upd}։</p>'
                + stats([(len(op), "բաց հայտարարություն հիմա", False), (len(rec30), "վերջին 30 օրում", False),
                         (sum(1 for r in rec30 if r["v"] == "risk"), "խտրական բնութագրով (AI)", True)]) + '</header>')
        latest = sorted(op, key=lambda r: (r["d"], r["key"]), reverse=True)[:SHOW_OPEN]
        body = ghero(body, [deck_card(r) for r in latest] + ([teaser_card(len(op) - len(latest), c)] if len(op) > len(latest) else []))
        lst = ""
        if latest:
            lst += f'<h2 class="grp">Վերջին հրապարակված բաց հայտարարությունները <small>{len(latest)}՝ {len(op)}-ից</small></h2>' + "".join(row(r, slugs, True) for r in latest)
        if len(op) > len(latest):
            more = len(op) - len(latest)
            lst += (f'<div class="cta-card" style="margin-top:18px"><h3>Եվս {num(more)} բաց հայտարարություն այս ոլորտում</h3>'
                    + f'<p>Ամբողջական ցանկը, ամեն առավոտ նորերը, AI-ի վերլուծությունը և նախկին գները ստանում են բաժանորդները։</p>'
                    f'<a class="btn" href="signup.html?cat={c}">Ստանալ բոլորը՝ 7 օր անվճար</a></div>')
        if not op:
            lst = ('<p class="lede" style="margin-top:28px">Այս պահին բաց հայտարարություն չկա։ Վերջին հրապարակվածները՝</p>'
                   + "".join(row(r, slugs, True) for r in sorted(mine, key=lambda r: r["d"], reverse=True)[:SHOW_OPEN]))
        lst_main, lst_more = lst, f'<h2 class="grp" style="margin-top:44px">Այլ ոլորտներ</h2>{cat_chips(open_by, c)}'
        side = cta(f"Ստացեք «{name}» ոլորտի գնումներն ամեն առավոտ", c) + buyers_box(rec30, slugs)
        desc = f"{title}՝ {len(op)} բաց հայտարարություն, վերջնաժամկետներ, պատվիրատուներ։ Ամեն օր թարմացվող ցանկ։ Ստացեք Ձեր ոլորտի նոր մրցույթներն ամեն առավոտ։"
        pages.append((page(f"/gnumner/olort/{c}.html", f"{title} — բաց մրցույթներ | GnumnerAI", desc,
                           f'{body}<div class="gpage"><main id="main"><div id="glist" data-scope="cat:{c}">{lst_main}</div>{lst_more}</main><aside class="gside">{side}</aside></div>',
                           [("Գլխավոր", "/"), ("Գնումներ", "/gnumner/"), (name, "")], c), str(NOW.date())))

    # days
    by_day = defaultdict(list)
    for r in recs: by_day[r["d"]].append(r)
    for i, d in enumerate(days):
        rs = by_day[d]
        y, m, dd = map(int, d.split("-"))
        wd = WD[dt.date(y, m, dd).weekday()]
        title = f"{MON[m - 1].capitalize()} {dd}-ի պետական գնումները"
        groups = defaultdict(list)
        for r in rs: groups[r["cats"][0] if r["cats"][0] in CATS else "other"].append(r)
        order = sorted(groups, key=lambda c: -len(groups[c]))
        body = (f'<header class="phead" style="padding-top:8px"><h1>{e(title)}</h1>'
                f'<p class="lede">{y} թ. {MON[m - 1]} {dd}-ին ({wd}) gnumner.minfin.am-ում և armeps.am-ում հրապարակված գնանշման հարցումներ, մրցույթներ և աճուրդներ՝ ըստ ոլորտների։</p>'
                + stats([(len(rs), "հայտարարություն", False), (len(groups), "ոլորտ", False), (sum(1 for r in rs if r["v"] == "risk"), "խտրական բնութագրով (AI)", True)])
                + '<div class="chips">' + "".join(f'<a class="chip" href="/gnumner/olort/{c}.html">{e(CATS[c][0])}<b>{len(groups[c])}</b></a>' for c in order) + '</div></header>')
        shown_d = sorted(rs, key=lambda r: (r["v"] != "risk", r["key"]))[:SHOW_OPEN]
        body = ghero(body, [deck_card(r) for r in shown_d] + ([teaser_card(len(rs) - len(shown_d), what="հայտարարություն")] if len(rs) > len(shown_d) else []))
        shown = sorted(rs, key=lambda r: (r["v"] != "risk", r["key"]))[:SHOW_OPEN]
        lst = (f'<h2 class="grp">Օրվա հայտարարություններից <small>{len(shown)}՝ {len(rs)}-ից</small></h2>' + "".join(row(r, slugs) for r in shown)
               + (locked_block(len(rs) - len(shown), "հայտարարություն այս օրվանից") if len(rs) > len(shown) else ""))
        prev = f'<a class="btn alt" href="/gnumner/{days[i - 1]}.html">← {day(days[i - 1])}</a>' if i else "<span></span>"
        nxt = f'<a class="btn alt" href="/gnumner/{days[i + 1]}.html">{day(days[i + 1])} →</a>' if i + 1 < len(days) else "<span></span>"
        side = cta("Ստացեք միայն Ձեր ոլորտի հայտարարությունները ամեն առավոտ") + buyers_box(rs, slugs, "Այդ օրվա պատվիրատուները", 10)
        desc = f"{title}. {len(rs)} հայտարարություն ըստ ոլորտների՝ պատվիրատու, առարկա, վերջնաժամկետ։ Ամբողջական ցանկ մեկ էջում։"
        pages.append((page(f"/gnumner/{d}.html", f"{title} ({len(rs)} հայտարարություն) | GnumnerAI", desc,
                           f'{body}<div class="gpage"><main id="main"><div id="glist" data-scope="day:{d}">{lst}</div><div class="gpager">{prev}{nxt}</div></main><aside class="gside">{side}</aside></div>',
                           [("Գլխավոր", "/"), ("Գնումներ", "/gnumner/"), (f"{MON[m - 1].capitalize()} {dd}", "")]), d))

    # buyers
    for b, rs in by_buyer.items():
        if not BUYER_OK.get(b): continue
        rs = sorted(rs, key=lambda r: (not is_open(r), r["dl"] if is_open(r) else "", r["d"]), reverse=False)
        op = [r for r in rs if is_open(r)]
        rest = sorted([r for r in rs if not is_open(r)], key=lambda r: r["d"], reverse=True)
        cc = Counter(c for r in rs for c in r["cats"])
        title = f"{b}՝ գնումներ"
        body = (f'<header class="phead" style="padding-top:8px"><h1 style="max-width:24ch">{e(title)}</h1>'
                f'<p class="lede">Պատվիրատուի գնանշման հարցումները, մրցույթներն ու աճուրդները՝ gnumner.minfin.am-ից և armeps.am-ից։</p>'
                + stats([(len(op), "բաց հիմա", False), (len(rs), "ընդհանուր", False), (sum(1 for r in rs if r["v"] == "risk"), "խտրական բնութագրով (AI)", True)])
                + '<div class="chips">' + "".join(f'<a class="chip" href="/gnumner/olort/{c}.html">{e(CATS[c][0])}<b>{n}</b></a>' for c, n in cc.most_common() if c in CATS) + '</div></header>')
        shown_b = (op + rest)[:SHOW_OPEN]
        top_cat = cc.most_common(1)[0][0] if cc else ""
        body = ghero(body, [deck_card(r, hide_dl=True) for r in shown_b] + ([teaser_card(len(rs) - len(shown_b), top_cat, "հայտարարություն")] if len(rs) > len(shown_b) else []))
        lst = (f'<h2 class="grp">Վերջին հայտարարությունները <small>{len(shown_b)}՝ {len(rs)}-ից</small></h2>'
               + "".join(row(r, slugs, True, hide_dl=True) for r in shown_b)
               + (locked_block(len(rs) - len(shown_b), "հայտարարություն այս պատվիրատուից", top_cat) if len(rs) > len(shown_b) else ""))
        side = cta("Ստացեք այս և այլ պատվիրատուների նոր մրցույթներն ամեն առավոտ", cc.most_common(1)[0][0] if cc else "")
        desc = f"{b}. պետական գնումներ՝ {len(op)} բաց հայտարարություն, {len(rs)} ընդհանուր։ Առարկաներ, վերջնաժամկետներ, ոլորտներ։"
        pages.append((page(f"/gnumner/patvirator/{slugs[b]}.html", f"{title} — մրցույթներ և հայտարարություններ | GnumnerAI", desc,
                           f'{body}<div class="gpage"><main id="main"><div id="glist" data-scope="buyer:{e(b)}" data-names="{e(json.dumps(sorted(VARIANTS[b] | {b}), ensure_ascii=False))}">{lst}</div></main><aside class="gside">{side}</aside></div>',
                           [("Գլխավոր", "/"), ("Գնումներ", "/gnumner/"), ("Պատվիրատուներ", "/gnumner/patvirator/"), (b[:60], "")]), rs[-1]["d"] if rs else last))

    # buyers index
    top = sorted((b for b in by_buyer if BUYER_OK.get(b)), key=lambda b: (-len(by_buyer[b]), b))
    cards = "".join(f'<a href="/gnumner/patvirator/{slugs[b]}.html"><b>{e(b[:90])}</b><span>{len(by_buyer[b])} հայտարարություն · բաց՝ {sum(1 for r in by_buyer[b] if is_open(r))}</span></a>' for b in top)
    pages.append((page("/gnumner/patvirator/", "Պետական գնումների պատվիրատուներ | GnumnerAI",
                       f"Հայաստանի պետական գնումների {len(top)} պատվիրատու՝ նախարարություններ, համայնքներ, հիվանդանոցներ, դպրոցներ։ Յուրաքանչյուրի բաց և նախկին հայտարարությունները։",
                       f'<main id="main"><header class="phead" style="padding-top:8px"><h1>Պատվիրատուներ</h1><p class="lede">{len(top)} պատվիրատու՝ ըստ հայտարարությունների քանակի։</p></header><div class="gcards">{cards}</div></main>',
                       [("Գլխավոր", "/"), ("Գնումներ", "/gnumner/"), ("Պատվիրատուներ", "")]), str(NOW.date())))

    # hub
    rec30 = recent
    cat_cards = "".join(f'<a href="/gnumner/olort/{c}.html"><b>{e(CATS[c][0])}</b><span>բաց՝ {open_by.get(c, 0)} · 30 օրում՝ {sum(1 for r in rec30 if c in r["cats"])}</span></a>' for c in CATS)
    day_chips = '<div class="chips">' + "".join(f'<a class="chip" href="/gnumner/{d}.html">{day(d)}<b>{len(by_day[d])}</b></a>' for d in reversed(days[-30:])) + "</div>"
    months = defaultdict(list)
    for d in days[:-30]: months[d[:7]].append(d)
    arch = "".join(f'<h3 style="margin-top:18px;font-size:17px">{MON_N[int(k[5:]) - 1]} {k[:4]}</h3><div class="chips">'
                   + "".join(f'<a class="chip" href="/gnumner/{d}.html">{int(d[8:])}<b>{len(by_day[d])}</b></a>' for d in v) + "</div>"
                   for k, v in sorted(months.items(), reverse=True))
    body = (f'<header class="phead" style="padding-top:8px"><h1>Պետական գնումներ Հայաստանում</h1>'
            f'<p class="lede">Բոլոր գնանշման հարցումները, մրցույթներն ու աճուրդները՝ ըստ ոլորտների, օրերի և պատվիրատուների։ {upd}։</p>'
            + stats([(len(open_all), "բաց հայտարարություն հիմա", False), (len(rec30), "վերջին 30 օրում", False),
                     (sum(1 for r in rec30 if r["v"] == "risk"), "խտրական բնութագրով (AI)", True)]) + '</header>')
    hub_latest = sorted(open_all, key=lambda r: (r["d"], r["key"]), reverse=True)[:SHOW_OPEN]
    hero_hub = ghero(body, [deck_card(r) for r in hub_latest] + [teaser_card(len(open_all) - len(hub_latest))])
    body = (f'<h2 class="grp">Ըստ ոլորտների</h2><div class="gcards">{cat_cards}</div>'
            f'<h2 class="grp" style="margin-top:44px">Ըստ օրերի</h2><p class="muted">Վերջին երկու օրվա հայտարարությունները բաժանորդները ստանում են ամեն առավոտ. այստեղ դրանք հայտնվում են երկու օր անց։</p>{day_chips}{arch}'
            f'<h2 class="grp" style="margin-top:44px">Պատվիրատուներ</h2><p><a class="btn alt" href="/gnumner/patvirator/">Բոլոր {len(top)} պատվիրատուները</a></p>')
    side = cta("Ստացեք միայն Ձեր ոլորտի հայտարարությունները ամեն առավոտ") + buyers_box(rec30, slugs, "Ամենաշատ գնողները՝ 30 օրում", 10)
    pages.append((page("/gnumner/", "Պետական գնումներ Հայաստանում՝ ըստ ոլորտների, օրերի և պատվիրատուների | GnumnerAI",
                       f"{len(open_all)} բաց պետական գնում Հայաստանում՝ գնանշման հարցումներ, մրցույթներ, աճուրդներ։ Ըստ ոլորտների, օրերի և պատվիրատուների, ամեն օր թարմացվող։",
                       f'{hero_hub}<div class="gpage"><main id="main">{body}</main><aside class="gside">{side}</aside></div>',
                       [("Գլխավոր", "/"), ("Գնումներ", "")]), str(NOW.date())))

    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += [f"<url><loc>{SITE}{p}</loc><lastmod>{lm}</lastmod></url>" for p, lm in pages]
    sm.append("</urlset>")
    open(os.path.join(ROOT, "sitemap-gnumner.xml"), "w", encoding="utf8").write("\n".join(sm) + "\n")
    print(f"seo: {len(recs)} notices in archive, {len(pages)} pages ({len(CATS)} industries, {len(days)} days, {len(top)} buyers)")


if __name__ == "__main__":
    main()
