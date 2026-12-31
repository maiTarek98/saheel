// كل ما يخص SEO في مكان واحد: عنوان البحث والوصف والمسار المستقبلي والبيانات المنظمة لكل صفحة
import { articles } from "./articles.mjs";
import { articleFile, groupOf, words } from "./blog.mjs";
import { pageCount, pageFile, pageItems, perPage } from "./paginate.mjs";
import { season, seasonYear } from "./season.mjs";
import { paths, services } from "./services.mjs";
import { calendarYear } from "./seasons.mjs";
import { calendarApproved, company, packagesApproved, platformsApproved, portfolioReady, storyFile, storyReady } from "./trust.mjs";
import { shops } from "./works.mjs";

export const site = {
  // الدومين النهائي بدون / في الآخر، مثل https://example.com
  // طالما هو فارغ فالنسخة معاينة: كل الصفحات noindex, nofollow
  // ولا تُكتب canonical ولا og:image ولا sitemap، لأنها تحتاج رابطًا كاملًا وصحيحًا
  url: (process.env.SITE_URL ?? "").replace(/\/+$/, ""),
  name: "صهيل",
  latin: "Saheel",
  legal: "صهيل للتسويق",
  phone: "+966565362089",
  // حسابات صهيل الفعلية فقط. لا تُضف روابط عامة هنا
  social: [],
};

// file: الملف الحالي، path: المسار في الموقع بعد الـbackend
const main = {
  "index.html": { path: "/", type: "WebPage", label: "الرئيسية", title: "صهيل | وكالة تسويق رقمي سعودية للهوية والإعلانات والمتاجر", desc: "صهيل وكالة تسويق وهوية رقمية سعودية. نجمع الهوية والمحتوى والحملات الإعلانية وتحسين محركات البحث والمتاجر الإلكترونية في خطة واحدة. اطلب استشارتك على واتساب." },
  "about.html": { path: "/about", type: "AboutPage", label: "من نحن", title: "من نحن: وكالة تسويق وهوية رقمية سعودية | صهيل", desc: "تعرّف على صهيل، وكالة تسويق وهوية رقمية سعودية تجمع قوة البيانات والإبداع والتقنية لتضع علامتك في المقدمة، من دون وعود غير قابلة للإثبات." },
  "services.html": { path: "/services", type: "CollectionPage", label: "خدماتنا", title: "خدمات التسويق الرقمي وتصميم المتاجر | صهيل", desc: "إحدى عشرة خدمة في أربعة مسارات: تحسين محركات البحث، الحملات الإعلانية، السوشيال ميديا، الهوية والتصميم، والمتاجر والتطبيقات. اختر ما يناسب هدفك." },
  "results.html": { path: "/results", type: "WebPage", label: "نتائجنا", title: "نتائج عملائنا: مبيعات وعائد إعلاني لمتاجر سلة | صهيل", desc: "أرقام أربعة متاجر نعمل معها على سلة: العائد الإعلاني والمبيعات والزيارات والطلبات من لوحات العملاء في 2025، مع شرح طريقة قراءة كل رقم." },
  "blog.html": { path: "/blog", type: "CollectionPage", label: "المقالات", title: "مقالات التسويق الرقمي والمتاجر الإلكترونية | صهيل", desc: "مقالات عملية لأصحاب المتاجر والمشاريع: الظهور في جوجل، وحساب العائد الإعلاني، ورفع المبيعات، وبناء الهوية، وخطط المحتوى. بلغة واضحة وأمثلة." },
  "journey.html": { path: "/journey", type: "WebPage", label: "رحلة الشراكة", title: "رحلة الشراكة: ست محطات للعمل معنا | صهيل", desc: "كيف نعمل معك من الاكتشاف والتخطيط إلى الإبداع والتنفيذ والقياس والتطوير، وما نحتاجه منك وما تخرج به في كل محطة." },
  "faq.html": { path: "/faq", type: "FAQPage", label: "الأسئلة الشائعة", title: "الأسئلة الشائعة عن خدمات التسويق | صهيل", desc: "إجابات مختصرة قبل أن نبدأ: كيف نبدأ العمل، وما الخدمة المناسبة لمشروعك، وهل نعمل مع متاجر سلة، وكيف نقيس نتيجة الحملات الإعلانية." },
  "contact.html": { path: "/contact", type: "ContactPage", label: "تواصل معنا", title: "تواصل معنا واطلب استشارة تسويقية | صهيل", desc: "احكِ لنا عن مشروعك أو متجرك واختر الخدمة التي تحتاجها، وتصلنا رسالتك على واتساب. أو اتصل بنا مباشرة على الرقم ‎+966565362089‎." },
  "portfolio.html": { path: "/portfolio", type: "CollectionPage", label: "أعمالنا", noindex: !portfolioReady, title: "أعمالنا: هوية بصرية وتصميم وموشن جرافيك | صهيل", desc: "نماذج من أعمال صهيل في الهوية البصرية وتصميم الجرافيك والموشن جرافيك لعلامات ومتاجر، مع اسم كل عميل وسطر عن العمل. اختر النوع الذي يهمك." },
  "packages.html": { path: "/packages", type: "WebPage", label: "الباقات", noindex: !packagesApproved, title: "باقات التسويق للمتاجر الإلكترونية | صهيل", desc: "ثلاث باقات تبدأ من هدفك: الانطلاقة لمشروع جديد، والنمو لمتجر يبيع الآن، والظهور في نتائج البحث. اختر الأقرب إلى وضعك ونعدّلها معك." },
  "book.html": { path: "/book", type: "WebPage", label: "احجز اجتماعك", title: "احجز اجتماعًا مع وكالة تسويق سعودية | صهيل", desc: "اختر اليوم والساعة بتوقيت الرياض، ونتحدث عن متجرك وهدفك في مكالمة هاتفية أو عبر Google Meet، ثم نحدد معك الخطوة المناسبة لمشروعك." },
  [season.file]: { path: "/ramadan", type: "WebPage", label: "تجهيز المتجر لرمضان", title: `تجهيز المتجر الإلكتروني لرمضان ${seasonYear}: خطة 5 أسابيع | صهيل`, desc: "خطة أسبوعية لتجهيز متجرك الإلكتروني قبل رمضان: العرض والمخزون، ثم المتجر والتصاميم، ثم تجربة الإعلانات والإطلاق، وما تراجعه حتى العيد." },
  "seasons.html": { path: "/seasons", type: "WebPage", label: "مواسم المتاجر", noindex: !calendarApproved, title: `مواسم المتاجر الإلكترونية في السعودية ${calendarYear} | صهيل`, desc: `تقويم مواسم التسوق في السعودية ${calendarYear}: رمضان والعيدان ويوم التأسيس والعودة إلى المدارس واليوم الوطني وتخفيضات نوفمبر، ومتى تبدأ تجهيز متجرك لكل موسم.` },
  "store-check.html": { path: "/store-check", type: "WebPage", label: "فحص المتجر", title: "فحص متجر إلكتروني مجاني بثلاث ملاحظات | صهيل", desc: "أرسل رابط متجرك الإلكتروني، ويتصفحه شخص من فريق صهيل على الجوال وحتى خطوات الدفع، ثم نرسل لك ثلاث ملاحظات محددة على واتساب مجانًا." },
  "salla-marketing.html": { path: "/salla-marketing", type: "WebPage", platform: "سلة", noindex: !platformsApproved.salla, label: "تسويق متاجر سلة", title: "تسويق متجر سلة: إعلانات وسيو وتتبع | صهيل", desc: "تسويق متجرك على سلة من الروابط والعناوين إلى الإعلان وتتبع الطلبات، مع وكالة تعمل مع أربعة متاجر على سلة وتعرض أرقامها." },
  "zid-marketing.html": { path: "/zid-marketing", type: "WebPage", platform: "زد", noindex: !platformsApproved.zid, label: "تسويق متاجر زد", title: "خدمات تسويق متاجر زد: ظهور وإعلانات | صهيل", desc: "ست نقاط تراجعها في إعدادات متجرك على زد، ثم خطة للظهور في جوجل والحملات الإعلانية وقياس الطلبات بأرقام تثق بها." },
  "roas-calculator.html": { path: "/tools/roas-calculator", type: "WebPage", tool: true, label: "حاسبة ROAS", title: "حاسبة ROAS مجانية: هل حملتك رابحة؟ | صهيل", desc: "احسب العائد على الإعلان ROAS ونقطة التعادل وربح حملتك بالريال من ثلاثة أرقام: تكلفة الإعلان والمبيعات وهامش الربح. مجانية وبلا تسجيل." },
  "booked.html": { path: "/book/done", type: "WebPage", label: "تفاصيل موعدك", noindex: true, title: "تفاصيل موعدك | صهيل", desc: "تفاصيل موعد اجتماعك مع صهيل وما تجهّزه قبله." },
  "privacy.html": { path: "/privacy", type: "WebPage", label: "سياسة الخصوصية", title: "سياسة الخصوصية وحماية البيانات | صهيل", desc: "ما البيانات التي تصل إلى صهيل حين تزور الموقع أو تتواصل معنا، وكيف نستخدمها ومدة حفظها، وحقوقك وفق نظام حماية البيانات الشخصية السعودي." },
  "404.html": { path: null, type: "WebPage", label: "الصفحة غير موجودة", noindex: true, title: "الصفحة غير موجودة | صهيل", desc: "هذه الصفحة غير موجودة. عُد إلى الرئيسية أو تصفّح خدمات صهيل." },
};

// عنوان البحث لكل خدمة بصياغة الناس في البحث، ويختلف عن H1 الظاهر. slug هو مسارها في الـbackend
const search = {
  seo: ["seo", "تحسين محركات البحث SEO للمتاجر والمواقع"],
  ads: ["ad-campaigns", "إدارة الحملات الإعلانية للمتاجر الإلكترونية"],
  social: ["social-media", "إدارة حسابات السوشيال ميديا وصناعة المحتوى"],
  branding: ["branding", "تصميم الهوية البصرية والبراندينج"],
  design: ["graphic-design", "تصميم جرافيك للسوشيال ميديا والإعلانات"],
  motion: ["motion-graphics", "تصميم فيديوهات موشن جرافيك إعلانية"],
  cro: ["conversion-rate", "تحسين معدل التحويل CRO للمتاجر الإلكترونية"],
  analytics: ["analytics", "تحليل وتتبع أداء المتاجر الإلكترونية"],
  stores: ["online-stores", "تصميم متاجر إلكترونية بهوية علامتك"],
  apps: ["custom-apps", "تصميم تطبيقات جوال حسب الطلب للمتاجر"],
  google: ["google-services", "خدمات جوجل للمتاجر: إعلانات وتحليلات وMerchant"],
};

export const seo = { ...main };
for (const [id, s] of Object.entries(services)) {
  const [slug, title] = search[id];
  seo[`service-${id}.html`] = {
    path: `/services/${slug}`, slug, service: id, type: "WebPage", label: s.name, title: `${title} | صهيل`,
    desc: `${s.line} نعمل على: ${s.work.map(([t]) => t).join("، ")}.`,
  };
}

// القصة غير المكتملة لا تُفهرس
for (const [slug, name, category, roas, , visits, orders] of shops)
  seo[storyFile(slug)] = {
    path: `/results/${slug}`, story: slug, type: "WebPage", label: `قصة ${name}`, noindex: !storyReady(slug), title: `قصة متجر ${name}: ${category} | صهيل`,
    desc: `كيف نعمل مع متجر ${name} على سلة، وماذا تعني أرقامه في 2025: عائد إعلاني ${roas}، و${orders} طلب من ${visits} زيارة.`,
  };

for (const a of articles)
  seo[articleFile(a)] = { path: `/blog/${a.slug}`, article: a, type: "WebPage", label: a.title, noindex: a.draft, title: `${a.seoTitle ?? a.title} | صهيل`, desc: a.desc };

// صفحات الترقيم: لكل صفحة عنوان ووصف وcanonical خاص بها، ولا تشير إلى الصفحة الأولى
const paged = (file, list, size, title, desc) => {
  for (let n = 2; n <= pageCount(list, size); n++)
    seo[pageFile(file, n)] = { path: `${seo[file].path}?page=${n}`, page: n, base: file, type: "CollectionPage", label: `الصفحة ${n}`, title: `${title}، الصفحة ${n} | صهيل`, desc: `الصفحة ${n} من ${desc}` };
};
paged("blog.html", articles, perPage.articles, "مقالات التسويق والمتاجر", "مقالات صهيل: إجابات عملية لأصحاب المتاجر عن البحث والإعلان والهوية والمحتوى وقياس الأداء.");
paged("results.html", shops, perPage.works, "نتائج عملائنا ومتاجرهم", "نتائج عملاء صهيل: العائد الإعلاني والمبيعات والزيارات والطلبات لمتاجر نعمل معها على سلة.");

const esc = (t) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
export const address = (file) => (file === "index.html" ? "/" : "/" + file);
const strip = (t) => t.replace(/<[^>]+>/g, "");

/* ---------- البيانات المنظمة: ما هو ظاهر في الصفحة فقط. لا تقييمات ولا عنوان ولا أسعار غير موجودة ---------- */
function graph(file, faqs) {
  const m = seo[file];
  const abs = (p) => (site.url ? site.url + p : undefined);
  const id = (h) => (site.url ? `${site.url}/#${h}` : `#${h}`);
  const page = {
    "@type": m.type, "@id": site.url ? abs(address(file)) + "#page" : "#page", url: abs(address(file)), name: strip(m.title), description: m.desc,
    inLanguage: "ar", isPartOf: { "@id": id("website") }, about: file === "index.html" || file === "about.html" ? { "@id": id("org") } : undefined,
  };
  const g = [
    {
      "@type": "Organization", "@id": id("org"), name: site.name, alternateName: site.latin, legalName: company.legal_name || undefined, vatID: company.vat || undefined, email: company.email || undefined, url: abs("/"),
      logo: abs("/images/og/logo.png"), telephone: site.phone, areaServed: { "@type": "Country", name: "المملكة العربية السعودية" },
      contactPoint: { "@type": "ContactPoint", contactType: "customer service", telephone: site.phone, availableLanguage: "ar" },
      sameAs: site.social.length ? site.social : undefined,
    },
    { "@type": "WebSite", "@id": id("website"), url: abs("/"), name: site.name, alternateName: site.latin, inLanguage: "ar", publisher: { "@id": id("org") } },
    page,
  ];
  if (m.type === "FAQPage")
    page.mainEntity = faqs.flatMap(([, l]) => l).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: strip(a) } }));
  if (file === "services.html")
    page.mainEntity = {
      "@type": "ItemList", itemListElement: paths.flatMap((p) => p.list).map((k, i) => ({ "@type": "ListItem", position: i + 1, name: services[k].name, url: abs(`/service-${k}.html`) })),
    };
  if ((m.base ?? file) === "blog.html")
    page.mainEntity = {
      "@type": "ItemList", itemListElement: pageItems(articles, perPage.articles, m.page ?? 1).map((a, i) => ({ "@type": "ListItem", position: ((m.page ?? 1) - 1) * perPage.articles + i + 1, name: a.title, url: abs("/" + articleFile(a)) })),
    };
  if (m.article) {
    const a = m.article;
    page.mainEntity = { "@id": page["@id"].replace("#page", "#article") };
    g.push({
      "@type": "BlogPosting", "@id": page["@id"].replace("#page", "#article"), headline: a.title, description: a.desc, image: [abs(ogImage(file)), abs(`/images/articles/${a.slug}.webp`)],
      datePublished: a.date, dateModified: a.updated ?? a.date, author: { "@id": id("org") }, publisher: { "@id": id("org") },
      mainEntityOfPage: { "@id": page["@id"] }, articleSection: groupOf(a).name, wordCount: words(a), inLanguage: "ar",
    });
  }
  if (m.platform) {
    page.mainEntity = { "@id": page["@id"].replace("#page", "#service") };
    g.push({ "@type": "Service", "@id": page["@id"].replace("#page", "#service"), name: m.label, serviceType: `تسويق المتاجر على منصة ${m.platform}`, description: m.desc, url: page.url, provider: { "@id": id("org") }, areaServed: { "@type": "Country", name: "المملكة العربية السعودية" } });
  }
  if (m.tool) {
    page.mainEntity = { "@id": page["@id"].replace("#page", "#tool") };
    g.push({ "@type": "WebApplication", "@id": page["@id"].replace("#page", "#tool"), name: m.label, description: m.desc, url: page.url, applicationCategory: "BusinessApplication", operatingSystem: "Any", browserRequirements: "JavaScript", isAccessibleForFree: true, inLanguage: "ar", provider: { "@id": id("org") } });
  }
  if (m.service) {
    const s = services[m.service];
    page.mainEntity = { "@id": page["@id"].replace("#page", "#service") };
    g.push({
      "@type": "Service", "@id": page["@id"].replace("#page", "#service"), name: s.name, serviceType: s.name, description: s.line, url: page.url,
      provider: { "@id": id("org") }, areaServed: { "@type": "Country", name: "المملكة العربية السعودية" },
      category: paths.find((p) => p.list.includes(m.service)).name,
    });
  }
  // مسار التنقل يحتاج روابط كاملة
  if (site.url && file !== "index.html" && !m.noindex) {
    const trail = [["الرئيسية", "/"], ...(m.service ? [["خدماتنا", "/services.html"]] : []), ...(m.article ? [["المقالات", "/blog.html"]] : []), ...(m.story ? [["نتائجنا", "/results.html"]] : []), ...(m.base ? [[seo[m.base].label, "/" + m.base]] : []), [m.label, address(file)]];
    g.push({ "@type": "BreadcrumbList", itemListElement: trail.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(p) })) });
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": g }).replace(/</g, "\\u003c");
}

export const ogImage = (file) => `/images/og/${seo[file].article ? "article-" + seo[file].article.slug : (seo[file].service ?? "saheel")}.jpg`;

export function head(file, faqs) {
  const m = seo[file];
  const t = esc(m.title);
  const d = esc(m.desc);
  const og = site.url && !m.noindex;
  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<meta name="robots" content="${m.noindex ? "noindex" : site.url ? "index, follow, max-image-preview:large" : "noindex, nofollow"}" />`,
    og && `<link rel="canonical" href="${site.url + address(file)}" />`,
    `<meta property="og:type" content="${m.article ? "article" : "website"}" />`,
    m.article && `<meta property="article:published_time" content="${m.article.date}" />`,
    m.article && `<meta property="article:modified_time" content="${m.article.updated ?? m.article.date}" />`,
    m.article && `<meta property="article:section" content="${groupOf(m.article).name}" />`,
    ...(og ? [["ar", ""], ["en", "/en"], ["x-default", ""]].map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${site.url + p + address(file)}" />`) : []),
    `<meta property="og:locale" content="ar_SA" />`,
    `<meta property="og:locale:alternate" content="en_US" />`,
    `<meta property="og:site_name" content="${site.name}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    og && `<meta property="og:url" content="${site.url + address(file)}" />`,
    og && `<meta property="og:image" content="${site.url + ogImage(file)}" />`,
    og && `<meta property="og:image:width" content="1200" />`,
    og && `<meta property="og:image:height" content="630" />`,
    og && `<meta property="og:image:alt" content="${esc(m.article ? m.label : m.service ? m.label + " من صهيل" : "صهيل، وكالة تسويق وهوية رقمية سعودية")}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="theme-color" content="#071c13" />`,
    !m.noindex && `<script type="application/ld+json">${graph(file, faqs)}</script>`,
  ].filter(Boolean).join("\n    ");
}
