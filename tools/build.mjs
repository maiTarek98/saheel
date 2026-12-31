// يبني الصفحات الداخلية:  node tools/build.mjs
// الهيدر والفوتر وزر واتساب تؤخذ من index.html نفسها، فأي تعديل عليها هناك يصل إلى كل الصفحات بعد إعادة البناء.
// العناوين والوصف والبيانات المنظمة وخريطة الموقع من tools/seo.mjs. قبل النشر:  SITE_URL=https://الدومين node tools/build.mjs
// محتوى الخدمات في tools/services.mjs، ومحتوى بقية الصفحات في tools/pages.mjs
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { booking } from "./booking.mjs";
import { check } from "./check.mjs";
import { articles } from "./articles.mjs";
import { articleCard, articleFile, coverFile, groupOf, minutes, toHtml } from "./blog.mjs";
import { faqs, stations, testimonials, values } from "./content.mjs";
import { kit } from "./kit.mjs";
import { pages } from "./pages.mjs";
import { perPage } from "./paginate.mjs";
import { homeParts } from "./sections.mjs";
import { address, head, ogImage, seo, site } from "./seo.mjs";
import { paths, services } from "./services.mjs";
import { company, packages, packagesApproved, stories } from "./trust.mjs";
import { season, seasonPlan } from "./season.mjs";
import { shops } from "./works.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const raw = readFileSync(root + "index.html", "utf8");
const parts = homeParts(articles.slice(0, 3).map((a) => articleCard(a)));
let home = raw
  .replace(/\r\n/g, "\n")
  .replace(/(<!-- seo:start[^\n]*\n)[\s\S]*?( *<!-- seo:end -->)/, (_, a, b) => `${a}    ${head("index.html", faqs)}\n${b}`);
for (const [name, html] of Object.entries(parts)) {
  const spot = new RegExp(`( *<!-- part:${name} -->\\n)[\\s\\S]*?( *<!-- /part -->)`);
  if (!spot.test(home)) throw new Error(`لم أجد part:${name} في index.html`);
  home = home.replace(spot, (_, a, b) => `${a}${html}\n${b}`);
}
writeFileSync(root + "index.html", raw.includes("\r\n") ? home.replace(/\n/g, "\r\n") : home);
const cut = (from, to) => {
  const a = home.indexOf(from);
  const b = home.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error(`لم أجد ${from} في index.html`);
  return home.slice(a, b + to.length);
};
const outside = (html) =>
  html
    .replace(/href="#top"(?! class="to-top")/g, 'href="index.html"')
    .replace(/href="#(?!top)([\w-]+)"/g, 'href="index.html#$1"');

const clean = (html) => html.replace(/ *<!-- (?:part:[\w-]+|\/part) -->\n/g, "");
const header = outside(clean(cut("<header>", "</header>")));
const footer = outside(clean(cut('<footer class="site-foot">', "</footer>")));
const fab = cut('<a class="wa-fab"', "</a>");
const skip = cut('<a class="skip"', "</a>");
const up = cut('<button class="to-up"', "</button>");
const links = cut('<link rel="icon"', "css/base.css\" />");
const homeCss = home.match(/css\/home-1\.css[^"]*/)[0];
const pagesCss = "css/pages.css?v=15";
const mainJs = home.match(/js\/main\.js[^"]*/)[0];

for (const p of pages) {
  const here = (html) =>
    html
      .replaceAll('-link here" href="index.html" aria-current="page"', '-link" href="index.html"')
      .replaceAll(`<li><a href="${p.file}">`, `<li><a href="${p.file}" aria-current="page">`)
      .replace(`<a class="gate-link" href="${p.nav}">`, `<a class="gate-link here" href="${p.nav}"${p.nav === p.file ? ' aria-current="page"' : ""}>`)
      .replace(`<a class="nav-link" href="${p.nav}">`, `<a class="nav-link here" href="${p.nav}"${p.nav === p.file ? ' aria-current="page"' : ""}>`);
  const out = `<!doctype html>
<!-- صفحة مولّدة: عدّل في tools/ ثم شغّل node tools/build.mjs -->
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    ${head(p.file, faqs)}
    ${links}
    <link rel="stylesheet" href="${homeCss}" />
    <link rel="stylesheet" href="${pagesCss}" />
  </head>
  <body class="home-1 inner ${p.cls}">
    ${skip}
    ${here(header)}

    <main id="top">
      <span id="main-start" tabindex="-1"></span>
${p.body.trim()}
    </main>

    ${footer}

    ${fab}
    ${up}

    <script src="js/bootstrap.bundle.min.js"></script>
    <script src="js/lenis.min.js"></script>
    <script src="js/smooth.js"></script>
    <script src="js/anime.umd.min.js"></script>
    <script src="${mainJs}"></script>
    <script src="js/pages.js?v=7"></script>${p.js ? `\n    <script src="${p.js}"></script>` : ""}
  </body>
</html>
`;
  writeFileSync(root + p.file, out);
}

/* ---------- معاينة المكوّنات للمطورين، ليست من صفحات الموقع ---------- */
writeFileSync(root + "components.html", kit({ links, homeCss, pagesCss }));

/* ---------- robots وخريطة الموقع ---------- */
const open = Object.entries(seo).filter(([, m]) => !m.noindex);
writeFileSync(root + "robots.txt", `User-agent: *\nAllow: /\n${site.url ? `\nSitemap: ${site.url}/sitemap.xml\n` : ""}`);
if (site.url)
  writeFileSync(root + "sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${open.map(([f, m]) => `  <url><loc>${site.url}${address(f)}</loc>${m.article ? `<lastmod>${m.article.updated ?? m.article.date}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
else rmSync(root + "sitemap.xml", { force: true });

/* ---------- بيانات جاهزة للـbackend (seed) ---------- */
mkdirSync(root + "data", { recursive: true });
const data = {
  site: { name: site.name, name_en: site.latin, phone: site.phone, social: site.social },
  per_page: perPage,
  pages: Object.entries(seo).filter(([, m]) => m.path && !m.article && !m.page).map(([f, m]) => ({ path: m.path, static_file: f, label: m.label, seo_title: m.title, seo_description: m.desc, og_image: ogImage(f), schema_type: m.type })),
  service_groups: paths.map((g, i) => ({ key: g.id, name: g.name, goal: g.goal, sort: i + 1 })),
  services: paths.flatMap((g) => g.list.map((id) => [g, id])).map(([g, id], i) => {
    const s = services[id];
    const m = seo[`service-${id}.html`];
    return { slug: m.slug, group: g.id, sort: i + 1, name: s.name, summary: s.line, image: `images/services/${id}.webp`, work: s.work.map(([title, text]) => ({ title, text })), signs: s.when, seo_title: m.title, seo_description: m.desc, og_image: ogImage(`service-${id}.html`) };
  }),
  articles: articles.map((a, i) => {
    const m = seo[articleFile(a)];
    const body = toHtml(a.body).html.replace(/href="([\w-]+\.html)"/g, (_, f) => `href="${seo[f].path}"`);
    return { slug: a.slug, group: groupOf(a).id, service: seo[`service-${a.service}.html`].slug, sort: i + 1, title: a.title, excerpt: a.lead, takeaways: a.short, body_html: body, image: coverFile(a), reading_minutes: minutes(a), published_at: a.date, updated_at: a.updated ?? a.date, seo_title: m.title, seo_description: m.desc, og_image: ogImage(articleFile(a)) };
  }),
  results: shops.map(([slug, name, category, roas, sales, visits, orders]) => ({ slug, name, category, roas: parseFloat(roas), sales_sar: +sales.replace(/,/g, ""), visits: +visits.replace(/,/g, ""), orders: +orders.replace(/,/g, ""), year: 2025, image: `images/work/${slug}.webp`, story: { approved: stories[slug].approved, problem: stories[slug].problem, work: stories[slug].did.map(([id, text]) => ({ service: seo[`service-${id}.html`].slug, text })) } })),
  packages: packages.map((p, i) => ({ key: p.id, sort: i + 1, name: p.name, fit: p.fit, services: p.services.map((id) => seo[`service-${id}.html`].slug), price_from_sar: p.from, price_per: p.per, approved: packagesApproved })),
  company,
  journey: stations.map(([name, text, need, outcome], i) => ({ sort: i + 1, name, text, need, outcome })),
  booking,
  store_check: check,
  season: { ...season, plan: seasonPlan },
  values,
  testimonials: testimonials.map((t, i) => ({ sort: i + 1, ...t })),
  faqs: faqs.flatMap(([group, l]) => l.map(([question, answer], i) => ({ group, sort: i + 1, question, answer }))),
  redirects: Object.entries(seo).filter(([, m]) => m.path).map(([f, m]) => ({ from: "/" + f, to: m.path, status: 301 })),
};
writeFileSync(root + "data/content.json", JSON.stringify(data, null, 2) + "\n");
console.log(`${pages.length} صفحة + الرئيسية`);
if (!site.url) console.log("تنبيه: الدومين غير محدد، فلم تُكتب canonical ولا og:image ولا sitemap.xml");
