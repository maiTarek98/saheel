// ملف مولّد من js/track.js، لا تعدّله هنا

(() => {
  const { page = "", gtm = "" } = document.currentScript.dataset;
  const KEY = "saheel-source";
  const ASK = "saheel-consent";
  const DAYS = 30;
  const WA = "wa.me/966565362089";
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const NAMES = {
    google: "Google", bing: "Bing", snapchat: "Snapchat", tiktok: "TikTok", instagram: "Instagram", facebook: "Facebook", meta: "Meta",
    x: "X", linkedin: "LinkedIn", youtube: "YouTube", whatsapp: "WhatsApp", salla: "Salla", zid: "Zid", ai: "AI assistant", email: "Email", referral: "Referral", outreach: "Team outreach",
  };
  const ALIAS = { snap: "snapchat", sc: "snapchat", ig: "instagram", insta: "instagram", fb: "facebook", twitter: "x", tt: "tiktok", wa: "whatsapp", yt: "youtube" };
  const HOSTS = [
    [/(^|\.)google\.(com|[a-z]{2}|com?\.[a-z]{2})$/, "google"], [/(^|\.)bing\.com$/, "bing"], [/(^|\.)snapchat\.com$/, "snapchat"], [/(^|\.)tiktok\.com$/, "tiktok"],
    [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)facebook\.com$/, "facebook"], [/(^|\.)(x|twitter)\.com$|^t\.co$/, "x"], [/(^|\.)(linkedin\.com|lnkd\.in)$/, "linkedin"],
    [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"], [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp"], [/(^|\.)salla\.(sa|com|partners)$/, "salla"], [/(^|\.)zid\.sa$/, "zid"],
    [/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|copilot\.microsoft\.com)$/, "ai"],
  ];
  const CLICKS = [["gclid", "google", "ad"], ["gbraid", "google", "ad"], ["wbraid", "google", "ad"], ["ScCid", "snapchat", "ad"], ["ttclid", "tiktok", "ad"], ["twclid", "x", "ad"], ["srsltid", "google", "shopping"]];
  const safe = (v) => (v ?? "").replace(/[^\p{L}\p{N} _-]/gu, "").trim().slice(0, 40);
  const read = () => {
    const q = new URLSearchParams(location.search);
    const campaign = safe(q.get("utm_campaign"));
    const utm = safe(q.get("utm_source")).toLowerCase();
    if (utm) return { source: ALIAS[utm] ?? utm, medium: /cpc|ppc|paid|^ads?$/i.test(q.get("utm_medium") ?? "") ? "ad" : safe(q.get("utm_medium")).toLowerCase() || "link", campaign };
    const hit = CLICKS.find(([k]) => q.has(k));
    if (hit) return { source: hit[1], medium: hit[2], campaign };
    let host = "";
    try { host = new URL(document.referrer).hostname.toLowerCase(); } catch {}
    if (host && host !== location.hostname) {
      if (/^(gemini|bard)\.google\./.test(host)) return { source: "ai", medium: "link", campaign };
      const source = HOSTS.find(([re]) => re.test(host))?.[1];
      return { source: source ?? host.replace(/^www\./, "").slice(0, 60), medium: ["google", "bing"].includes(source) ? "search" : "link", campaign };
    }
    return q.has("fbclid") ? { source: "meta", medium: "link", campaign } : null;
  };
  let from = read();
  if (from) {
    from = { ...from, landing: page, at: Date.now() };
    if (!navigator.globalPrivacyControl) set(KEY, from);
  } else {
    from = get(KEY);
    if (!from?.source || !(Date.now() - from.at < DAYS * 864e5)) {
      from = null;
      try { localStorage.removeItem(KEY); } catch {}
    }
  }
  const name = from && (NAMES[from.source] ?? from.source);
  const label = from ? `${name}${{ ad: " ad", search: " search" }[from.medium] ?? ""}${from.medium === "shopping" ? " Shopping" : ""}${from.campaign ? ` (${from.campaign})` : ""}` : "";
  const data = { source: from?.source ?? "direct", medium: from?.medium ?? "", campaign: from?.campaign ?? "", landing: from?.landing ?? "" };
  const MARK = "Came from: ";
  const tag = (href, first) => {
    const u = new URL(href);
    const text = u.searchParams.get("text") ?? "";
    if (text.includes(MARK) || (!first && !label)) return href;
    const lines = first
      ? [`(${page || "Website"} page${label ? `, ${MARK}${label}` : ""})`, text || "Hello Saheel, I have a question: "]
      : [text, MARK + label];
    return `${u.origin}${u.pathname}?text=${encodeURIComponent(lines.join("\n"))}`;
  };
  window.dataLayer = window.dataLayer || [];
  const send = (event, more = {}) => window.dataLayer.push({ event, page_label: page, lead_source: data.source, lead_medium: data.medium, lead_campaign: data.campaign, ...more });
  window.saheelTrack = { data, tag, send };
  const place = (a) => [".gate", "header", "footer", ".wa-fab", ".hero"].find((s) => a.closest(s))?.replace(".", "") ?? "body";
  const onLink = (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || (e.type === "auxclick" && e.button !== 1)) return;
    if (a.href.startsWith("tel:")) return void send("phone_click", { place: place(a) });
    if (!a.href.includes(WA) || "sent" in a.dataset) return;
    a.dataset.plain ??= a.href;
    a.href = tag(a.dataset.plain, true);
    send("whatsapp_click", { place: place(a) });
  };
  addEventListener("click", onLink, true);
  addEventListener("auxclick", onLink, true);
  if (!/^GTM-[A-Z0-9]+$/.test(gtm)) return;
  const start = () => {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    document.head.append(Object.assign(document.createElement("script"), { async: true, src: `https://www.googletagmanager.com/gtm.js?id=${gtm}` }));
  };
  const ask = () => {
    document.querySelector(".consent")?.remove();
    const box = Object.assign(document.createElement("section"), { className: "consent" });
    box.setAttribute("aria-label", "Measurement tools");
    box.innerHTML = '<p>Do you agree to measurement tools that tell us what helps you and how you got here? <a href="privacy.html">Details</a></p><div><button type="button" value="yes">I agree</button><button type="button" value="no">I don\'t agree</button></div>';
    box.addEventListener("click", (e) => {
      const v = e.target.closest("button")?.value;
      if (!v) return;
      const before = get(ASK);
      set(ASK, v);
      box.remove();
      if (v === "yes" && before !== "yes") start();
      if (v === "no" && before === "yes") location.reload(); 
    });
    document.body.append(box);
    return box;
  };
  const choice = get(ASK);
  if (choice === "yes") start();
  else if (choice !== "no") ask();
  document.getElementById("consentAgain")?.addEventListener("click", () => ask().querySelector("button").focus());
})();
