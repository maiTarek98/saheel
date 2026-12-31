// يولّد أغلفة المقالات المربعة (1000×1000، ونسخة -m بعرض 640 للجوال، و-s بعرض 300 للقوائم) في images/articles/ :
//   node tools/covers.mjs        و node tools/covers.mjs en للإنجليزية في images/articles/en/
// المشهد من tools/covers/<slug>.webp، والعنوان القصير من حقل cover في tools/articles.mjs
// يحتاج الموقع شغّالًا محليًا وكروم مثبتًا. لتغيير المكان: SITE_LOCAL و CHROME
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { articles } from "./articles.mjs";
import { missing, t } from "./i18n/translate.mjs";

const local = process.env.SITE_LOCAL ?? "http://localhost/saheel/";
const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const out = fileURLToPath(new URL(`../images/articles/${process.argv.includes("en") ? "en/" : ""}`, import.meta.url));
const en = process.argv.includes("en"); // النسخة الإنجليزية من القاموس tools/i18n/en.json
const tx = (s) => (en ? t(s) : s);
const only = process.argv.slice(2).filter((a) => a !== "en"); // معرّفات مقالات محددة، والفارغ يعني الكل
const port = en ? 9873 : 9871;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "saheel-covers-"));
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
    const err = d.error?.message ?? d.result?.exceptionDetails?.exception?.description;
    if (err) throw new Error(err);
    return d.result;
  };
  const run = (expression) => send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  await send("Emulation.setDeviceMetricsOverride", { width: 1000, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: local + "tools/covers.html" });
  await wait(300);
  await run('document.readyState === "complete" || new Promise((r) => addEventListener("load", () => r(1)))');

  for (const a of only.length ? articles.filter((x) => only.includes(x.slug)) : articles) {
    if (!a.cover) throw new Error(`المقال ${a.slug} بلا حقل cover`);
    const html = `<div class="cover${en ? " en" : ""}"${en ? ' dir="ltr"' : ""}><img class="scene" src="covers/${a.slug}.webp" alt=""><div class="say"><h1>${tx(a.cover[0])}</h1><p>${tx(a.cover[1])}</p></div><img class="logo" src="../images/logo-dark.svg" alt=""></div>`;
    await run(`(async () => {
      document.body.innerHTML = ${JSON.stringify(html)};
      await Promise.all([...document.images].map((i) => i.decode()));
      await Promise.all(["400 20px Saheel", "700 20px Saheel"].map((f) => document.fonts.load(f, "صهيل Saheel")));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      const say = document.querySelector(".say");
      if (say.scrollWidth > say.clientWidth) throw new Error("العنوان أعرض من الغلاف: ${a.slug}");
    })()`);
    const { data } = await send("Page.captureScreenshot", { format: "webp", quality: 82 });
    writeFileSync(`${out}${a.slug}.webp`, Buffer.from(data, "base64"));
    const small = await send("Page.captureScreenshot", { format: "webp", quality: 82, clip: { x: 0, y: 0, width: 1000, height: 1000, scale: 0.3 } });
    writeFileSync(`${out}${a.slug}-s.webp`, Buffer.from(small.data, "base64"));
    const middle = await send("Page.captureScreenshot", { format: "webp", quality: 82, clip: { x: 0, y: 0, width: 1000, height: 1000, scale: 0.64 } });
    writeFileSync(`${out}${a.slug}-m.webp`, Buffer.from(middle.data, "base64"));
  }
  console.log(`${only.length || articles.length} أغلفة في images/articles/${en ? "en/" : ""}`);
  if (missing.size) console.log("بلا ترجمة:", [...missing.keys()]);
  await end(0);
} catch (e) {
  console.error(e.message);
  await end(1);
}
