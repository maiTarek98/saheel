// يفتح المتجر في متصفح مخفي بمقاس جوال، ويعيد ما ظهر في الصفحة. لا يضغط زرًا ولا يملأ نموذجًا
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const wait = (t) => new Promise((r) => setTimeout(r, t));
const places = [
  process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium",
];
// إرسال الأحداث إلى حسابات صاحب المتجر محجوب، حتى لا يدخل الفحص في أرقامه وجماهيره
const BLOCK = ["*google-analytics.com/*collect*", "*analytics.google.com/*collect*", "*facebook.com/tr*", "*tr.snapchat.com/*", "*analytics.tiktok.com/api/*", "*googleads.g.doubleclick.net/*", "*googleadservices.com/pagead/conversion*", "*analytics.twitter.com/*", "*t.co/i/adsct*", "*clarity.ms/collect*"];

export const openBrowser = async () => {
  const exe = places.find((p) => p && existsSync(p));
  if (!exe) throw new Error("لم أجد Chrome أو Edge على الجهاز. ثبّت أحدهما، أو اكتب مساره في CHROME_PATH");
  const dir = mkdtempSync(join(tmpdir(), "store-scan-"));
  const proc = spawn(exe, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--mute-audio", "--lang=ar", "about:blank"], { stdio: "ignore" });
  let port;
  for (let i = 0; i < 75 && !port; i++) {
    try { port = readFileSync(join(dir, "DevToolsActivePort"), "utf8").split("\n")[0]; } catch { await wait(200); }
  }
  const close = async () => {
    proc.kill();
    for (let i = 0; i < 10; i++) {
      await wait(300);
      try { rmSync(dir, { recursive: true, force: true }); return; } catch {}
    }
  };
  if (!port) { await close(); throw new Error("لم يبدأ المتصفح"); }

  // كل صفحة في تبويب جديد. slow يحاكي جوالًا متوسطًا على شبكة بطيئة لقياس السرعة
  const visit = async (url, probe, { slow = false, shot = false } = {}) => {
    const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl);
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
    const calls = new Map();
    const seen = [];
    let id = 0, bytes = 0, status = 0, mime = "", main = "", loaded = 0, last = Date.now();
    ws.onmessage = ({ data }) => {
      const m = JSON.parse(data);
      if (m.id) { calls.get(m.id)?.(m); calls.delete(m.id); return; }
      const p = m.params;
      if (m.method === "Network.requestWillBeSent") { seen.push(p.request.url); last = Date.now(); if (p.type === "Document" && p.frameId === main) loaded = 0; }
      if (m.method === "Network.responseReceived" && p.type === "Document" && p.frameId === main) { status = p.response.status; mime = p.response.mimeType; }
      if (m.method === "Network.loadingFinished") { bytes += p.encodedDataLength; last = Date.now(); }
      if (m.method === "Page.loadEventFired") loaded = Date.now();
      // رسالة منبثقة توقف الصفحة: نغلقها بلا موافقة
      if (m.method === "Page.javascriptDialogOpening") call("Page.handleJavaScriptDialog", { accept: false });
    };
    const call = (method, params = {}) => new Promise((ok) => {
      const n = ++id;
      calls.set(n, (m) => ok(m.result ?? { error: m.error }));
      setTimeout(() => calls.delete(n) && ok({ error: { message: "timeout" } }), 20000);
      ws.send(JSON.stringify({ id: n, method, params }));
    });
    const run = async (expression) => (await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;
    try {
      main = (await call("Page.getFrameTree")).frameTree.frame.id;
      await Promise.all([call("Page.enable"), call("Network.enable"), call("Runtime.enable")]);
      await call("Browser.setDownloadBehavior", { behavior: "deny" });
      await call("Network.setBlockedURLs", { urls: BLOCK });
      await call("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
      const agent = (await call("Browser.getVersion")).userAgent?.replace("Headless", "").replace(/\([^)]*\)/, "(Linux; Android 10; K)").replace(/ Safari/, " Mobile Safari");
      if (agent) await call("Network.setUserAgentOverride", { userAgent: agent, acceptLanguage: "ar-SA,ar;q=0.9" });
      if (slow) {
        await call("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1638400 / 8, uploadThroughput: 768000 / 8 });
        await call("Emulation.setCPUThrottlingRate", { rate: 4 });
      }
      await call("Page.addScriptToEvaluateOnNewDocument", { source: `window.__scan={lcp:0};try{new PerformanceObserver(l=>{for(const e of l.getEntries())__scan.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})}catch{}` });
      const nav = await call("Page.navigate", { url });
      if (nav.errorText) return { error: nav.errorText };
      const start = Date.now();
      let lcp = 0;
      const fast = async () => {
        await call("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
        await call("Emulation.setCPUThrottlingRate", { rate: 1 });
      };
      // نكتفي بهدوء الشبكة بعد التحميل، أو أربع ثوانٍ بعده لأن بعض الأدوات لا تهدأ
      while (Date.now() - start < 40000 && !(loaded && (Date.now() - last > 1200 || Date.now() - loaded > 4000))) {
        await wait(400);
        if (!slow || lcp) continue;
        // استقر المحتوى الأساسي ثماني ثوانٍ: أخذنا الرقم، ونكمل بقية التحميل بلا إبطاء
        const [now, big] = (await run("[performance.now(), window.__scan?.lcp || 0]")) ?? [0, 0];
        if (big && now - big > 8000) { lcp = Math.round(big); await fast(); }
      }
      if (!loaded && !status) return { error: "timeout" };
      lcp ||= await run("Math.round(window.__scan?.lcp||0)");
      const firstBytes = bytes;
      const firstCount = seen.length;
      if (slow) await fast();
      const image = shot ? (await call("Page.captureScreenshot", { format: "jpeg", quality: 60 })).data : null;
      // نزول سريع حتى تظهر الأقسام المؤجلة، ثم رجوع إلى أعلى
      await run("(async()=>{for(let y=0;y<Math.min(document.documentElement.scrollHeight,9000);y+=750){scrollTo(0,y);await new Promise(r=>setTimeout(r,120))}scrollTo(0,0);await new Promise(r=>setTimeout(r,400))})()");
      const page = await run(`(${probe})()`);
      return { page, status, mime, lcp, bytes: firstBytes, count: firstCount, timedOut: !loaded, requests: seen, image };
    } finally {
      ws.close();
      fetch(`http://127.0.0.1:${port}/json/close/${t.id}`).catch(() => {});
    }
  };
  return { visit, close };
};
