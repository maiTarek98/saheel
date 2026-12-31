// ما نفحصه في المتجر، ونص كل ملاحظة. لا نكتب ملاحظة إلا ومعها ما رأيناه
import { services } from "../services.mjs";

// يعمل داخل صفحة المتجر: قراءة فقط
export const probe = function () {
  const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
  const meta = (n) => clean(document.querySelector(`meta[name="${n}" i],meta[property="${n}" i]`)?.content);
  const kinds = [];
  let product = null;
  const walk = (x) => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== "object") return;
    const t = [x["@type"]].flat().filter(Boolean).map(String);
    kinds.push(...t);
    if (t.some((k) => /^Product(Group)?$/.test(k))) product = { price: JSON.stringify(x.offers ?? x.hasVariant ?? "").includes("rice"), rating: Boolean(x.aggregateRating) };
    Object.values(x).forEach(walk);
  };
  let brokenJson = 0;
  document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => { try { walk(JSON.parse(s.textContent)); } catch { brokenJson++; } });
  const shown = (e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== "hidden" && c.display !== "none"; };
  const images = [...document.images].filter((i) => shown(i) && i.getBoundingClientRect().width >= 60);
  const links = [...document.querySelectorAll("a[href]")].map((a) => ({ href: a.href, text: clean(a.textContent || a.getAttribute("aria-label")).slice(0, 80) }));
  const buy = [...document.querySelectorAll("button,salla-button,salla-add-product-button,a,input[type=submit]")].find((b) => shown(b) && /[أا]ضف (إلى |الى |ل)(ال|ل)?سل|[إا]ضافة (إلى |الى |ل)(ال|ل)?سل|اشتر[ِي]? ال[آا]ن|add to (cart|bag)|buy now/i.test(clean(b.textContent || b.value)));
  return {
    url: location.href, title: clean(document.title), description: meta("description"), robots: meta("robots"), ogImage: meta("og:image"), generator: meta("generator"),
    canonical: document.querySelector('link[rel="canonical"]')?.href ?? "", lang: document.documentElement.lang, viewport: meta("viewport"),
    h1: [...document.querySelectorAll("h1")].map((h) => clean(h.textContent)).filter(Boolean),
    images: images.length, noAlt: images.filter((i) => !clean(i.alt)).length, broken: images.filter((i) => i.complete && !i.naturalWidth && i.getAttribute("src")).length,
    overflow: document.documentElement.scrollWidth - screen.width, kinds: [...new Set(kinds)], product, brokenJson, links,
    buy: buy ? Math.round(buy.getBoundingClientRect().top) : null, height: innerHeight,
    text: clean(document.body?.innerText).slice(0, 60000), html: document.documentElement.outerHTML.slice(0, 400000),
  };
}.toString();

const TOOLS = [
  ["ga4", "Google Analytics", /[?&]id=(G-[A-Z0-9]+)|[?&]tid=(G-[A-Z0-9]+)/], ["gtm", "Google Tag Manager", /gtm\.js\?id=(GTM-[A-Z0-9]+)/], ["gads", "إعلانات Google", /[?&]id=(AW-\d+)/],
  ["meta", "بكسل Meta", /connect\.facebook\.net\/signals\/config\/(\d+)|facebook\.com\/tr\/?\?.*?id=(\d+)|(connect\.facebook\.net)/], ["snap", "بكسل سناب", /sc-static\.net\/scevent|tr\.snapchat\.com/],
  ["tiktok", "بكسل تيك توك", /analytics\.tiktok\.com\/i18n\/pixel\/events\.js\?.*?sdkid=([A-Z0-9]+)|analytics\.tiktok\.com/], ["x", "بكسل إكس", /static\.ads-twitter\.com/], ["clarity", "Clarity", /clarity\.ms\/tag\/(\w+)/],
];
export const findTools = (urls) => TOOLS.map(([id, name, re]) => {
  const hits = urls.map((u) => u.match(re)).filter(Boolean);
  return { id, name, on: hits.length > 0, ids: [...new Set(hits.map((h) => h.slice(1).find(Boolean)).filter((x) => x && !x.includes(".")))] };
}).filter((t) => t.on);

export const platformOf = (page, urls) => {
  const all = page.html + urls.join(" ");
  if (/cdn\.salla\.(sa|network)|salla\.(sa|network)\/themes/i.test(all)) return "سلة";
  if (/(media|cdn|assets)[\w-]*\.zid\.(store|sa)|\.zid\.store/i.test(all)) return "زد";
  if (/cdn\.shopify\.com/i.test(all)) return "Shopify";
  if (/woocommerce/i.test(all)) return "WooCommerce";
  return "غير معروفة";
};
const blocked = /just a moment|attention required|access denied|are you a robot|verify you are human|checking your browser/i;
export const isBlocked = (v) => [401, 403, 429, 503].includes(v.status) || blocked.test(v.page?.title ?? "");
// رابط منتج من المتجر نفسه
export const productLink = (page) => {
  const here = new URL(page.url);
  return page.links.map((l) => l.href).find((h) => {
    try { const u = new URL(h); return u.hostname === here.hostname && (/\/p\d{4,}\/?$/.test(u.pathname) || /\/products?\/[^/]+\/?$/.test(u.pathname)); } catch { return false; }
  });
};
// مجموعة * في robots.txt
export const robotsRules = (text) => {
  let on = false, listing = false;
  const off = [];
  const maps = [];
  for (const raw of text.split(/\r?\n/)) {
    const [, key, value] = raw.replace(/#.*/, "").match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/) ?? [];
    if (!key) continue;
    const k = key.toLowerCase();
    if (k === "sitemap") maps.push(value);
    else if (k === "user-agent") { if (!listing) on = false; listing = true; if (value === "*") on = true; }
    else { listing = false; if (on && value) off.push([k, value]); }
  }
  const disallow = off.filter(([k]) => k === "disallow").map(([, v]) => v);
  const allow = off.filter(([k]) => k === "allow").map(([, v]) => v);
  const fits = (rule, path) => new RegExp("^" + rule.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$")).test(path);
  const longest = (list, path) => Math.max(-1, ...list.filter((r) => fits(r, path)).map((r) => r.length));
  return { maps, blocks: (path) => longest(disallow, path) > longest(allow, path) };
};

const problems = { visits: ["seo", "google"], sales: ["cro", "stores"], ads: ["analytics", "ads"] };
/* الملاحظة: weight من 1 إلى 3، وsure = false تعني أن الأداة قد لا ترى كل شيء، فيتأكد شخص بنفسه
   say: الجملة التي تدخل مسودة الرد */
export const review = ({ home, product, tools, platform, robots, sitemap, problem }) => {
  const out = [];
  const add = (weight, service, title, saw, fix, say, sure = true) => out.push({ weight, service, serviceName: services[service].name, title, saw, fix, say, sure });
  const p = home.page;
  const secs = (home.lcp / 1000).toFixed(1);
  const mb = (home.bytes / 1048576).toFixed(1);

  /* الظهور */
  if (/noindex/i.test(p.robots)) add(3, "seo", "المتجر مخفي من نتائج البحث", `وسم robots في الرئيسية: ${p.robots}`, platform === "زد" ? "أوقف خيار إخفاء المتجر من صفحة تحسين محركات البحث في لوحة زد." : "أزل إعداد noindex من الرئيسية.", "متجرك مضبوط على عدم الظهور في نتائج البحث، وهذا يمنع العملاء من الوصول إليه من جوجل.");
  else if (robots?.blocks("/")) add(3, "seo", "ملف robots.txt يمنع محركات البحث", "الملف يمنع زيارة الرئيسية", "عدّل الملف ليسمح بالصفحات العامة.", "ملف robots.txt في متجرك يمنع محركات البحث من قراءة صفحاته.");
  // مشكلة تخفي المتجر كله تسبق أي شكوى أخرى
  if (out.length) out[0].first = true;
  if (sitemap === false) add(2, "seo", "لم نجد خريطة للموقع", "لا يوجد رابط لها في robots.txt، ولم تفتح على /sitemap.xml", "تأكد من رابط الخريطة في لوحة المتجر، ثم أرسله في Search Console.", "لم نجد خريطة موقع لمتجرك، وهي تساعد جوجل على اكتشاف منتجاتك.", false);
  if (!p.title) add(3, "seo", "الرئيسية بلا عنوان", "وسم title فارغ", "اكتب عنوانًا فيه ما تبيعه واسم المتجر.", "الصفحة الرئيسية بلا عنوان يظهر في جوجل.");
  else if (p.title.length < 20) add(2, "seo", "عنوان الرئيسية لا يذكر ما يبيعه المتجر", `العنوان الحالي: «${p.title}»`, "أضف نوع المنتجات مع اسم المتجر.", `عنوان متجرك في جوجل هو «${p.title}» فقط، ولا يوضح ما تبيعه لمن لا يعرفك.`, false);
  else if (p.title.length > 70) add(1, "seo", "عنوان الرئيسية طويل", `${p.title.length} حرفًا، وقد يُقص في نتائج البحث`, "ضع أهم الكلمات في أول 60 حرفًا.", "عنوان متجرك طويل وقد يُقص في نتائج البحث.");
  if (!p.description) add(2, "seo", "الرئيسية بلا وصف لنتائج البحث", "وسم description غير موجود أو فارغ", "اكتب وصفًا من جملتين: ماذا تبيع، ولماذا يشتري منك.", "الصفحة الرئيسية بلا وصف، فيختار جوجل نصًا من عنده.");
  else if (p.description.length < 50) add(1, "seo", "وصف الرئيسية قصير", `الوصف الحالي: «${p.description}»`, "أضف ما يميز المتجر والتوصيل.", "وصف متجرك في البحث قصير ولا يعطي سببًا للضغط عليه.");
  if (!p.h1.length) add(1, "seo", "لا يوجد عنوان رئيسي في الصفحة", "لم نجد h1 مكتوبًا", "أضف عنوانًا واحدًا يصف المتجر.", "الصفحة الرئيسية بلا عنوان رئيسي واضح لمحركات البحث.");
  if (p.images >= 5 && p.noAlt / p.images > 0.4) add(1, "seo", "صور كثيرة بلا نص بديل", `${p.noAlt} من ${p.images} صورة ظاهرة`, "اكتب اسم المنتج في النص البديل.", `${p.noAlt} من ${p.images} صورة في الرئيسية بلا نص بديل، فلا يفهمها جوجل.`);

  /* السرعة والشكل على الجوال */
  if (home.lcp > 4000) add(3, "cro", "الرئيسية بطيئة على الجوال", `ظهر المحتوى الأساسي بعد ${secs} ثانية، وحجم التحميل ${mb} م.ب، في محاكاة جوال على شبكة بطيئة`, "ابدأ بصور البنر: صغّر حجمها وقلل عددها، ثم راجع التطبيقات المضافة.", "الصفحة الرئيسية أخذت أكثر من 4 ثوانٍ حتى ظهر محتواها في تجربة جوال على شبكة بطيئة.", false);
  else if (home.lcp > 2500) add(1, "cro", "سرعة الرئيسية تحتاج تحسينًا", `ظهر المحتوى الأساسي بعد ${secs} ثانية في محاكاة شبكة بطيئة`, "صغّر صورة البنر الأولى.", "سرعة ظهور الصفحة الرئيسية على شبكة بطيئة يمكن تحسينها.", false);
  if (home.bytes > 5 * 1048576) add(2, "cro", "صفحة ثقيلة", `${mb} م.ب قبل أن ينزل الزائر في الصفحة`, "اضغط الصور والفيديو، وأوقف ما لا تستخدمه من تطبيقات.", `الصفحة الرئيسية تحمّل ${mb} ميجابايت، وهذا كثير على باقات الجوال.`);
  if (p.overflow > 4) add(2, "cro", "الصفحة تتحرك يمينًا ويسارًا على الجوال", `المحتوى أعرض من الشاشة بمقدار ${p.overflow} بكسل`, "راجع البنرات والجداول على شاشة صغيرة.", "الصفحة الرئيسية أعرض من شاشة الجوال، فتتحرك يمينًا ويسارًا أثناء التصفح.", false);
  if (p.broken) add(2, "cro", "صور لا تظهر", `${p.broken} صورة في الرئيسية لم تفتح`, "أعد رفع الصور الناقصة.", `هناك ${p.broken === 1 ? "صورة لا تظهر" : `صور لا تظهر (${p.broken})`} في الرئيسية.`, false);

  /* صفحة المنتج */
  const q = product?.page;
  if (q) {
    if (!q.description) add(2, "seo", "صفحة المنتج بلا وصف لنتائج البحث", q.url, "اكتب وصفًا مختلفًا لكل منتج، وابدأ بالأكثر مبيعًا.", "صفحة المنتج التي راجعناها بلا وصف لنتائج البحث.");
    else if (q.description === p.description) add(2, "seo", "وصف المنتج مكرر من الرئيسية", `«${q.description.slice(0, 90)}»`, "اكتب وصفًا خاصًا بكل منتج.", "وصف المنتج في البحث هو نفسه وصف الرئيسية، فلا يعرف الباحث ما المنتج.");
    if (!q.product) add(2, "google", "بيانات المنتج لا تصل منظمة إلى جوجل", "لم نجد بيانات Product في الصفحة", "فعّل بيانات المنتج المنظمة من القالب أو المنصة.", "صفحة المنتج لا تعطي جوجل السعر والتوفر بشكل منظم، فلا يظهران في النتائج.");
    else if (!q.product.price) add(1, "google", "بيانات المنتج المنظمة بلا سعر", "بيانات Product موجودة بلا price", "أضف السعر والعملة والتوفر.", "بيانات المنتج التي يقرؤها جوجل ينقصها السعر.");
    if (q.buy === null) add(2, "cro", "لم نجد زر الشراء", "قد يكون المنتج نافدًا، أو اسم الزر مختلفًا", "افتح المنتج من جوالك وتأكد.", "لم يظهر لنا زر شراء واضح في صفحة المنتج.", false);
    else if (q.buy > q.height * 1.5) add(2, "cro", "زر الشراء بعيد عن أول الشاشة", `يبدأ بعد ${(q.buy / q.height).toFixed(1)} شاشة جوال`, "قرّب الزر من السعر، أو ثبّته أسفل الشاشة.", "زر الشراء في صفحة المنتج لا يظهر إلا بعد نزول طويل على الجوال.");
    if (!/شحن|توصيل|shipping|delivery/i.test(q.text)) add(2, "cro", "صفحة المنتج لا تذكر التوصيل", "لم نجد كلمة شحن أو توصيل في نص الصفحة", "اكتب المدة والتكلفة بجانب السعر.", "صفحة المنتج لا توضح مدة التوصيل أو تكلفته، وهذا أول ما يسأل عنه المشتري.", false);
  }

  /* القياس */
  const has = (id) => tools.some((t) => t.id === id);
  if (!has("ga4") && !has("gtm")) add(3, "analytics", "لم تظهر أداة تحليل للزيارات", "لم يُطلب Google Analytics ولا Tag Manager عند فتح المتجر", "اربط Google Analytics من لوحة المتجر، وتأكد أن الطلبات تُسجّل.", "لم تظهر لنا أداة تحليل مثل Google Analytics في متجرك، فيصعب معرفة من أين تأتي الطلبات.", false);
  if (!["gads", "meta", "snap", "tiktok", "x"].some(has)) add(problem === "ads" ? 3 : 2, "ads", "لم يظهر بكسل لأي منصة إعلانية", "لم يُطلب بكسل Meta أو سناب أو تيك توك أو إكس أو جوجل", "اسأل العميل أين يعلن، ثم اربط بكسل تلك المنصة.", "لم يظهر لنا بكسل لأي منصة إعلانية. وإذا كنت تعلن الآن، فالمنصة لا تعرف من اشترى.", false);
  for (const t of tools.filter((x) => ["ga4", "meta", "tiktok"].includes(x.id) && x.ids.length > 1)) add(1, "analytics", `${t.name}: أكثر من معرّف`, `${t.ids.join("، ")}. قد يكون أحدها للمنصة نفسها`, "تأكد من صاحب كل معرّف، ومن أن الطلب لا يُسجّل مرتين.", `يعمل في متجرك أكثر من معرّف في ${t.name}، ويجب التأكد أن الطلب لا يُحسب مرتين.`, false);

  /* الثقة */
  const all = p.text + " " + p.links.map((l) => l.text + " " + decodeURIComponent(l.href.replace(/%(?![0-9a-f]{2})/gi, ""))).join(" ");
  if (!/استرجاع|استبدال|إرجاع|ارجاع|return|refund/i.test(all)) add(2, "cro", "سياسة الاسترجاع غير ظاهرة", "لم نجد لها رابطًا أو ذكرًا في الرئيسية", "أضف رابطها في أسفل المتجر وفي صفحة المنتج.", "لم نجد سياسة الاستبدال والاسترجاع في الرئيسية، وغيابها يجعل المشتري الجديد يتردد.", false);
  if (!/wa\.me|whatsapp|tel:|mailto:|واتساب|اتصل بنا|تواصل معنا/i.test(all)) add(2, "cro", "لا توجد وسيلة تواصل واضحة", "لم نجد واتساب أو هاتفًا أو بريدًا في الرئيسية", "أضف واتساب أو رقمًا في أسفل المتجر.", "لم نجد طريقة تواصل واضحة في الرئيسية.", false);

  const lift = problems[problem] ?? [];
  const rank = (n) => (n.first ? 100 : 0) + n.weight * 10 + (n.sure ? 4 : 0) + (lift.includes(n.service) ? 8 : 0);
  return out.sort((a, b) => rank(b) - rank(a));
};
// أهم ثلاث ملاحظات، ولا تتكرر خدمة واحدة أكثر من مرتين
export const topThree = (notes) => {
  const top = [];
  for (const n of notes) if (top.length < 3 && top.filter((x) => x.service === n.service).length < 2) top.push(n);
  return top;
};
