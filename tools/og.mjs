// يولّد صور المشاركة (1200×630) والأيقونات في images/og/. شغّله عند إضافة خدمة أو تغيير اسمها:
//   node tools/og.mjs        و node tools/og.mjs en للإنجليزية في images/og/en/
// يحتاج الموقع شغّالًا محليًا وكروم مثبتًا. لتغيير المكان: SITE_LOCAL و CHROME
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { articles } from "./articles.mjs";
import { missing, t } from "./i18n/translate.mjs";
import { services } from "./services.mjs";

const local = process.env.SITE_LOCAL ?? "http://localhost/saheel/";
const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const out = fileURLToPath(new URL(`../images/og/${process.argv.includes("en") ? "en/" : ""}`, import.meta.url));
const en = process.argv.includes("en"); // النسخة الإنجليزية من القاموس tools/i18n/en.json
const tx = (s) => (en ? t(s) : s);
const only = process.argv.slice(2).filter((a) => a !== "en"); // معرّفات مقالات محددة، والفارغ يعني الكل
const port = en ? 9872 : 9870;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "saheel-og-"));
const proc = spawn(chrome, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
const end = async (code) => {
  proc.kill();
  await wait(500);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch {}
  process.exit(code);
};
setTimeout(() => { console.error("انتهى الوقت"); end(1); }, 50000);

try {
  let tab;
  for (let i = 0; i < 50 && !tab; i++) {
    try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); } catch {}
    if (!tab) await wait(200);
  }
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let n = 0;
  const waiting = new Map();
  ws.onmessage = (e) => { const d = JSON.parse(e.data); waiting.get(d.id)?.(d); };
  const send = async (method, params = {}) => {
    const d = await new Promise((r) => { waiting.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
    if (d.error || d.result?.exceptionDetails) throw new Error(JSON.stringify(d.error ?? d.result.exceptionDetails));
    return d.result;
  };
  const run = (expression) => send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  await send("Page.navigate", { url: local + "tools/og.html" });
  await wait(300);
  await run('document.readyState === "complete" || new Promise((r) => addEventListener("load", () => r(1)))');

  const shot = async (name, w, h, html, clear) => {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await run(`(async () => {
      document.body.innerHTML = ${JSON.stringify(html)};
      await Promise.all([...document.images].map((i) => i.decode()));
      await Promise.all(["400 20px Saheel", "700 20px Saheel"].map((f) => document.fonts.load(f, "صهيل Saheel")));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      if (document.documentElement.scrollWidth > ${w}) throw new Error("النص أعرض من الصورة: ${name}");
      return 1;
    })()`);
    const jpg = name.endsWith("jpg");
    const { data } = await send("Page.captureScreenshot", jpg ? { format: "jpeg", quality: 86 } : { format: "png" });
    writeFileSync(out + name, Buffer.from(data, "base64"));
  };
  const card = (title, line, img) =>
    `<div class="card"${en ? ' dir="ltr"' : ""}><div class="say"><img src="../images/logo-dark.svg" alt=""><h1>${tx(title)}</h1><p>${tx(line)}</p></div><div class="arch"><img src="../images/services/${img}.webp" alt=""></div></div>`;
  const mark = '<div class="mark"><img src="../images/horse-gold.svg" alt=""></div>';

  if (!only.length) await shot("saheel.jpg", 1200, 630, card("حضورٌ أصيل يلتفت له السوق", "وكالة تسويق وهوية رقمية سعودية", "horse"));
  if (!only.length) for (const [id, s] of Object.entries(services)) await shot(`${id}.jpg`, 1200, 630, card(s.name, "وكالة تسويق وهوية رقمية سعودية", id));
  for (const a of only.length ? articles.filter((x) => only.includes(x.slug)) : articles) await shot(`article-${a.slug}.jpg`, 1200, 630, card(a.title, "من مقالات صهيل", a.service).replace("<h1>", '<h1 class="long">'));
  if (!only.length && !en) for (const [name, size] of [["logo.png", 512], ["icon-180.png", 180], ["icon-96.png", 96]]) await shot(name, size, size, mark);
  console.log(only.length ? `${only.length} صورة مشاركة` : `${Object.keys(services).length + articles.length + 1} صورة مشاركة + 3 أيقونات في images/og/`);
  if (missing.size) console.log("بلا ترجمة:", [...missing.keys()]);
  await end(0);
} catch (e) {
  console.error(e.message);
  await end(1);
}
