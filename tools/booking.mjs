// صفحة الحجز وصفحة التأكيد. السلوك في js/booking.js، والعقد مع الـbackend في docs/BOOKING.md
import { bookButton, definitions, field, pick, serviceSelect, steps, waLine } from "./components.mjs";
import { season } from "./season.mjs";
import { paths, services } from "./services.mjs";
import { packages, showCalendar, showPackages, shownPlatforms } from "./trust.mjs";

// مواعيد صهيل: السبت إلى الخميس، 10 صباحًا إلى 6 مساءً بتوقيت الرياض. آخر اجتماع يبدأ 5 وينتهي قبل 6
export const booking = {
  days: [6, 0, 1, 2, 3, 4], // 0 الأحد ... 6 السبت
  times: ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"],
  minutes: 30,
  show_days: 12, // عدد أيام العمل المعروضة
  notice_hours: 3, // أقل مدة قبل الموعد
  closed: [], // إجازات: "2027-02-22"
  // فارغ: الطلب يُرسل برسالة واتساب ويُثبت بالرد. بعد الـbackend: "/api/bookings"
  endpoint: "",
};
export const groupedServices = paths.map((p) => ({ name: p.name, items: p.list.map((id) => ({ id, name: services[id].name })) }));

const seasonItems = [...(season.active ? [{ id: "ramadan", name: "تجهيز المتجر لرمضان" }] : []), ...(showCalendar ? [{ id: "season", name: "تجهيز المتجر لموسم" }] : [])];
const bookGroups = [...(seasonItems.length ? [{ name: "المواسم", items: seasonItems }] : []), ...groupedServices, ...(showPackages ? [{ name: "الباقات", items: packages.map((p) => ({ id: `pack-${p.id}`, name: p.name })) }] : []), ...(shownPlatforms.length ? [{ name: "حسب المنصة", items: shownPlatforms.map((p) => ({ id: p.id, name: p.name })) }] : [])];

export const bookPage = `
      <section class="hero ct-hero bk-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>احجز اجتماعك معنا</h1>
            <p>اختر الوقت الذي يناسبك، ونتحدث عن متجرك وهدفك وما يحتاجه مشروعك الآن.</p>
            ${definitions([
              { term: "المدة", text: `${booking.minutes} دقيقة` },
              { term: "الطريقة", text: "مكالمة هاتفية أو Google Meet" },
              { term: "تخرج بـ", text: "فهم أوضح لوضعك، والخطوة التالية المناسبة لك" },
            ], "bk-facts")}
            <p>لا تجد وقتًا مناسبًا؟</p>
            <div class="acts">${waLine("اقترح وقتًا على واتساب", { message: "مرحبًا صهيل، أرغب في حجز اجتماع، والوقت المناسب لي: " })}</div>
          </div>
          <form class="ask-form" id="bookForm" action="booked.html" method="get" novalidate>
            <noscript><p>اختيار الموعد يحتاج تفعيل JavaScript. يمكنك حجز موعدك مباشرة على واتساب.</p></noscript>
            <fieldset class="fld"><legend>اليوم</legend><div class="days" id="b-days" aria-describedby="e-day"></div><p class="err" id="e-day" hidden>اختر يوم الاجتماع.</p></fieldset>
            <fieldset class="fld"><legend>الساعة <small>(بتوقيت الرياض)</small></legend><p class="form-note" id="b-hint">اختر اليوم لتظهر الأوقات.</p><div class="times" id="b-times" aria-describedby="e-time"></div><p class="err" id="e-time" hidden>اختر ساعة الاجتماع.</p></fieldset>
            <fieldset class="fld"><legend>كيف نلتقي؟</legend><div class="ways-2">${pick("method", "phone", "مكالمة هاتفية", true)}${pick("method", "meet", "Google Meet")}</div></fieldset>
            <div class="fld-2">
              ${field({ id: "b-name", label: "اسمك", error: "اكتب اسمك لنعرف من نخاطب.", input: { type: "text", autocomplete: "name", required: true } })}
              ${field({ id: "b-phone", label: "رقم الجوال", error: "اكتب رقم جوال صحيحًا، مثل 05xxxxxxxx.", input: { type: "tel", inputmode: "tel", autocomplete: "tel", dir: "ltr", required: true } })}
            </div>
            ${field({ id: "b-link", label: "رابط متجرك أو حسابك", optional: true, input: { type: "text", inputmode: "url", autocomplete: "url", dir: "ltr" } })}
            ${serviceSelect("b-service", bookGroups)}
            <button class="btn-main" type="submit">أرسل طلب الحجز</button>
            <p class="err" id="b-error" role="alert" hidden></p>
            <p class="form-note" id="b-note">${booking.endpoint ? "نستخدم بياناتك لتأكيد الموعد والتواصل بشأنه." : "تفتح رسالة الموعد جاهزة في واتساب، ويثبت الموعد بعد ردنا عليك."} <a href="privacy.html">سياسة الخصوصية</a></p>
          </form>
        </div>
      </section>
      <script type="application/json" id="bookConfig">${JSON.stringify(booking)}</script>`;

// النص الأساسي هو حالة من يفتح الصفحة بلا حجز. js/booking.js يبدّله حسب نتيجة الطلب
export const bookedPage = `
      <section class="hero bl-hero bd-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1 id="d-title">لا يوجد حجز في هذه الصفحة</h1>
            <p id="d-text">اختر موعدًا أولًا، وتظهر تفاصيله هنا.</p>
            <div id="d-info" hidden>
              ${definitions([
                { term: "اليوم", text: '<span id="d-day"></span>' },
                { term: "الساعة", text: '<span id="d-time"></span>' },
                { term: "الطريقة", text: '<span id="d-method"></span>' },
              ], "rows")}
            </div>
            <div class="acts" id="d-empty">${bookButton()}</div>
            <div class="acts" id="d-acts" hidden>${waLine("أرسل الموعد على واتساب").replace("btn-line", "btn-main").replace("<a ", '<a id="d-wa" target="_blank" rel="noopener" ')}<a class="btn-line" id="d-google" href="book.html" target="_blank" rel="noopener">أضفه إلى تقويم Google</a><a class="btn-line" id="d-ics" href="book.html" download="saheel-meeting.ics">أضفه إلى تقويم الجوال</a></div>
            <p class="bd-change" id="d-change" hidden><a href="book.html">اختر موعدًا آخر</a></p>
          </div>
        </div>
      </section>

      <section class="next">
        <div class="container-fluid">
          <h2>جهّز هذه الثلاثة قبل الاجتماع</h2>
          ${steps([
            { name: "رابط متجرك أو حسابك", text: "نطّلع عليه قبل أن نتحدث، فلا يضيع وقتك في الشرح." },
            { name: "هدفك الأول", text: "مبيعات أكثر، أو ظهور أفضل، أو هوية جديدة. اختر الأهم الآن." },
            { name: "ما جرّبته من قبل", text: "حملات أو جهات عملت معها، وما نجح منها وما لم ينجح." },
          ])}
        </div>
      </section>`;
