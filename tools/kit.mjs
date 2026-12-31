// صفحة معاينة المكوّنات components.html: كل مكوّن مرة واحدة، ومعه الـHTML الذي يخرجه. يكتبها tools/build.mjs
import { articles } from "./articles.mjs";
import { articleCard } from "./blog.mjs";
import { accordion, bookButton, card, crumbs, cta, definitions, field, lineButton, metaLine, packageCard, phoneButton, plainHero, proof, quotes, steps, storeCard, toc, waButton, waLine } from "./components.mjs";
import { faqs, stations, testimonials, values } from "./content.mjs";
import { pager } from "./paginate.mjs";
import { serviceCard, store } from "./sections.mjs";
import { shops } from "./works.mjs";

const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const list = (layout, item) => `<ul class="tiles tiles-${layout}">\n${card(item)}\n</ul>`;
const service = serviceCard("seo");
const article = articles[0];

const items = [
  ["bookButton, waLine, waButton, lineButton, phoneButton", "الأزرار", "الحجز هو الزر الرئيسي، وبجانبه واتساب.", `<div class="acts">${bookButton()}${waLine()}${waButton("ابدأ معنا", { message: "مرحبًا صهيل" })}${lineButton("كل المقالات", "blog.html")}${phoneButton()}</div>`],
  ["card", "الكارت: خدمة", "shape = arch. الحاوية tiles-4.", list("4", service)],
  ["card", "الكارت: مقال", "نفس المكوّن بـ shape = cover ومعه meta. الحاوية tiles-posts.", list("posts", articleCard(article))],
  ["card", "الكارت: صف", "نفس المكوّن داخل tiles-rows.", list("rows", service)],
  ["storeCard", "كارت المتجر", "في صفحة النتائج داخل shops، وفي عارض الرئيسية داخل panels.", `<div class="shops">${storeCard(store(shops[0]))}</div>`],
  ["packageCard", "الباقة", "صفحة الباقات. from فارغ يعني أن السعر بعد الاجتماع.", `<ul class="packs-list">${packageCard({ id: "growth", name: "باقة النمو", fit: "متجر يبيع الآن، ويريد مبيعات أكثر.", services: [{ href: "service-ads.html", name: "إدارة الحملات الإعلانية" }], from: null, per: "شهريًا" })}</ul>`],
  ["definitions", "عنوان وشرح", "القيم، وتفاصيل الخدمة، وقراءة الأرقام.", definitions(values, "rows")],
  ["quotes", "آراء العملاء", "الرئيسية والنتائج.", quotes(testimonials)],
  ["accordion", "الأسئلة", "الرئيسية وصفحة الأسئلة. id فريد لكل قائمة.", accordion({ id: "kitFaq", open: true, items: faqs[0][1].slice(0, 2).map(([question, answer]) => ({ question, answer })) })],
  ["steps", "الخطوات", "محطات الشراكة المختصرة في الرئيسية.", `<div class="oval">${steps(stations.slice(0, 3).map(([name, text]) => ({ name, text })))}</div>`],
  ["field", "حقل نموذج", "الحجز والتواصل. رسالة الخطأ مخفية حتى تلزم.", `<div class="ask-form">${field({ id: "kit-name", label: "اسمك", error: "اكتب اسمك لنعرف من نخاطب.", input: { type: "text", autocomplete: "name", required: true } })}</div>`],
  ["metaLine", "بيانات المقال", "القسم والتاريخ ووقت القراءة.", metaLine(["الإعلان", '<time datetime="2026-12-31">31 ديسمبر 2026</time>', "دقيقتا قراءة"])],
  ["crumbs", "مسار الصفحة", "الخدمة والمقال.", crumbs([{ href: "index.html", name: "الرئيسية" }, { href: "blog.html", name: "المقالات" }])],
  ["pager", "الترقيم", "المقالات والنتائج.", pager("blog.html", 1, 2, "صفحات المقالات")],
  ["toc", "الفهرس", "المقال وسياسة الخصوصية. يوضع داخل قسم فاتح.", `<div class="post">${toc("في هذا المقال", [{ id: "a", name: "العنوان الأول" }, { id: "b", name: "العنوان الثاني" }])}</div>`],
  ["plainHero", "هيرو بسيط", "المدونة وصفحات الترقيم والخصوصية.", plainHero("عنوان الصفحة", "سطر يشرحها.").trim()],
  ["proof", "رقم واحد كبير", "من نحن وصفحات الخدمات.", proof({ title: "من نتائج عملائنا", text: "شرح الرقم ومصدره.", value: shops[0][3], button: lineButton("شاهد النتائج", "results.html") }).trim()],
  ["cta", "قسم البوابة", "آخر كل صفحة.", cta({ title: "البوابة مفتوحة", text: "سطر اختياري.", buttons: [waButton("تواصل على واتساب"), phoneButton()] }).trim()],
];

export const kit = ({ links, homeCss, pagesCss }) => `<!doctype html>
<!-- صفحة مولّدة للمطورين، وليست من صفحات الموقع: عدّل في tools/ ثم شغّل node tools/build.mjs -->
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <title>مكوّنات صهيل</title>
    ${links}
    <link rel="stylesheet" href="${homeCss}" />
    <link rel="stylesheet" href="${pagesCss}" />
    <style>
      .kit { max-width: 1180px; margin-inline: auto; padding: 40px 20px; }
      .kit-item { padding-block: 40px; border-top: 1px solid var(--line); }
      .kit-item > .kit-view { margin-block: 20px; }
      .kit code { color: var(--gold); }
      .kit pre { max-height: 320px; overflow: auto; margin: 0; padding: 18px; border-radius: 8px; background: #04150f; color: #d5d3c0; font-size: 14px; direction: ltr; text-align: left; white-space: pre-wrap; }
      .kit summary { cursor: pointer; min-height: 44px; }
    </style>
  </head>
  <body class="home-1 inner">
    <main class="kit">
      <h1>مكوّنات صهيل</h1>
      <p>كل شكل متكرر في الموقع معروض هنا مرة واحدة. الحقول وأماكن الاستخدام في docs/COMPONENTS.md</p>
${items
  .map(
    ([name, title, note, html]) => `      <div class="kit-item">
        <h2>${title} <code dir="ltr">${name}</code></h2>
        <p>${note}</p>
        <div class="kit-view">
${html}
        </div>
        <details><summary>HTML</summary><pre>${esc(html)}</pre></details>
      </div>`,
  )
  .join("\n")}
    </main>
    <script src="js/bootstrap.bundle.min.js"></script>
  </body>
</html>
`;
