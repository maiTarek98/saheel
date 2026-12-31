import { bookedPage, bookPage, groupedServices } from "./booking.mjs";
import { articles } from "./articles.mjs";
import { articlePage, blogPages, day, readMore, related, toHtml } from "./blog.mjs";
import { accordion, bookButton as book, cards, crumbs, cta, definitions, draftNote, field, image, lineButton as line, listSection, number, phone, plainHero, proof, serviceSelect, stats, steps, storeCard, toc, todo, track, voices, WA, waButton as wa, waLine } from "./components.mjs";
import { baseFaqs, stations, testimonials, values } from "./content.mjs";
import { shownTerms } from "./terms.mjs";
import { pageCount, pageFile, pageItems, pager, perPage } from "./paginate.mjs";
import * as policy from "./privacy.mjs";
import { pathCard, serviceCard, serviceImage, serviceUrl as url, store } from "./sections.mjs";
import { checkLine, checkPage } from "./check.mjs";
import { roasFile, roasPage } from "./roas.mjs";
import { measuring } from "./track.mjs";
import { platformPages, platformSection } from "./platforms.mjs";
import { portfolioPage } from "./portfolio.mjs";
import { ramadanPage } from "./ramadan.mjs";
import { season } from "./season.mjs";
import { calendarPage } from "./seasons.mjs";
import { paths, services } from "./services.mjs";
import { packagesPage, storyPage } from "./stories.mjs";
import { company, companyLabels, hasStory, live, portfolioTypes, showCalendar, showPackages, showPortfolio, shownStories, storyFile } from "./trust.mjs";
import { shops } from "./works.mjs";

// مجموع عمود من أرقام المتاجر
const total = (k) => shops.reduce((a, s) => a + Number(s[k].replace(/,/g, "")), 0).toLocaleString("en-US");

/* ---------- من نحن ---------- */
const facts = [
  { term: "الهاتف وواتساب", text: `<a href="${phone.href}">${phone.text}</a>` },
  { term: "مواعيد الاجتماعات", text: company.hours },
  ...Object.entries(companyLabels).filter(([k]) => company[k] || !live).map(([k, term]) => ({ term, text: company[k] ? `<bdi>${company[k]}</bdi>` : todo("يضيفه العميل") })),
];
const about = `
      <section class="hero ab-hero">
        <div class="big-arch">${image(serviceImage("horse", "حصان عربي أصيل داخل قوس، رمز صهيل", true))}</div>
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>الصهيل صوت الخيل حين تعلن حضورها</h1>
            <p>ونحن وكالة تسويق وهوية رقمية سعودية تفعل ذلك لعلامتك: صوت واضح، وحضور يلتفت له السوق.</p>
            <div class="acts">${book()}${line("تعرّف على خدماتنا", "services.html")}</div>
          </div>
        </div>
      </section>

      <section class="ab-say">
        <div class="container-fluid">
          <h2>كثيرون يتكلمون في السوق. القليل يُسمع.</h2>
          <div class="ab-say-txt">
            <p class="lead">رسالتنا أن نضع علامتك في المقدمة. نبتكر حلولًا تسويقية تجمع بين قوة البيانات والإبداع وأحدث التقنيات الرقمية.</p>
            <p class="lead">هدفنا ليس نتائج فورية فقط، بل نجاح مستدام يحوّل تحدياتك إلى فرص نمو.</p>
          </div>
        </div>
      </section>

      <section class="ab-values">
        <div class="container-fluid">
          <h2>ما نلتزم به معك</h2>
          ${definitions(values, "rows")}
        </div>
      </section>

      <section class="ab-paths">
        <div class="container-fluid">
          <h2>أربعة مسارات، وفريق واحد</h2>
          ${cards("4", paths.map((p) => pathCard(p)))}
        </div>
      </section>

      <section class="ab-facts">
        <div class="container-fluid">
          <h2>اعرف مع من تتعامل</h2>
          ${definitions(facts, "rows")}
        </div>
      </section>
${proof({ title: "والأرقام تتكلم أيضًا", text: "مبيعات أربعة متاجر نعمل معها على سلة: قهوة وعطور ومكياج وعبايات.", value: total(4), unit: "ريال", button: line("شاهد نتائج كل متجر", "results.html") })}
${cta({ title: "مكان علامتك في المقدمة", buttons: [book(), waLine()] })}`;

/* ---------- الخدمات ---------- */
const servicesPage = `
      <section class="hero sv-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>إحدى عشرة خدمة في خطة واحدة</h1>
            <p>ابدأ من هدفك: أن يجدك الناس، أو يعرفوك، أو يتذكروك، أو يشتروا منك. ولكل هدف مسار.</p>
          </div>
          ${cards("4", paths.map((p) => pathCard(p, { base: "", tag: "b", lazy: false })))}
        </div>
      </section>
${paths.map((p) => listSection({ id: p.id, title: p.name, text: p.goal, items: p.list.map(serviceCard) })).join("\n")}
${platformSection}

      <section class="ask-band">
        <div class="container-fluid">
          <h2>لا تحتاج كل الخدمات معًا</h2>
          <p class="lead">يمكن أن تبدأ بخدمة واحدة. ومرحلة التخطيط هي التي تحدد ما يحتاجه مشروعك.</p>
          <div class="acts">${wa("اسألنا ونرشّح لك", { message: "مرحبًا صهيل، أحتاج ترشيحًا للخدمة المناسبة لمشروعي.", ink: true })}</div>
        </div>
      </section>
${cta({ title: "اختر البوابة، والباقي علينا", buttons: [book(), showPackages ? line("شاهد الباقات", "packages.html") : waLine()] })}`;

/* ---------- صفحة لكل خدمة ---------- */
const servicePage = (id) => {
  const s = services[id];
  const p = paths.find((x) => x.list.includes(id));
  const order = paths.flatMap((x) => x.list);
  const near = [...p.list, ...order.slice(order.indexOf(p.list.at(-1)) + 1), ...order].filter((x, i, a) => x !== id && a.indexOf(x) === i).slice(0, 3);
  return `
      <section class="hero one-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            ${crumbs([{ href: "index.html", name: "الرئيسية" }, { href: "services.html", name: "خدماتنا" }, { href: `services.html#${p.id}`, name: p.name }])}
            <h1>${s.name}</h1>
            <p>${s.line}</p>
            <div class="acts">${book("احجز اجتماعك", { service: id })}${waLine("اسأل عن الخدمة", { message: `مرحبًا صهيل، عندي سؤال عن خدمة ${s.name}: ` })}</div>
          </div>
          <div class="arch one-arch">${image(serviceImage(id, `رسم يعبّر عن خدمة ${s.name}`, true))}</div>
        </div>
      </section>

      <section class="one-work">
        <div class="container-fluid">
          <h2>ما الذي نعمل عليه؟</h2>
          ${definitions(s.work.map(([term, text]) => ({ term, text })), "rows")}
        </div>
      </section>

      <section class="one-when">
        <div class="container-fluid">
          <h2>متى تحتاج هذه الخدمة؟</h2>
          <ul>
${s.when.map((w) => `            <li><i class="bi bi-check2" aria-hidden="true"></i>${w}</li>`).join("\n")}
          </ul>
          <div class="acts">${book("هذا وضعي، أريد اجتماعًا", { service: id, ink: true })}${id === "ads" ? line("احسب عائد حملتك", roasFile) : showPortfolio && portfolioTypes[id] ? line("شاهد أعمالنا", "portfolio.html") : ""}</div>
        </div>
      </section>
${
  s.proof
    ? proof({ title: "من نتائج عملائنا", text: "العائد الإعلاني لمتجر كوفي تاك: قيمة المبيعات مقابل كل ريال صُرف على الإعلان، من لوحة إعلانات العميل في 2025.", value: shops[0][3], button: line("شاهد نتائج كل متجر", "results.html") }) + "\n"
    : ""
}
      <section class="one-near">
        <div class="container-fluid">
          <h2>خدمات تكمل معها</h2>
          ${cards("3", near.map(serviceCard))}
        </div>
      </section>
${readMore("اقرأ قبل أن تقرر", "مقالات تساعدك على فهم ما يحتاجه مشروعك", related(id, 2))}
${cta({ title: "نبدأ بفهم وضعك الحالي", text: "اجتماع واحد يكفي للبداية، ثم نحدد معك نطاق العمل والمخرجات قبل أي تنفيذ.", buttons: [book("احجز اجتماعك", { service: id }), ["seo", "ads", "cro", "analytics", "google", "stores"].includes(id) ? checkLine : line("كيف نعمل معك", "journey.html")] })}`;
};

/* ---------- النتائج ---------- */
const worksLast = pageCount(shops, perPage.works);
const worksList = (page) => `
      <section class="shops">
        <div class="container-fluid">
          <h2 class="visually-hidden">المتاجر</h2>
${pageItems(shops, perPage.works, page).map((s) => storeCard({ ...store(s), anchor: true, href: hasStory(s[0]) ? storyFile(s[0]) : "" })).join("\n")}
          ${pager("results.html", page, worksLast, "صفحات الأعمال")}
        </div>
      </section>`;
const worksPage = (page) => `${plainHero(`نتائج عملائنا، الصفحة ${page}`)}
${worksList(page)}
${cta({ title: "متجرك هو القصة التالية", text: "احجز اجتماعًا نتحدث فيه عن متجرك، ونبدأ بمرحلة الاكتشاف.", buttons: [book(), line("كيف تقرأ هذه الأرقام", "results.html#read")] })}`;
const readNotes = [
  { term: "العائد الإعلاني", text: "قيمة المبيعات مقابل كل ريال صُرف على الإعلان. عائد <bdi dir='ltr'>4×</bdi> يعني أن كل ريال إعلان قابلته مبيعات بأربعة ريالات." },
  { term: "مصدر الأرقام", text: "لوحات إعلانات ومتاجر العملاء في 2025." },
  { term: "الفترة الزمنية", text: "فترة الإعلان تختلف عن فترة مبيعات المتجر، وتختلف الفترة من متجر لآخر. لذلك لا تُقسم المبيعات على العائد لمعرفة الميزانية." },
  { term: "هل تتكرر مع متجرك؟", text: "لا نعدك برقم. لكل متجر منتجه وسوقه وميزانيته، ونحدد الأهداف معك من البداية." },
];
const results = `
      <section class="hero rs-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>نتائج تُقاس بالأرقام، لا بالوعود</h1>
            <p>أربعة متاجر نعمل معها على سلة، وهذا مجموع ما سجّلته لوحاتها.</p>
          </div>
          ${stats([{ label: "مبيعات المتاجر", value: total(4), unit: "ريال" }, { label: "الزيارات", value: total(5) }, { label: "الطلبات", value: total(6) }], "totals")}
        </div>
      </section>
${worksList(1)}

      <section class="read" id="read">
        <div class="container-fluid">
          <h2>كيف تقرأ هذه الأرقام؟</h2>
          ${definitions(readNotes, "rows")}
        </div>
      </section>
${voices({ title: "من جرّب، حكى", text: "وصلنا صوتهم على واتساب", items: testimonials })}
${cta({ title: "متجرك هو القصة التالية", text: "احجز اجتماعًا نتحدث فيه عن متجرك، ونبدأ بمرحلة الاكتشاف.", buttons: [book(), checkLine] })}`;

/* ---------- رحلة الشراكة ---------- */
const journey = `
      <section class="hero jr-hero">
        <div class="container-fluid">
          <div class="oval">
            <h1>ست محطات من الانطلاق إلى التطوير</h1>
            <p>تعرف في كل محطة ما نقوم به، وما نحتاجه منك، وما تخرج به.</p>
            <div class="acts">${book("ابدأ المحطة الأولى")}</div>
          </div>
        </div>
      </section>

      <section class="jr">
        <div class="container-fluid">
          <h2 class="visually-hidden">المحطات</h2>
          ${track(stations.map(([name, text, need, out]) => ({ name, text, details: [{ term: "ما نحتاجه منك", text: need }, { term: "ما تخرج به", text: out }] })))}
        </div>
      </section>
${cta({ title: "خط البداية اجتماع واحد", text: "نتعرّف فيه على متجرك أو فكرة مشروعك، ونبدأ بمرحلة الاكتشاف.", buttons: [book(), line("أسئلة قبل أن نبدأ", "faq.html")] })}`;

/* ---------- الأسئلة ---------- */
const faq = `
      <section class="hero fq-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>أسئلة قبل أن نبدأ</h1>
            <p>إجابات مختصرة عن البداية والخدمات والنتائج${shownTerms.length ? " والتعاقد" : ""}. لم تجد سؤالك؟ نجيبك مباشرة.</p>
            <div class="acts">${wa("اسألنا على واتساب")}</div>
          </div>
        </div>
      </section>
${[...baseFaqs.map(([g, list]) => [g, list.map(([q, a]) => ({ q, a, ok: true }))]), ...shownTerms]
  .map(
    ([g, list], i) => `
      <section class="faq fq"${i === baseFaqs.length ? ' id="terms"' : ""}>
        <div class="container-fluid">
          <h2>${g}</h2>
          ${list.every((x) => x.ok) ? "" : `<div>${draftNote("مسودة. الإجابات مقترحة منا، فأكّدوها أو صححوها وأكملوا المظلل. لا يظهر أي سؤال في نسخة النشر قبل اعتماده.")}`}
          ${accordion({ id: `faq${i}`, open: !i, items: list.map(({ q, a }) => ({ question: q, answer: a })) })}
          ${list.every((x) => x.ok) ? "" : "</div>"}
        </div>
      </section>`,
  )
  .join("\n")}
${cta({ title: "بقي سؤال واحد: متى نبدأ؟", buttons: [book(), line("كيف نعمل معك", "journey.html")] })}`;

/* ---------- تواصل ---------- */
const contact = `
      <section class="hero ct-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>احكِ لنا عن مشروعك</h1>
            <p>اكتب ما تعرفه الآن، ونكمل معك الباقي. تفتح رسالتك جاهزة في واتساب وترسلها بنفسك.</p>
            <ul class="ways">
              <li><a href="book.html"><i class="bi bi-arrow-left" aria-hidden="true"></i><span>اجتماع</span><b>احجز موعدك</b></a></li>
              <li><a href="${WA}"><i class="bi bi-whatsapp" aria-hidden="true"></i><span>واتساب</span><b>${phone.text}</b></a></li>
              <li><a href="${phone.href}"><i class="bi bi-telephone" aria-hidden="true"></i><span>اتصال</span><b>${phone.text}</b></a></li>
            </ul>
          </div>
          <form class="ask-form" id="askForm" action="${WA}" method="get" target="_blank" novalidate>
            <h2>ابدأ من هنا</h2>
            ${field({ id: "f-name", label: "اسمك", error: "اكتب اسمك لنعرف من نخاطب.", input: { type: "text", autocomplete: "name", required: true } })}
            ${serviceSelect("f-service", groupedServices)}
            ${field({ id: "f-link", label: "رابط متجرك أو حسابك", optional: true, input: { type: "text", inputmode: "url", autocomplete: "url", dir: "ltr" } })}
            ${field({ id: "f-msg", label: "ماذا تريد أن تحقق؟", error: "اكتب جملة واحدة على الأقل عن هدفك.", tag: "textarea", input: { rows: 4, required: true } })}
            <button class="btn-main" type="submit"><i class="bi bi-whatsapp" aria-hidden="true"></i>افتح الرسالة في واتساب</button>
            <p class="done" id="f-done" role="status"></p>
            <p class="form-note">لا يحفظ الموقع ما تكتبه هنا. <a href="privacy.html">سياسة الخصوصية</a></p>
          </form>
        </div>
      </section>

      <section class="next">
        <div class="container-fluid">
          <h2>ماذا يحدث بعد رسالتك؟</h2>
          ${steps([
            { name: "نفهم وضعك", text: "نسألك عن مشروعك وما جرّبته، ونكتشف احتياجات النمو." },
            { name: "نحدد النطاق", text: "نتفق معك على العمل المطلوب والمخرجات." },
            { name: "نبدأ بعد موافقتك", text: "لا تنفيذ قبل أن تعتمد الخطة." },
          ])}
          <div class="acts">${line("شاهد رحلة الشراكة كاملة", "journey.html")}</div>
        </div>
      </section>`;

/* ---------- سياسة الخصوصية ---------- */
const policyDoc = toHtml(policy.text);
const privacy = `${plainHero("سياسة الخصوصية", `آخر تحديث: <time datetime="${policy.updated}">${day(policy.updated)}</time>`)}
      <div class="post">
        <div class="container-fluid">
          ${toc("في هذه الصفحة", policyDoc.toc.map(([id, name]) => ({ id, name })))}
          <div class="prose" id="prose">
${policy.draft ? '            <aside class="tip draft"><p>مسودة للمراجعة. تحتاج اعتمادًا قانونيًا، وإكمال البيانات المظللة قبل النشر.</p></aside>' : ""}
${policyDoc.html}
${measuring ? '            <p><button class="btn-line" type="button" id="consentAgain">غيّر اختيارك للقياس</button></p>' : ""}
          </div>
        </div>
      </div>`;

/* ---------- 404 ---------- */
const lost = `
      <section class="hero lost">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>هذه البوابة لا تؤدي إلى صفحة</h1>
            <p>ربما تغيّر الرابط أو كُتب ناقصًا. من هنا تكمل طريقك.</p>
            <div class="acts"><a class="btn-main" href="index.html">العودة إلى الرئيسية</a>${line("خدماتنا", "services.html")}</div>
          </div>
        </div>
      </section>`;

// العنوان والوصف لكل صفحة في tools/seo.mjs
export const pages = [
  { file: "about.html", nav: "about.html", cls: "p-about", body: about },
  { file: "services.html", nav: "services.html", cls: "p-services", body: servicesPage },
  ...Object.keys(services).map((id) => ({ file: url(id), nav: "services.html", cls: "p-one", body: servicePage(id) })),
  { file: "results.html", nav: "results.html", cls: "p-results", body: results },
  ...Array.from({ length: worksLast - 1 }, (_, i) => ({ file: pageFile("results.html", i + 2), nav: "results.html", cls: "p-results", body: worksPage(i + 2) })),
  ...shownStories.map((s) => ({ file: storyFile(s[0]), nav: "results.html", cls: "p-story", body: storyPage(s) })),
  ...(showPortfolio ? [{ file: "portfolio.html", nav: "results.html", cls: "p-work", body: portfolioPage }] : []),
  ...(showPackages ? [{ file: "packages.html", nav: "services.html", cls: "p-packs", body: packagesPage }] : []),
  ...platformPages,
  ...blogPages,
  ...articles.map((a) => articlePage(a)),
  { file: "journey.html", nav: "journey.html", cls: "p-journey", body: journey },
  { file: "faq.html", nav: "faq.html", cls: "p-faq", body: faq },
  { file: "contact.html", nav: "contact.html", cls: "p-contact", body: contact },
  { file: season.file, nav: "services.html", cls: "p-one p-ramadan", body: ramadanPage },
  ...(showCalendar ? [{ file: "seasons.html", nav: "services.html", cls: "p-seasons", body: calendarPage }] : []),
  { file: "book.html", nav: "", cls: "p-book", body: bookPage, js: "js/booking.js?v=5" },
  { file: "store-check.html", nav: "", cls: "p-check", body: checkPage, js: "js/booking.js?v=5" },
  { file: roasFile, nav: "", cls: "p-roas", body: roasPage, js: "js/roas.js?v=2" },
  { file: "booked.html", nav: "", cls: "p-booked", body: bookedPage, js: "js/booking.js?v=5" },
  { file: "privacy.html", nav: "", cls: "p-privacy", body: privacy },
  { file: "404.html", nav: "", cls: "p-lost", body: lost },
];
