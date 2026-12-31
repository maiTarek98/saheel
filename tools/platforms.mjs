// صفحتا «تسويق متاجر سلة» و«تسويق متاجر زد». الاعتماد في tools/trust.mjs (platformsApproved)
// معلومات المنصتين راجعناها في ديسمبر 2026، وقد تتغير. راجعها قبل النشر ثم كل ستة أشهر:
//   سلة:  https://salla.com/seo-guide   و  https://help.salla.sa (تحسين SEO، والربط مع Google Tag Manager وتيك توك)
//   زد:   https://help.zid.sa/ar/online-store/seo   و  /ar/apps/ad-pixels   و  /ar/marketing
import { checkLine } from "./check.mjs";
import { accordion, bookButton, cards, crumbs, cta, definitions, draftNote, image, lineButton, listSection, proof, steps } from "./components.mjs";
import { serviceCard, serviceImage } from "./sections.mjs";
import { platforms, platformsApproved, shownPlatforms } from "./trust.mjs";
import { shops } from "./works.mjs";

const total = shops.reduce((n, s) => n + Number(s[4].replace(/,/g, "")), 0).toLocaleString("en-US");

const hero = ({ id, title, text, art, button }) => `
      <section class="hero one-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            ${crumbs([{ href: "index.html", name: "الرئيسية" }, { href: "services.html", name: "خدماتنا" }])}
            <h1>${title}</h1>
            <p>${text}</p>
            <div class="acts">${bookButton(button, { service: id })}${checkLine}</div>
          </div>
          <div class="arch one-arch">${image(serviceImage(art, "", true))}</div>
        </div>
      </section>`;
const near = (title, ids) => `
      <section class="one-near">
        <div class="container-fluid">
          <h2>${title}</h2>
          ${cards("3", ids.map(serviceCard))}
        </div>
      </section>`;
const questions = (id, title, items) => `
      <section class="faq fq">
        <div class="container-fluid">
          <h2>${title}</h2>
          ${accordion({ id, open: true, items })}
        </div>
      </section>`;
const draft = (name) => (platformsApproved[name] ? "" : `
          ${draftNote("مسودة. أكّدوا أن صهيل تقدّم كل ما في هذه الصفحة، وعدّلوا ما لا يناسبكم. لا تظهر في نسخة النشر قبل اعتمادكم.")}`);

const salla = `${hero({
  id: "salla", art: "stores", button: "احجز اجتماعًا لمتجرك",
  title: "تسويق متجرك على سلة",
  text: "متجرك مفتوح ومنتجاتك جاهزة. نعمل على أن يصل إليه من يبحث عنها، وأن يكمل الشراء.",
})}

      <section class="one-work">
        <div class="container-fluid">
          <h2>ما الذي نضبطه في متجرك؟</h2>
          ${definitions([
            { term: "روابط المنتجات", text: "إذا غيّرت رابط منتج في سلة، فالرابط القديم لا يحوّل الزائر إلى الجديد. لذلك نثبّت الروابط من البداية، ولا نلمس رابطًا يجلب لك زيارات." },
            { term: "العناوين والأوصاف", text: "نكتب لكل منتج وتصنيف وماركة عنوانًا ووصفًا بكلمات عميلك، بدل نص واحد يتكرر على عشرات المنتجات." },
            { term: "الظهور في جوجل", text: "نرسل خريطة متجرك إلى Search Console، ونتابع الصفحات التي لم تظهر وسبب ذلك." },
            { term: "منتجاتك في التسوق", text: "نربط ملف المنتجات بـMerchant Center، ونراجع المنتجات المرفوضة." },
            { term: "تتبع الطلبات", text: "نربط منصات الإعلان بمتجرك، ونتأكد أن الطلب الواحد لا يُحسب مرتين." },
          ], "rows")}${draft("salla")}
        </div>
      </section>
${proof({ title: "أربعة متاجر على سلة نعمل معها", text: "قهوة وعطور ومكياج وعبايات. هذا مجموع مبيعاتها من لوحات المتاجر نفسها، ولكل متجر أرقامه في صفحة النتائج.", value: total, unit: "ريال", button: lineButton("شاهد أرقام كل متجر", "results.html") })}

      <section class="one-when">
        <div class="container-fluid">
          <h2>هل هذا وضع متجرك؟</h2>
          <ul>
${["المتجر جاهز منذ أشهر، والطلبات من معارفك فقط.", "تعلن على سناب أو تيك توك، ولا تعرف أي إعلان جاء بالطلب.", "تبحث عن اسم منتجك في جوجل، فتجد متاجر أخرى ولا تجد متجرك."].map((w) => `            <li><i class="bi bi-check2" aria-hidden="true"></i>${w}</li>`).join("\n")}
          </ul>
          <div class="acts">${bookButton("نعم، أريد اجتماعًا", { service: "salla", ink: true })}</div>
        </div>
      </section>
${near("خدمات يحتاجها متجر سلة", ["ads", "seo", "cro"])}
${questions("sallaFaq", "أسئلة أصحاب متاجر سلة", [
  { question: "غيّرت رابط منتج واختفى من جوجل، ماذا أفعل؟", answer: "أعد الرابط القديم إن كان التغيير قريبًا. وإن لم يكن ذلك ممكنًا، فحدّث الروابط التي تشير إليه في متجرك وحساباتك، ثم اطلب فهرسة الرابط الجديد من Search Console." },
  { question: "هل أحتاج إلى باقة معينة في سلة؟", answer: "إعداد العناوين والأوصاف متاح من لوحة المتجر. لكن بعض أدوات الربط مع منصات الإعلان مرتبطة بالباقة، فنراجع باقتك قبل أن نقترح أي أداة." },
  { question: "متجري جديد ولم يبع بعد، هل أبدأ بالإعلان؟", answer: 'ابدأ بصفحات المنتجات والتتبع أولًا، حتى لا تدفع لزيارات لا تُقاس. وتفيدك <a href="article-store-launch-checklist.html">قائمة المراجعة قبل الإطلاق</a>.' },
])}
${cta({ title: "متجرك على سلة، والخطوة التالية معنا", text: "نفتح متجرك معك في الاجتماع، ونحدد أول ما يستحق العمل.", buttons: [bookButton("احجز اجتماعك", { service: "salla" }), checkLine] })}`;

const zid = `${hero({
  id: "zid", art: "analytics", button: "احجز مراجعة متجرك",
  title: "خدمات تسويق لمتاجر زد",
  text: "نبدأ من إعدادات متجرك وباقتك، ثم نبني الظهور والإعلان على أساس يُقاس.",
})}

      <section class="next">
        <div class="container-fluid">
          <h2>ست نقاط تراجعها الآن في متجرك</h2>
          ${steps([
            { name: "هل متجرك مخفي؟", text: "في صفحة تحسين محركات البحث خيار يخفي المتجر من نتائج البحث. تأكد أنه متوقف." },
            { name: "النص بكل لغة", text: "عنوان الصفحة ووصفها لهما حقل عربي وحقل إنجليزي. والحقل الفارغ يأخذ النص الافتراضي." },
            { name: "ما تتيحه باقتك", text: "بعض أدوات البحث وكتالوج المنتجات وواجهة تحويلات ميتا مرتبطة بالباقة." },
            { name: "بكسل ميتا أولًا", text: "فعّل البكسل قبل واجهة التحويلات، فهي تعمل معه ولا تغني عنه." },
            { name: "كتالوج لكل منصة", text: "جوجل وميتا وتيك توك وسناب شات، ولكل منصة رابط منتجات خاص بها." },
            { name: "السلات المتروكة", text: "فعّل التذكير، واكتب رسالة تجيب عن سبب التردد قبل أن تعرض خصمًا." },
          ])}
        </div>
      </section>

      <section class="one-work">
        <div class="container-fluid">
          <h2>وما الذي نتولاه عنك؟</h2>
          ${definitions([
            { term: "صفحات تجيب عن البحث", text: "عناوين وأوصاف للأقسام والمنتجات والمدونة، تبدأ بالكلمات الأقرب إلى الشراء." },
            { term: "حملات على هدف واحد", text: "نختار المنتج والمنصة والميزانية، ونوقف ما لا يثبت نتيجته." },
            { term: "أرقام تثق بها", text: "نطابق طلبات منصات الإعلان مع طلبات لوحة زد، حتى لا تقرر برقم ناقص أو مكرر." },
            { term: "عروض محسوبة", text: "كوبون أو باقة منتجات أو شحن مجاني، بعد حسابها على هامش ربحك." },
          ], "rows")}${draft("zid")}
        </div>
      </section>
${near("ابدأ بما ينقص متجرك", ["analytics", "google", "social"])}
${questions("zidFaq", "أسئلة أصحاب متاجر زد", [
  { question: "متجري لا يظهر في جوجل، من أين أبدأ؟", answer: 'تأكد أولًا أن المتجر غير مخفي من محركات البحث، ثم أثبت ملكيته في Search Console وأرسل خريطة الموقع. وبقية الأسباب في مقال <a href="article-store-not-showing-on-google.html">لماذا لا يظهر متجرك في جوجل</a>.' },
  { question: "هل لديكم نتائج لمتاجر على زد؟", answer: 'النتائج المنشورة في <a href="results.html">صفحة نتائجنا</a> لمتاجر على سلة. وأساسيات الإعلان والبحث وتجربة الشراء واحدة، والفرق في أدوات كل منصة وإعداداتها.' },
  { question: "هل أنتقل من زد إلى منصة أخرى لتتحسن مبيعاتي؟", answer: "لا ننصح بالانتقال من أجل التسويق وحده. النقل يغيّر الروابط والتتبع وقد يؤثر في ظهورك. نبحث أولًا عن السبب داخل متجرك الحالي." },
])}
${cta({ title: "نراجع متجرك على زد معًا", text: "اجتماع واحد نمر فيه على الإعدادات والأرقام، وتخرج منه بترتيب واضح للأولويات.", buttons: [bookButton("احجز اجتماعك", { service: "zid" }), checkLine] })}`;

const body = { salla, zid };
export const platformPages = shownPlatforms.map((p) => ({ file: p.file, nav: "services.html", cls: "p-one", body: body[p.id] }));
// في صفحة الخدمات
export const platformSection = shownPlatforms.length
  ? listSection({ id: "platforms", title: "متجرك على أي منصة؟", text: "لكل منصة إعداداتها، ونبدأ من لوحة متجرك", items: shownPlatforms.map((p) => ({ href: p.file, title: p.name, text: p.line, image: serviceImage(p.art) })) })
  : "";
if (platforms.some((p) => !body[p.id])) throw new Error("منصة بلا صفحة في platforms.mjs");
