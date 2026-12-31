// فحص متجر للفريق:  node tools/store-scan.mjs example.com [رابط آخر] [--problem ads|visits|sales] [--name "اسم العميل"]
// يقرأ الرئيسية وصفحة منتج واحدة، ويحفظ التقرير في reports/. لا يرسل شيئًا إلى أحد. الشرح في docs/STORE-SCAN.md
import { execFile } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { openBrowser } from "./scan/browser.mjs";
import { findTools, isBlocked, platformOf, probe, productLink, review, robotsRules, topThree } from "./scan/checks.mjs";
import { draftReply, reportHtml } from "./scan/report.mjs";

const folder = fileURLToPath(new URL("../reports/", import.meta.url));
const { values: opt, positionals } = parseArgs({ allowPositionals: true, options: { problem: { type: "string" }, name: { type: "string" }, open: { type: "boolean" } } });
let links = positionals;
const asked = !links.length;
if (asked) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  links = [(await rl.question("رابط المتجر: ")).trim()].filter(Boolean);
  opt.name ??= (await rl.question("اسم العميل (اختياري): ")).trim();
  const n = (await rl.question("ما يقلقه؟ 1 الزيارات قليلة، 2 زيارات بلا مبيعات، 3 الإعلانات مكلفة، Enter لا يعرف: ")).trim();
  opt.problem ??= { 1: "visits", 2: "sales", 3: "ads" }[n];
  rl.close();
}
const stop = (t) => { console.error(t); process.exit(1); };
if (!links.length) stop("اكتب رابط المتجر.");
if (links.length > 10) stop("عشرة متاجر كحد أقصى في المرة.");
if (opt.problem && !["visits", "sales", "ads"].includes(opt.problem)) stop("قيمة --problem: visits أو sales أو ads");

const toUrl = (text) => {
  let u;
  try { u = new URL(/^https?:\/\//i.test(text) ? text : "https://" + text); } catch { return null; }
  const local = /^(localhost|\[|\d+\.\d+\.\d+\.\d+$)|\.(local|internal|localhost)$/i.test(u.hostname) || !u.hostname.includes(".");
  return u.username || (local && !process.env.SCAN_LOCAL) ? null : u;
};
const read = async (url) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(15000), headers: { "User-Agent": "Mozilla/5.0 (compatible; StoreScan/1.0)" } });
  return { status: r.status, text: r.ok ? (await r.text()).slice(0, 3e6) : "" };
};

const scan = async (browser, url) => {
  const home = await browser.visit(url.href, probe, { slow: true, shot: true });
  if (home.error) throw new Error(`لم يفتح المتجر (${home.error}). تأكد من الرابط`);
  if (!home.page) throw new Error("فتح الرابط، لكن الصفحة لم تُقرأ. حاول مرة أخرى");
  if (isBlocked(home)) throw new Error("المتجر يمنع الفحص الآلي. افحصه بنفسك من المتصفح");
  if (home.status >= 400) throw new Error(`الرابط يرد بخطأ ${home.status}`);
  const at = new URL(home.page.url);
  if (!/^https?:$/.test(at.protocol)) throw new Error("الرابط لا يفتح صفحة ويب");

  // متجر على مسار داخل salla.sa: ملفات النطاق تخص سلة وليس المتجر
  const shared = /^(www\.)?salla\.sa$/i.test(at.hostname);
  let robots = null;
  let sitemap = null; // null: لم نتمكن، false: غير موجودة
  try {
    const r = await read(new URL("/robots.txt", at));
    if (r.status < 500) robots = robotsRules(/<html/i.test(r.text) ? "" : r.text);
    const maps = shared ? [] : [...robots?.maps ?? [], new URL("/sitemap.xml", at).href].filter((m) => { try { return new URL(m).hostname === at.hostname; } catch { return false; } });
    for (const m of [...new Set(maps)].slice(0, 2)) {
      const s = await read(m);
      if (/<(urlset|sitemapindex)/i.test(s.text)) { sitemap = { count: (s.text.match(/<loc>/gi) ?? []).length }; break; }
      if ([404, 410].includes(s.status) || s.status === 200) sitemap = false;
    }
    if (sitemap === false && robots?.maps.length > maps.length - 1) sitemap = null; // الخريطة على نطاق آخر
  } catch {}

  let link = productLink(home.page);
  // زد: صفحة كل المنتجات إذا لم يظهر منتج في الرئيسية
  if (!link && platformOf(home.page, home.requests) === "زد" && !robots?.blocks("/products")) link = productLink((await browser.visit(new URL("/products", at).href, probe)).page ?? home.page);
  let product = null;
  let partial = "";
  if (!link) partial = "لم تجد الأداة رابط منتج في الرئيسية، فلم تُفحص صفحة منتج.";
  else if (robots?.blocks(new URL(link).pathname)) partial = "ملف robots.txt يمنع فتح صفحات المنتجات آليًا، فلم تُفحص.";
  else {
    const v = await browser.visit(link, probe);
    if (v.page && v.status < 400 && !isBlocked(v)) product = v;
    else partial = "لم تفتح صفحة المنتج أثناء الفحص.";
  }
  const urls = [...home.requests, ...(product?.requests ?? [])];
  const tools = findTools(urls);
  const platform = platformOf(home.page, urls);
  const notes = review({ home, product, tools, platform, robots, sitemap, problem: opt.problem });
  const top = topThree(notes);
  const host = at.host.replace(/^www\./, "") + (shared ? "/" + at.pathname.split("/")[1] : "");
  const now = new Date();
  const when = new Intl.DateTimeFormat("ar-u-nu-latn-ca-gregory", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Riyadh" }).format(now);
  const name = links.length === 1 ? opt.name : "";
  const data = { host, url: at.origin + (shared ? "/" + at.pathname.split("/")[1] : "/"), when, platform, notes, top, tools, sitemap, partial, lcp: home.lcp, bytes: home.bytes, count: home.count, title: home.page.title, product: product?.page.url, image: home.image, reply: draftReply({ name, host, top }) };
  mkdirSync(folder, { recursive: true });
  const stamp = new Date(+now + 3 * 36e5).toISOString().slice(0, 19).replace("T", "-").replace(/:/g, "");
  const file = `${folder}${host.replace(/[^\w.-]/g, "_")}-${stamp}.html`;
  writeFileSync(file, reportHtml(data));
  return { ...data, file };
};

const browser = await openBrowser().catch((e) => stop(e.message));
let failed = 0;
try {
  for (const text of links) {
    const url = toUrl(text);
    console.log(`\n${text}`);
    if (!url) { console.log("  رابط غير صحيح"); failed++; continue; }
    try {
      const r = await scan(browser, url);
      console.log(`  ${r.platform}، ${r.notes.length} ملاحظة`);
      for (const n of r.top) console.log(`  - ${n.title}${n.sure ? "" : " (تأكد بنفسك)"}`);
      console.log(`  التقرير: ${r.file}`);
      if (((asked && process.stdout.isTTY) || opt.open) && process.platform === "win32") execFile("explorer.exe", [r.file.replace(/\//g, "\\")], () => {});
    } catch (e) { console.log(`  ${e.message}`); failed++; }
  }
} finally { await browser.close(); }
process.exitCode = failed ? 1 : 0;
