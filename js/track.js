// مصدر الزائر وأحداث التواصل، في كل الصفحات. الشرح وروابط الحملات في docs/TRACKING.md
// لا اسم ولا رقم جوال في أي حدث. ولا تُحمّل أداة قياس خارجية قبل موافقة الزائر
(() => {
  const { page = "", gtm = "" } = document.currentScript.dataset;
  const KEY = "saheel-source";
  const ASK = "saheel-consent";
  const DAYS = 30;
  const WA = "wa.me/966565362089";
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  /* ---------- من أين جاء ---------- */
  const NAMES = {
    google: "جوجل", bing: "بينج", snapchat: "سناب شات", tiktok: "تيك توك", instagram: "إنستغرام", facebook: "فيسبوك", meta: "ميتا",
    x: "إكس", linkedin: "لينكد إن", youtube: "يوتيوب", whatsapp: "واتساب", salla: "سلة", zid: "زد", ai: "مساعد ذكاء اصطناعي", email: "البريد", referral: "ترشيح", outreach: "تواصل من الفريق",
  };
  const ALIAS = { snap: "snapchat", sc: "snapchat", ig: "instagram", insta: "instagram", fb: "facebook", twitter: "x", tt: "tiktok", wa: "whatsapp", yt: "youtube" };
  const HOSTS = [
    [/(^|\.)google\.(com|[a-z]{2}|com?\.[a-z]{2})$/, "google"], [/(^|\.)bing\.com$/, "bing"], [/(^|\.)snapchat\.com$/, "snapchat"], [/(^|\.)tiktok\.com$/, "tiktok"],
    [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)facebook\.com$/, "facebook"], [/(^|\.)(x|twitter)\.com$|^t\.co$/, "x"], [/(^|\.)(linkedin\.com|lnkd\.in)$/, "linkedin"],
    [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"], [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp"], [/(^|\.)salla\.(sa|com|partners)$/, "salla"], [/(^|\.)zid\.sa$/, "zid"],
    [/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|copilot\.microsoft\.com)$/, "ai"],
  ];
  const CLICKS = [["gclid", "google", "ad"], ["gbraid", "google", "ad"], ["wbraid", "google", "ad"], ["ScCid", "snapchat", "ad"], ["ttclid", "tiktok", "ad"], ["twclid", "x", "ad"], ["srsltid", "google", "shopping"]];
  // قيمة الرابط تصل إلى رسالة العميل، فلا يُقبل منها إلا حروف وأرقام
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
    // fbclid يأتي مع الإعلان والمنشور معًا، فلا نعدّه إعلانًا
    return q.has("fbclid") ? { source: "meta", medium: "link", campaign } : null;
  };

  // آخر مصدر معروف يبقى 30 يومًا. الزيارة المباشرة لا تمحوه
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
  const label = from ? `${{ ad: "إعلان ", search: "بحث " }[from.medium] ?? ""}${name}${from.medium === "shopping" ? " للتسوق" : ""}${from.campaign ? ` (${from.campaign})` : ""}` : "";
  const data = { source: from?.source ?? "direct", medium: from?.medium ?? "", campaign: from?.campaign ?? "", landing: from?.landing ?? "" };

  /* ---------- رسالة واتساب ---------- */
  const MARK = "وصلت من: ";
  const tag = (href, first) => {
    const u = new URL(href);
    const text = u.searchParams.get("text") ?? "";
    if (text.includes(MARK) || (!first && !label)) return href;
    const lines = first
      ? [`(صفحة ${page || "الموقع"}${label ? `، ${MARK}${label}` : ""})`, text || "مرحبًا صهيل، عندي سؤال: "]
      : [text, MARK + label];
    return `${u.origin}${u.pathname}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  /* ---------- الأحداث ---------- */
  window.dataLayer = window.dataLayer || [];
  const send = (event, more = {}) => window.dataLayer.push({ event, page_label: page, lead_source: data.source, lead_medium: data.medium, lead_campaign: data.campaign, ...more });
  window.saheelTrack = { data, tag, send };

  const place = (a) => [".gate", "header", "footer", ".wa-fab", ".hero"].find((s) => a.closest(s))?.replace(".", "") ?? "body";
  const onLink = (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || (e.type === "auxclick" && e.button !== 1)) return;
    if (a.href.startsWith("tel:")) return void send("phone_click", { place: place(a) });
    // رابط رسالة جهّزها نموذج عُدّ مع النموذج
    if (!a.href.includes(WA) || "sent" in a.dataset) return;
    a.dataset.plain ??= a.href;
    a.href = tag(a.dataset.plain, true);
    send("whatsapp_click", { place: place(a) });
  };
  addEventListener("click", onLink, true);
  addEventListener("auxclick", onLink, true);

  /* ---------- أداة القياس: بعد الموافقة فقط، وبعد إضافة المعرّف في tools/track.mjs ---------- */
  if (!/^GTM-[A-Z0-9]+$/.test(gtm)) return;
  const start = () => {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    document.head.append(Object.assign(document.createElement("script"), { async: true, src: `https://www.googletagmanager.com/gtm.js?id=${gtm}` }));
  };
  const ask = () => {
    document.querySelector(".consent")?.remove();
    const box = Object.assign(document.createElement("section"), { className: "consent" });
    box.setAttribute("aria-label", "ملفات القياس");
    box.innerHTML = '<p>هل توافق على أدوات قياس تخبرنا بما يفيدك ومن أين وصلت؟ <a href="privacy.html">التفاصيل</a></p><div><button type="button" value="yes">أوافق</button><button type="button" value="no">لا أوافق</button></div>';
    box.addEventListener("click", (e) => {
      const v = e.target.closest("button")?.value;
      if (!v) return;
      const before = get(ASK);
      set(ASK, v);
      box.remove();
      if (v === "yes" && before !== "yes") start();
      if (v === "no" && before === "yes") location.reload(); // توقف الأداة المحمّلة
    });
    document.body.append(box);
    return box;
  };
  const choice = get(ASK);
  if (choice === "yes") start();
  else if (choice !== "no") ask();
  document.getElementById("consentAgain")?.addEventListener("click", () => ask().querySelector("button").focus());
})();
