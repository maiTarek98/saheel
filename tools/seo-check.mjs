// يفحص SEO لموقع شغّال، ساكن أو من الـbackend:
//   node tools/seo-check.mjs http://localhost/saheel/
//   node tools/seo-check.mjs http://localhost:8000/
// يزحف على الروابط الداخلية من صفحة البداية، ويخرج بكود 1 لو وجد خطأ (مناسب لـ CI)
const start = new URL(process.argv[2] ?? "http://localhost/saheel/");
const base = new URL(".", start).href;
const local = /^(localhost|127\.0\.0\.1)$/.test(start.hostname);
const errors = [];
const warns = [];
const seen = new Map();
const assets = new Set();
const key = (u) => u.origin + u.pathname;
const attr = (tag, n) => tag.match(new RegExp(`\\s${n}="([^"]*)"`))?.[1];
const plain = (t) => t.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
// أربعة طلبات معًا كحد أقصى، حتى لا يُغرق سيرفر التطوير
let busy = 0;
const line = [];
async function get(u, o = {}) {
  if (busy >= 4) await new Promise((r) => line.push(r));
  else busy++;
  try {
    const res = await fetch(u, { signal: AbortSignal.timeout(15000), ...o });
    const body = o.method === "HEAD" ? "" : await res.text();
    return { ok: res.ok, status: res.status, headers: res.headers, text: () => body };
  } finally {
    if (line.length) line.shift()();
    else busy--;
  }
}

async function visit(u) {
  const res = await get(u, { redirect: "manual" });
  const at = u.href.replace(base, "/");
  if (res.status !== 200) return errors.push(`${at}: رابط داخلي يرد بـ ${res.status}`);
  if (!res.headers.get("content-type")?.includes("html")) return;
  const html = await res.text();
  const head = html.split("</head>")[0];
  const bad = (m) => errors.push(`${at}: ${m}`);
  const warn = (m) => warns.push(`${at}: ${m}`);
  const meta = (n) => attr(head.match(new RegExp(`<meta (?:name|property)="${n}"[^>]*>`))?.[0] ?? "", "content");
  const title = plain(head.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "");
  const desc = meta("description") ?? "";
  const page = { at, title, desc, ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])), anchors: [] };
  seen.set(key(u), page);

  // الصفحات تحت en/ إنجليزية، والباقي عربي
  const en = u.href.startsWith(base + "en/");
  if (!new RegExp(`<html[^>]*lang="${en ? "en" : "ar"}`).test(html) || !new RegExp(`<html[^>]*dir="${en ? "ltr" : "rtl"}"`).test(html)) bad("lang أو dir ناقص في <html>");
  if (en) {
    const left = plain(html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<(\w+)[^>]*\slang="ar"[^>]*>[\s\S]*?<\/\1>/g, " ")).match(/[\u0600-\u06FF][\u0600-\u06FF\s]*/);
    if (left) bad(`نص عربي في الصفحة الإنجليزية: ${left[0].trim().slice(0, 50)}`);
  }
  if (!html.includes(`hreflang="${en ? "ar" : "en"}"`)) bad("لا يوجد رابط للغة الأخرى");
  if (title.length < 20 || title.length > 65) bad(`طول العنوان ${title.length} (المطلوب 20 إلى 65)`);
  if (desc.length < 70 || desc.length > 170) bad(`طول الوصف ${desc.length} (المطلوب 70 إلى 170)`);
  const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1) bad(`عدد H1 هو ${h1}`);
  // nofollow معها تعني نسخة معاينة كاملة بلا دومين، لا صفحة مخفية وحدها
  const preview = /noindex, nofollow/.test(meta("robots") ?? "");
  if (preview) (local || start.hostname.endsWith("github.io") ? warn : bad)("نسخة معاينة لا تُفهرس (تحتاج الدومين النهائي)");
  const hidden = !preview && /noindex/.test(meta("robots") ?? "");
  if (hidden) warn("الصفحة noindex لكنها مرتبطة داخليًا");
  const canonical = attr(head.match(/<link rel="canonical"[^>]*>/)?.[0] ?? "", "href");
  if (!canonical && !hidden) (local ? warn : bad)("لا يوجد canonical (يحتاج الدومين النهائي)");
  else if (canonical && !/^https:\/\//.test(canonical)) bad("canonical ليس رابط https كاملًا");
  else if (canonical && !local && canonical !== u.href) bad(`canonical يشير إلى رابط آخر: ${canonical}`);
  if (canonical && !meta("og:image")) bad("og:image ناقص");
  if (canonical && !hidden) {
    const alt = Object.fromEntries([...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
    if (!alt.ar || !alt.en || !alt["x-default"]) bad("hreflang ناقص (المطلوب ar وen وx-default)");
    else if (alt[en ? "en" : "ar"] !== canonical) bad("hreflang لا يطابق canonical");
  }
  // صور المشاركة والأيقونات والملفات تُفحص على نفس السيرفر حتى لو كان الدومين مختلفًا
  if (meta("og:image")) assets.add(new URL(new URL(meta("og:image")).pathname.slice(1), base).href);
  for (const [, h] of head.matchAll(/<link rel="(?:icon|apple-touch-icon|preload|stylesheet)"[^>]*?href="([^"]+)"/g)) assets.add(new URL(h, u).href);
  for (const [, h] of html.matchAll(/<script [^>]*?src="([^"]+)"/g)) assets.add(new URL(h, u).href);
  for (const n of ["og:title", "og:description"]) if (!meta(n)) bad(`${n} ناقص`);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!ld.length && !hidden) (preview ? warn : bad)("لا توجد بيانات منظمة"); // في المعاينة: الصفحات التي تنتظر العميل لا تُفهرس
  for (const [, j] of ld) try { JSON.parse(j); } catch { bad("JSON-LD غير صالح"); }
  let last = 1;
  for (const [, n] of (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "").matchAll(/<h([1-6])[\s>]/g)) {
    if (+n > last + 1) warn(`قفزة في العناوين من H${last} إلى H${n}`);
    last = +n;
  }
  for (const [img] of html.matchAll(/<img [^>]*>/g)) {
    if (attr(img, "alt") === undefined) bad(`صورة بلا alt: ${attr(img, "src")}`);
    if (!attr(img, "width") || !attr(img, "height")) bad(`صورة بلا أبعاد: ${attr(img, "src")}`);
    assets.add(new URL(attr(img, "src"), u).href);
  }
  if (/https:\/\/(www\.)?(instagram|tiktok|snapchat|linkedin|x)\.com\/"/.test(html)) page.placeholder = true;
  if (/class="tip draft"/.test(html)) warn("ما زالت مسودة تحتاج اعتمادًا");
  if (/class="todo"/.test(html)) warn("فيها بيانات ناقصة من العميل");
  const next = [];
  for (const [, h] of html.matchAll(/<a [^>]*?href="([^"]*)"/g)) {
    const t = new URL(h.replace(/&amp;/g, "&"), u);
    if (!t.href.startsWith(base)) continue;
    if (t.hash.length > 1) page.anchors.push([key(t), decodeURIComponent(t.hash.slice(1))]);
    t.hash = t.search = "";
    if (!queued.has(t.href)) { queued.add(t.href); next.push(t); }
  }
  await Promise.all(next.map(visit));
}

start.hash = "";
const queued = new Set([start.href]);
await visit(start);

for (const f of ["title", "desc"]) {
  const by = Map.groupBy([...seen.values()], (p) => p[f]);
  for (const [v, l] of by) if (v && l.length > 1) errors.push(`${f} مكرر في: ${l.map((p) => p.at).join("، ")}`);
}
for (const p of seen.values()) for (const [k, id] of p.anchors) if (seen.has(k) && !seen.get(k).ids.has(id)) errors.push(`${p.at}: رابط إلى #${id} غير موجود`);
await Promise.all([...assets].map(async (a) => { const r = await get(a, { method: "HEAD" }); if (!r.ok) errors.push(`ملف مفقود ${a}`); }));
if ([...seen.values()].some((p) => p.placeholder)) warns.push("روابط السوشيال ميديا ما زالت عامة وليست حسابات صهيل");
const robots = await get(new URL("robots.txt", base));
if (!robots.ok) errors.push("robots.txt غير موجود");
else if (!/^Sitemap: https/m.test(await robots.text())) warns.push("لا يوجد Sitemap في robots.txt (يحتاج الدومين النهائي)");
const lost = await get(new URL("no-such-page-check", base));
if (lost.status !== 404) errors.push(`صفحة غير موجودة ترد بـ ${lost.status} بدل 404`);

const group = [...Map.groupBy(warns, (w) => w.replace(/^\/\S*: /, ""))].map(([m, l]) => (l.length > 1 ? `${m} [${l.length} صفحة]` : l[0]));
console.log(`${seen.size} صفحة، ${assets.size} ملف (صور وخطوط وأنماط)`);
console.log(`أخطاء: ${errors.length}`, ...errors.map((e) => "\n  ✗ " + e));
console.log(`تنبيهات: ${group.length}`, ...group.map((e) => "\n  ! " + e));
process.exit(errors.length ? 1 : 0);
