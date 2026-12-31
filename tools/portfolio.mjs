// صفحة «أعمالنا». الأعمال نفسها في tools/trust.mjs (portfolio)، وشرح إضافة عمل فوقها
import { bookButton, cards, crumbs, cta, draftNote, lineButton, proof, workCard, workSlot } from "./components.mjs";
import { serviceCard } from "./sections.mjs";
import { portfolioMin, portfolioReady, portfolioTypes, shownWorks } from "./trust.mjs";
import { shops } from "./works.mjs";

const total = shops.reduce((n, s) => n + Number(s[4].replace(/,/g, "")), 0).toLocaleString("en-US");
const kinds = Object.keys(portfolioTypes);

// أماكن فارغة تُكمل العدد المطلوب، في المعاينة فقط: عريض ثم مربع، ثم مربع ثم عريض
const wide = (i) => i % 4 === 0 || i % 4 === 3;
const slots = portfolioReady ? [] : Array.from({ length: Math.max(0, portfolioMin - shownWorks.length) }, (_, k) => {
  const i = k + shownWorks.length;
  const type = kinds[i % kinds.length];
  return { type, typeName: portfolioTypes[type], shape: wide(i) ? "wide" : "square" };
});
const items = [...shownWorks.map((w) => ({ ...w, typeName: portfolioTypes[w.type] })), ...slots];
const present = kinds.filter((k) => items.some((w) => w.type === k));

const filter = present.length < 2 ? "" : `
          <fieldset class="wk-filter">
            <legend class="visually-hidden">نوع العمل</legend>
            ${[["all", "الكل"], ...present.map((k) => [k, portfolioTypes[k]])].map(([k, name], i) => `<label><input type="radio" name="kind" value="${k}"${i ? "" : " checked"} /><span>${name}</span></label>`).join("")}
          </fieldset>`;

export const portfolioPage = `
      <section class="hero wk-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            ${crumbs([{ href: "index.html", name: "الرئيسية" }])}
            <h1>أعمالنا في الهوية والتصميم والموشن</h1>
            <p>كل عمل هنا منشور بموافقة صاحبه. اختر النوع الذي يهمك.</p>
          </div>
        </div>
      </section>

      <section class="wk">
        <div class="container-fluid">
          <h2 class="visually-hidden">الأعمال</h2>${filter}${portfolioReady ? "" : `
          ${draftNote(`مسودة. الأماكن الفارغة لأعمالكم الحقيقية، ولا تظهر الصفحة في نسخة النشر قبل ${portfolioMin} أعمال معتمدة على الأقل.`)}`}
          <ul class="wk-list">
${items.map((w) => (w.id ? workCard(w) : workSlot(w))).join("\n")}
          </ul>
        </div>
      </section>

      <section class="one-near">
        <div class="container-fluid">
          <h2>ابدأ عملك من هنا</h2>
          ${cards("3", kinds.map(serviceCard))}
        </div>
      </section>
${proof({ title: "تبحث عن أرقام المتاجر؟", text: "مبيعات أربعة متاجر نعمل معها على سلة، من لوحات المتاجر نفسها.", value: total, unit: "ريال", button: lineButton("شاهد نتائج كل متجر", "results.html") })}
${cta({ title: "العمل التالي قد يكون لعلامتك", text: "احكِ لنا في الاجتماع عن علامتك، وما تريد أن يراه عميلك أول مرة.", buttons: [bookButton(), lineButton("كيف نعمل معك", "journey.html")] })}`;
