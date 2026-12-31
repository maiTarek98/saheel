// صفحة «جهّز متجرك لرمضان». التواريخ والخطة في tools/season.mjs، والعدّاد في js/pages.js
import { checkLine } from "./check.mjs";
import { accordion, bookButton, cards, cta, definitions, lineButton, track } from "./components.mjs";
import { dayMonth, season, seasonPlan, seasonYear } from "./season.mjs";
import { serviceCard } from "./sections.mjs";
import { showCalendar } from "./trust.mjs";

const book = (text, o = {}) => bookButton(text, { service: season.active ? "ramadan" : "", ...o });
const moon = `<svg class="moon" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="moonG" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f3dda6" /><stop offset=".5" stop-color="#d3ae6c" /><stop offset="1" stop-color="#8a6a30" /></linearGradient></defs><path fill="url(#moonG)" d="M128 22a82 82 0 1 0 50 112A66 66 0 1 1 128 22z" /><path fill="url(#moonG)" d="M146 62l5.6 13.4L165 81l-13.4 5.6L146 100l-5.6-13.4L127 81l13.4-5.6z" /></svg>`;

export const ramadanPage = `
      <section class="hero one-hero rm-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>جهّز متجرك قبل أن يبدأ رمضان</h1>
            <p>خمسة أسابيع، ولكل أسبوع مهمة واحدة: من اختيار العرض حتى إطلاق الحملات.</p>
            <div class="acts">${book("احجز اجتماع التجهيز")}${checkLine}</div>
          </div>
          <div class="arch one-arch rm-arch">
            <div class="rm-in">
              ${moon}
              <p id="untilSeason" data-until="${season.start}" hidden><b></b> <span></span></p>
              <p class="rm-date">${dayMonth(season.start)} ${seasonYear}</p>
              <p class="rm-note">أول رمضان المتوقع، والموعد الرسمي بعد إعلان الرؤية</p>
            </div>
          </div>
        </div>
      </section>

      <section class="jr rm-plan" id="plan">
        <div class="container-fluid">
          <h2>خطة الأسابيع الخمسة</h2>
          ${track(seasonPlan.map((w) => ({
            name: w.name, text: w.text, from: w.from, to: w.to,
            when: `${dayMonth(w.from)} إلى ${dayMonth(w.to)}`,
            details: [{ term: "منك", text: w.need }, { term: "منا", text: w.work }],
          })))}
        </div>
      </section>

      <section class="one-when rm-late">
        <div class="container-fluid">
          <h2>بدأت متأخرًا؟</h2>
          <div>
            <p class="lead">لا تختصر كل الأسابيع. ابدأ بمنتج واحد عليه طلب، وصفحة واضحة له، وإعلان واحد تختبره. ثم أضف الباقي بعد أن تصلك أول الطلبات.</p>
            <div class="acts">${book("رتّب معي الأولويات", { ink: true })}</div>
          </div>
        </div>
      </section>

      <section class="one-work">
        <div class="container-fluid">
          <h2>وبعد أن يبدأ الشهر؟</h2>
          ${definitions([
            { term: "الأيام الأولى", text: "راقب المخزون ومدة التوصيل كل يوم، وأوقف الإعلان عن أي منتج نفد." },
            { term: "منتصف الشهر", text: "انقل الميزانية إلى ما أثبت نتيجته، وجدّد التصاميم التي تكرر ظهورها." },
            { term: "قبل العيد", text: `العيد المتوقع ${dayMonth(season.eid)}. اسأل شركة الشحن عن آخر موعد للتسليم قبله، واكتبه بوضوح في المتجر والإعلان.` },
          ], "rows")}${showCalendar ? `
          <div class="acts">${lineButton("شاهد بقية مواسم السنة", "seasons.html")}</div>` : ""}
        </div>
      </section>

      <section class="one-near">
        <div class="container-fluid">
          <h2>خدمات تحتاجها للموسم</h2>
          ${cards("3", ["ads", "design", "cro"].map(serviceCard))}
        </div>
      </section>

      <section class="faq fq">
        <div class="container-fluid">
          <h2>أسئلة عن الموسم</h2>
          ${accordion({ id: "seasonFaq", open: true, items: [
            { question: "هل يجب أن أخفض أسعاري في رمضان؟", answer: "ليس دائمًا. يمكن أن يكون العرض باقة هدايا أو توصيلًا مجانيًا فوق مبلغ محدد. نحسبه معك على هامش المنتج قبل أن نعلنه." },
            { question: "كم ميزانية الإعلان المناسبة؟", answer: "تعتمد على هامش منتجك والكمية المتوفرة ونتائج حملاتك السابقة. لذلك نبدأ بتجربة صغيرة، ونزيد ما يثبت نتيجته." },
            { question: "هل تضمنون مبيعات محددة في الموسم؟", answer: 'لا نقدّم وعودًا غير قابلة للإثبات. نحدد الأهداف معك من البداية، ويمكنك أن ترى <a href="results.html">نتائج متاجر نعمل معها</a>.' },
          ] })}
        </div>
      </section>
${cta({ title: "ابدأ بأول أسبوع الآن", text: "نراجع في الاجتماع وضع متجرك والوقت المتبقي، ونرتّب ما يستحق أن تبدأ به.", buttons: [book("احجز اجتماع التجهيز"), checkLine] })}`;
