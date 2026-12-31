// يقيس سرعة صفحات موقع شغّال بكروم، بظروف قريبة من PageSpeed (جوال: 4G بطيء ومعالج أبطأ 4 مرات)
//   node tools/speed.mjs http://localhost:8000/ blog.html service-seo.html
// كل صفحة تُقاس 3 مرات بكاش فارغ، والرقم هو الوسيط. لا يحل محل PageSpeed Insights على الدومين النهائي
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.argv[2] ?? "http://localhost/saheel/";
const list = process.argv.length > 3 ? process.argv.slice(3) : [""];
const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const modes = {
  mobile: { w: 412, h: 823, cpu: 4, net: { latency: 562.5, downloadThroughput: (1474.56 * 1024) / 8, uploadThroughput: (675 * 1024) / 8 } },
  desktop: { w: 1366, h: 650, cpu: 1, net: { latency: 40, downloadThroughput: (10240 * 1024) / 8, uploadThroughput: (10240 * 1024) / 8 } },
};
const port = 9860;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), "saheel-speed-"));
const proc = spawn(chrome, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: "ignore" });

const watch = `(() => {
  const m = (window.__m = { lcp: 0, cls: 0, tbt: 0, el: "" });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { m.lcp = e.startTime; m.el = e.element ? e.element.tagName + "." + e.element.className : ""; })).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) m.cls += e.value; })).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { m.tbt += Math.max(0, e.duration - 50); })).observe({ type: "longtask", buffered: true });
})()`;

let code = 0;
try {
  let tab;
  for (let i = 0; i < 60 && !tab; i++) {
    try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); } catch {}
    if (!tab) await wait(200);
  }
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let n = 0;
  const waiting = new Map();
  let bytes = 0;
  let requests = 0;
  let loaded;
  let status = 0;
  ws.onmessage = (e) => {
    const d = JSON.parse(e.data);
    if (d.id) return waiting.get(d.id)?.(d.result ?? d);
    if (d.method === "Network.loadingFinished") { bytes += d.params.encodedDataLength; requests++; }
    if (d.method === "Network.responseReceived" && d.params.type === "Document") status = d.params.response.status;
    if (d.method === "Page.loadEventFired") loaded?.();
  };
  const send = (method, params = {}) => new Promise((r) => { waiting.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  await send("Page.enable");
  await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: watch });

  for (const [mode, m] of Object.entries(modes)) {
    await send("Emulation.setDeviceMetricsOverride", { width: m.w, height: m.h, deviceScaleFactor: mode === "mobile" ? 1.75 : 1, mobile: mode === "mobile" });
    await send("Emulation.setCPUThrottlingRate", { rate: m.cpu });
    for (const page of list) {
      const runs = [];
      for (let i = 0; i < 3; i++) {
        await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
        await send("Page.navigate", { url: "about:blank" });
        await wait(150);
        await send("Network.emulateNetworkConditions", { offline: false, ...m.net });
        bytes = requests = status = 0;
        const done = new Promise((r) => (loaded = r));
        const url = new URL(page, base).href;
        const nav = await send("Page.navigate", { url });
        if (nav.errorText) throw new Error(`لم تفتح ${url}: ${nav.errorText}`);
        const late = await Promise.race([done, wait(20000).then(() => "late")]);
        if (late) throw new Error(`لم يكتمل تحميل ${url} خلال 20 ثانية`);
        if (status !== 200) throw new Error(`${url} ترد بـ ${status}`);
        await wait(1500);
        const r = await send("Runtime.evaluate", { returnByValue: true, expression: '({ ...__m, fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0 })' });
        runs.push({ ...r.result.value, bytes, requests });
      }
      const mid = (k) => runs.map((r) => r[k]).sort((a, b) => a - b)[1];
      const ok = mid("lcp") <= 2500 && mid("cls") <= 0.1 && mid("tbt") <= 200;
      console.log(`${ok ? "✓" : "✗"} ${mode.padEnd(7)} ${(page || "/").padEnd(36)} FCP ${(mid("fcp") / 1000).toFixed(2)}s  LCP ${(mid("lcp") / 1000).toFixed(2)}s  CLS ${mid("cls").toFixed(3)}  TBT ${Math.round(mid("tbt"))}ms  ${Math.round(mid("bytes") / 1024)}KB / ${mid("requests")}  [${runs[1].el}]`);
      if (!ok) code = 1;
    }
  }
} catch (e) {
  console.error(e.message);
  code = 1;
} finally {
  proc.kill();
  await wait(500);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch {}
}
process.exit(code);
