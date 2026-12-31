// يحوّل بيانات الموقع إلى props للمكوّنات. هذا دور الـcontroller أو الـview model في الـbackend
import { accordion, bookButton, cards, cta, definitions, lineButton, linkList, menuGroup, socialLink, steps, storeCard, voices, waLine } from "./components.mjs";
import { checkLine } from "./check.mjs";
import { faqs, homeQuestions, social, stations, testimonials, values } from "./content.mjs";
import { season } from "./season.mjs";
import { paths, services } from "./services.mjs";
import { company, companyLabels, showPackages } from "./trust.mjs";
import { shops } from "./works.mjs";

export const serviceUrl = (id) => `service-${id}.html`;
export const serviceImage = (id, alt = "", first = false) => ({ src: `images/services/${id}.webp`, alt, width: 490, height: 508, first });
export const serviceCard = (id) => ({ href: serviceUrl(id), title: services[id].name, text: services[id].line, image: serviceImage(id) });
// base فارغ داخل صفحة الخدمات نفسها
export const pathCard = (p, { base = "services.html", tag, lazy } = {}) => ({ href: `${base}#${p.id}`, title: p.name, text: p.goal, image: { ...serviceImage(p.art), lazy }, tag });

export const store = ([slug, name, category, roas, sales, visits, orders]) => ({
  slug, name, category,
  image: { src: `images/work/${slug}.webp`, alt: `واجهة متجر ${name}`, width: 1184, height: 694 },
  stats: [
    { label: "العائد الإعلاني", value: roas, big: true },
    { label: "مبيعات المتجر", value: sales, unit: "ريال" },
    { label: "الزيارات", value: visits },
    { label: "الطلبات", value: orders },
  ],
});

const menu = (withImage) =>
  paths.map((p) => menuGroup({ href: `services.html#${p.id}`, name: p.name, image: withImage && serviceImage(p.art), links: p.list.map((id) => ({ href: serviceUrl(id), name: services[id].name })) })).join("\n");
// ترتيب الخدمات في رواق الرئيسية والفوتر
const order = ["seo", "ads", "social", "branding", "design", "motion", "cro", "analytics", "stores", "apps", "google"];
const allQuestions = faqs.flatMap(([, list]) => list);

// أجزاء index.html المولّدة: ما بين <!-- part:الاسم --> و <!-- /part -->
export const homeParts = (postCards) => ({
  mega: menu(true),
  "menu-services": menu(false),
  services: cards("slider", order.map(serviceCard), ' id="arcade" tabindex="0" aria-label="خدمات صهيل"'),
  values: definitions(values),
  "store-names": shops.map(([, name, category], i) => `<button type="button"${i ? "" : ' class="on" aria-current="true"'}><b>${name}</b><span>${category}</span></button>`).join("\n"),
  stores: shops.map((s, i) => storeCard({ ...store(s), on: !i })).join("\n"),
  steps: steps(stations.map(([name, text]) => ({ name, text }))),
  voices: voices({ id: "voices", title: "من جرّب، حكى", text: "وصلنا صوتهم على واتساب", items: testimonials, button: bookButton("ابدأ قصتك معنا", { ink: true }) }).trim(),
  posts: cards("posts", postCards),
  faq: accordion({ id: "faqList", open: true, items: homeQuestions.map((q) => {
    const found = allQuestions.find(([question]) => question === q);
    if (!found) throw new Error(`سؤال الرئيسية غير موجود في faqs: ${q}`);
    return { question: found[0], answer: found[1] };
  }) }),
  cta: cta({ id: "contact", title: "البوابة مفتوحة، ومشروعك أول الداخلين", buttons: [bookButton(), checkLine, waLine()] }).trim(),
  "nav-book": bookButton("احجز اجتماعك", { cls: "btn-nav" }),
  "menu-book": bookButton(),
  "hero-book": bookButton(),
  "hero-season": season.active ? `<p class="hero-season" data-ends="${season.start}"><a href="${season.file}">رمضان يقترب، جهّز متجرك له<i class="bi bi-arrow-left" aria-hidden="true"></i></a></p>` : "",
  "footer-season": season.active ? `<li data-ends="${season.start}"><a href="${season.file}">تجهيز رمضان</a></li>` : "",
  "about-book": bookButton("احكِ لنا عن مشروعك"),
  "results-book": bookButton("ابدأ مشروعك معنا"),
  "results-book-2": bookButton("ابدأ مشروعك معنا"),
  "journey-book": bookButton("ابدأ المحطة الأولى"),
  "footer-book": bookButton(),
  "footer-packages": showPackages ? '<li><a href="packages.html">الباقات</a></li>' : "",
  "footer-hours": `<p class="foot-hours">الاجتماعات: ${company.hours}</p>`,
  "footer-legal": ["cr", "vat"].filter((k) => company[k]).map((k) => `<p>${companyLabels[k]}: <bdi dir="ltr">${company[k]}</bdi></p>`).join("\n"),
  "menu-social": social.map(socialLink).join(""),
  "footer-social": social.map((x) => `<li>${socialLink(x)}</li>`).join("\n"),
  "footer-services": linkList(order.map((id) => ({ href: serviceUrl(id), name: services[id].name }))),
});
