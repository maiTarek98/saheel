// صفحة «مواسم المتاجر السعودية». لسنة جديدة: غيّر calendarYear وschoolStart فقط، وتُحسب بقية التواريخ
//   رمضان والعيدان من تقويم أم القرى، والموعد الرسمي بعد إعلان الرؤية
//   بداية الدراسة من تقويم وزارة التعليم (moe.gov.sa). راجعها قبل النشر
//   منع العلم والشعار في التجارة: mc.gov.sa/ar/mediacenter/News/Pages/16-09-22-01.aspx
// الاعتماد في tools/trust.mjs (calendarApproved)
import { checkLine } from "./check.mjs";
import { bookButton, cards, cta, draftNote, lineButton, steps } from "./components.mjs";
import { dayMonth, season } from "./season.mjs";
import { serviceCard } from "./sections.mjs";
import { calendarApproved } from "./trust.mjs";

export const calendarYear = 2027;
const schoolStart = "2027-08-22";

const DAY = 864e5;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const hijri = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", timeZone: "UTC" });
const fromHijri = (month, day) => {
  for (let t = Date.UTC(calendarYear, 0, 1); t < Date.UTC(calendarYear + 1, 0, 1); t += DAY) if (hijri.format(t).startsWith(`${month}/${day}`) && hijri.formatToParts(t).find((p) => p.type === "day").value === String(day)) return iso(t);
  throw new Error(`لا يوجد ${day}/${month} هجري في ${calendarYear}`);
};
const lastFriday = () => {
  let t = Date.UTC(calendarYear, 10, 30);
  while (new Date(t).getUTCDay() !== 5) t -= DAY;
  return iso(t);
};
const ramadan = fromHijri(9, 1);
const eid = fromHijri(10, 1);
if (season.start.startsWith(calendarYear) && (season.start !== ramadan || season.eid !== eid)) throw new Error("تاريخ رمضان أو العيد مختلف بين season.mjs وseasons.mjs");
const founding = `${calendarYear}-02-22`;
if (!schoolStart.startsWith(calendarYear)) throw new Error("حدّث schoolStart في seasons.mjs مع السنة الجديدة");

// weeks: قبل كم أسبوع يبدأ التجهيز. moon: موعد متوقع يتبع الرؤية
export const seasonsCalendar = [
  { id: "ramadan", name: "رمضان", date: ramadan, to: iso(Date.parse(eid) - DAY), weeks: 5, moon: true, href: season.file,
    want: "مستلزمات البيت والضيافة والملابس، ثم الهدايا كلما اقترب العيد.", first: "حدد المنتجات والعرض، ثم جهّز مواد الشهر كله مرة واحدة.", mind: "يتغير وقت التصفح والشراء بعد الإفطار، فراجع مواعيد نشرك وردّك." },
  { id: "founding", name: "يوم التأسيس", date: founding, weeks: 4,
    want: "ملابس وأطعمة وهدايا بطابع تراثي.", first: "اختر منتجًا له صلة حقيقية بالمناسبة، ولا تضع زخرفة على كل شيء.",
    mind: founding >= ramadan && founding < eid ? `يأتي في ${calendarYear} داخل رمضان، فخطط للمناسبتين في جدول واحد.` : "هو غير اليوم الوطني، ولكل منهما قصة ورموز مختلفة." },
  { id: "eid-fitr", name: "عيد الفطر", date: eid, weeks: 4, moon: true,
    want: "ملابس وعطور وحلويات وهدايا جاهزة للتقديم.", first: "جهّز باقات هدايا بأكثر من سعر، مع تغليف وبطاقة.", mind: "اكتب آخر يوم للطلب قبل العيد في المتجر والإعلان، بعد أن تؤكده مع شركة الشحن." },
  { id: "eid-adha", name: "عيد الأضحى", date: fromHijri(12, 10), weeks: 4, moon: true,
    want: "ملابس العيد، وأدوات المطبخ والضيافة، ومستلزمات السفر.", first: "اسأل عملاء العيد السابق عمّا يحتاجونه، وابدأ بهم قبل الجمهور الجديد.", mind: "تتوقف بعض خدمات التوصيل في الإجازة، فاعرف مواعيدها مبكرًا." },
  { id: "school", name: "العودة إلى المدارس", date: schoolStart, weeks: 5, soon: "الموعد المتوقع لعودة الطلاب، فراجع تقويم وزارة التعليم",
    want: "الأدوات والحقائب والملابس، وكل ما ينظم يوم الأسرة.", first: "رتّب المنتجات في مجموعات حسب المرحلة، ليشتري ولي الأمر مرة واحدة.", mind: "يشتري كثيرون قبل أول أسبوع، فلا تجعل حملتك تبدأ معه." },
  { id: "national", name: "اليوم الوطني", date: `${calendarYear}-09-23`, weeks: 5,
    want: "العروض، والملابس والهدايا باللون الأخضر، وتجهيزات التجمعات.", first: "جهّز فكرة تخص علامتك، فالجميع سينشر تصميمًا أخضر في اليوم نفسه.", mind: "تمنع وزارة التجارة استخدام علم الدولة وشعارها وصور القيادة على المنتجات وفي الإعلانات التجارية." },
  { id: "november", name: "تخفيضات نوفمبر", date: lastFriday(), weeks: 8, soon: "الجمعة الأخيرة من نوفمبر، وتبدأ عروض كثيرة قبلها",
    want: "المنتجات التي حفظها العميل طوال السنة وانتظر سعرها.", first: "احسب أقل سعر تربح منه قبل أن تختار نسبة الخصم.", mind: "تزدحم الإعلانات في هذه الأيام، فابنِ جمهورك وقائمة عملائك قبلها." },
].map((s) => ({ ...s, to: s.to ?? s.date, prep: iso(Date.parse(s.date) - s.weeks * 7 * DAY) })).sort((a, b) => a.date.localeCompare(b.date));

const row = (s) => {
  const [day, ...month] = dayMonth(s.date).split(" ");
  return `            <li data-prep="${s.prep}" data-start="${s.date}" data-end="${s.to}">
              <p class="se-date"><b>${day}</b> ${month.join(" ")}</p>
              <div class="se-body">
                <h3>${s.href ? `<a href="${s.href}">${s.name}</a>` : s.name}</h3>
                <p class="se-prep">ابدأ التجهيز في ${dayMonth(s.prep)}</p>
                ${s.moon || s.soon ? `<p class="se-note">${s.soon ?? "موعد متوقع، والرسمي بعد إعلان الرؤية"}</p>` : ""}
              </div>
              <dl><div><dt>ما يبحث عنه العميل</dt><dd>${s.want}</dd></div><div><dt>أول خطوة</dt><dd>${s.first}</dd></div><div><dt>انتبه</dt><dd>${s.mind}</dd></div></dl>
            </li>`;
};
const book = (text, o = {}) => bookButton(text, { service: "season", ...o });

export const calendarPage = `
      <section class="hero se-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>مواسم المتاجر السعودية في ${calendarYear}</h1>
            <p>سبعة مواسم، ومع كل موسم اليوم الذي تبدأ فيه التجهيز. لا تحتاج إلى دخولها كلها، اختر ما يناسب منتجك.</p>
            <div class="acts">${book("جهّز موسمك القادم معنا")}${checkLine}</div>
          </div>
        </div>
      </section>

      <section class="se">
        <div class="container-fluid">
          <h2 class="visually-hidden">تقويم المواسم</h2>${calendarApproved ? "" : `
          ${draftNote("مسودة للمراجعة. راجعوا النصوص والمواسم التي تعملون عليها. لا تظهر الصفحة في نسخة النشر قبل اعتمادكم.")}`}
          <ol class="se-list" id="seasonsList">
${seasonsCalendar.map(row).join("\n")}
          </ol>
        </div>
      </section>

      <section class="next">
        <div class="container-fluid">
          <h2>كيف تختار الموسم المناسب؟</h2>
          ${steps([
            { name: "ابدأ من منتجك", text: "هل يشتريه الناس لهذه المناسبة فعلًا؟ إن احتجت إلى شرح طويل، فاترك الموسم." },
            { name: "راجع مبيعاتك", text: "قارن أسابيع الموسم الماضي بالأسابيع التي قبلها، لتعرف أي مناسبة تحرّك عملاءك." },
            { name: "احسب الهامش", text: "أضف الخصم والشحن والتغليف وتكلفة الإعلان، ثم انظر كم يبقى لك من كل طلب." },
          ])}
          <div class="acts">${lineButton("احسب عائد حملتك", "roas-calculator.html")}</div>
        </div>
      </section>

      <section class="one-near">
        <div class="container-fluid">
          <h2>خدمات تحتاجها للموسم</h2>
          ${cards("3", ["ads", "design", "motion"].map(serviceCard))}
        </div>
      </section>

      <section class="one-when">
        <div class="container-fluid">
          <h2>قبل أن تعلن تخفيضًا</h2>
          <ul>
${["أصدر ترخيص التخفيضات من وزارة التجارة، وراجع الأيام المتاحة لك هذه السنة.", "اعرض السعر قبل التخفيض وبعده بوضوح، ولا ترفع السعر قبل الخصم.", "اكتب سياسة الاستبدال والاسترجاع في مكان يراه العميل قبل الدفع."].map((w) => `            <li><i class="bi bi-check2" aria-hidden="true"></i>${w}</li>`).join("\n")}
          </ul>
          <div class="acts">${book("رتّب معي الموسم القادم", { ink: true })}</div>
        </div>
      </section>
${cta({ title: "الموسم القادم يبدأ من الآن", text: "نختار معك المناسبة والمنتج، ونرتّب ما يجب أن يكون جاهزًا قبلها.", buttons: [book("احجز اجتماعك"), lineButton("كيف تخطط محتوى شهر", "article-monthly-content-plan.html")] })}`;
