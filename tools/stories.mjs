// صفحة قصة كل متجر وصفحة الباقات. البيانات في tools/trust.mjs
import { bookButton as book, cards, crumbs, cta, definitions, draftNote, image, lineButton as line, number, packageCard, stats, todo } from "./components.mjs";
import { checkLine } from "./check.mjs";
import { serviceUrl, store } from "./sections.mjs";
import { services } from "./services.mjs";
import { termsUrl } from "./terms.mjs";
import { packages, packagesApproved, shownPlatforms, shownStories, stories, storyFile, storyReady } from "./trust.mjs";

const n = (v) => Number(v.replace(/,/g, ""));

/* ---------- قصة المتجر ---------- */
const storyCard = ([slug, name, category]) => ({ href: storyFile(slug), title: name, text: category, shape: "shop", image: store([slug, name, category]).image });
// رابط صفحة سلة بعد ظهورها
const sallaPage = shownPlatforms.find((p) => p.id === "salla");
const onSalla = sallaPage ? `<a href="${sallaPage.file}">سلة</a>` : "سلة";
export const storyPage = (shop) => {
  const [slug, name, category, roas, sales, visits, orders] = shop;
  const s = stories[slug];
  const p = store(shop);
  const others = shownStories.filter(([x]) => x !== slug);
  // تُحسب من أرقام لوحة المتجر نفسها، ولا تدخل فيها أرقام لوحة الإعلانات
  const basket = Math.round(n(sales) / n(orders)).toLocaleString("en-US");
  const rate = ((n(orders) / n(visits)) * 100).toFixed(1);
  return `
      <section class="hero st-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            ${crumbs([{ href: "index.html", name: "الرئيسية" }, { href: "results.html", name: "نتائجنا" }])}
            <h1>قصة متجر ${name}</h1>
            <p>${category}، متجر على ${onSalla} نعمل معه.</p>
            <div class="acts">${book("أريد قصة لمتجري")}</div>
          </div>
          ${image({ ...p.image, first: true })}
        </div>
      </section>

      <section class="st-nums">
        <div class="container-fluid">
          <h2>إلى أين وصلنا؟</h2>
          ${stats(p.stats, "totals")}
        </div>
      </section>

      <section class="st-story">
        <div class="container-fluid">
          <h2>كيف بدأت القصة؟</h2>
          <p class="lead">${s.problem || todo("كيف كان وضع المتجر قبل العمل معكم؟ جملتان تكفيان.")}</p>
          <h2>ماذا فعلنا؟</h2>
          ${definitions(s.did.length ? s.did.map(([id, text]) => ({ term: `<a href="${serviceUrl(id)}">${services[id].name}</a>`, text })) : [{ term: "الخدمات", text: todo("الخدمات التي قدمتموها للمتجر، وماذا تغيّر في كل خدمة.") }], "rows")}${storyReady(slug) ? "" : `\n          ${draftNote("مسودة. تكتمل القصة بتفاصيل العمل وموافقة صاحب المتجر، ولا تظهر في نسخة النشر قبل ذلك.")}`}
        </div>
      </section>

      <section class="read st-read">
        <div class="container-fluid">
          <h2>ماذا تعني هذه الأرقام؟</h2>
          ${definitions([
            { term: "العائد الإعلاني", text: `كل ريال صُرف على الإعلان قابلته مبيعات بقيمة ${number(roas.replace("×", ""))} ريال، من لوحة الإعلانات في 2025.` },
            { term: "متوسط الطلب", text: `${number(basket)} ريال للطلب الواحد: مبيعات المتجر مقسومة على عدد الطلبات.` },
            { term: "من الزيارة إلى الطلب", text: `${number(rate + "%")} من الزيارات انتهت بطلب.` },
          ], "rows")}
          <div class="acts">${line("كيف نقرأ الأرقام؟", "results.html#read")}</div>
        </div>
      </section>${
        others.length
          ? `

      <section class="one-near">
        <div class="container-fluid">
          <h2>متاجر أخرى نعمل معها</h2>
          ${cards("3", others.map(storyCard))}
        </div>
      </section>`
          : ""
      }
${cta({ title: "متجرك هو القصة التالية", text: "احجز اجتماعًا نتحدث فيه عن متجرك، ونبدأ بمرحلة الاكتشاف.", buttons: [book(), checkLine] })}`;
};

/* ---------- الباقات ---------- */
export const packagesPage = `
      <section class="hero bl-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>ثلاث باقات تبدأ من هدفك</h1>
            <p>اختر الأقرب إلى وضعك، ونعدّلها معك بعد أن نفهم مشروعك في الاجتماع.</p>
          </div>
        </div>
      </section>

      <section class="packs">
        <div class="container-fluid">
          <h2 class="visually-hidden">الباقات</h2>
          <ul class="packs-list">
${packages.map((p) => packageCard({ ...p, services: p.services.map((id) => ({ href: serviceUrl(id), name: services[id].name })) })).join("\n")}
          </ul>${packagesApproved ? "" : `\n          ${draftNote("مسودة. أسماء الباقات ومحتواها مقترح منا، وتحتاج اعتمادكم وإضافة الأسعار. لا تظهر في نسخة النشر قبل ذلك.")}`}
        </div>
      </section>

      <section class="read">
        <div class="container-fluid">
          <h2>ما الذي يحدد السعر؟</h2>
          ${definitions([
            { term: "الخدمات", text: "عدد الخدمات التي تحتاجها الآن. ويمكنك أن تبدأ بخدمة واحدة." },
            { term: "حجم المشروع", text: "عدد المنتجات والصفحات، وما هو جاهز لديك من قبل." },
            { term: "كمية العمل", text: "عدد التصاميم والفيديوهات والحملات المطلوبة." },
          ], "rows")}
        </div>
      </section>
${cta({ title: "لا تعرف أي باقة تناسبك؟", text: "احجز اجتماعًا، ونرشّح لك نقطة البداية.", buttons: [book(), termsUrl ? line("شروط التعاقد", termsUrl) : line("كل الخدمات", "services.html")] })}`;
