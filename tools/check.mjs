// صفحة فحص المتجر المجاني. السلوك في js/booking.js، والعقد مع الـbackend في docs/BOOKING.md
import { bookButton, definitions, field, lineButton, pick, steps } from "./components.mjs";

export const check = {
  // مدة الرد التي تلتزم بها صهيل، وتحتاج متابعة يومية للطلبات. الفارغ لا يعد الزائر بمدة
  reply: "خلال 24 ساعة",
  problems: [
    { id: "visits", name: "الزيارات قليلة" },
    { id: "sales", name: "زيارات بلا مبيعات" },
    { id: "ads", name: "الإعلانات مكلفة" },
    { id: "unsure", name: "لا أعرف السبب" },
  ],
  // فارغ: الطلب رسالة واتساب. بعد الـbackend: "/api/store-checks"
  endpoint: "",
};
export const checkLine = lineButton("افحص متجرك مجانًا", "store-check.html");

export const checkPage = `
      <section class="hero ct-hero bk-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>افحص متجرك مجانًا</h1>
            <p>أرسل رابط متجرك، ونرد عليك بثلاث ملاحظات محددة يمكنك العمل عليها.</p>
            ${definitions([
              { term: "التكلفة", text: "مجاني، ولا يلزمك بأي خدمة" },
              { term: "من يفحص", text: "شخص من فريقنا يتصفح متجرك كما يتصفحه عميلك" },
              { term: "الرد", text: `على واتساب${check.reply ? " " + check.reply : ""}` },
            ], "bk-facts")}
          </div>
          <form class="ask-form" id="checkForm" novalidate>
            <noscript><p>إرسال النموذج يحتاج تفعيل JavaScript. يمكنك إرسال رابط متجرك مباشرة على واتساب.</p></noscript>
            ${field({ id: "c-link", label: "رابط متجرك", error: "اكتب رابط المتجر، مثل example.com", input: { type: "text", inputmode: "url", autocomplete: "url", dir: "ltr", required: true } })}
            <fieldset class="fld"><legend>ما أكثر ما يقلقك الآن؟</legend><div class="ways-2">${check.problems.map((p) => pick("problem", p.id, p.name, p.id === "unsure")).join("")}</div></fieldset>
            <div class="fld-2">
              ${field({ id: "c-name", label: "اسمك", error: "اكتب اسمك لنعرف من نخاطب.", input: { type: "text", autocomplete: "name", required: true } })}
              ${field({ id: "c-phone", label: "رقم الجوال", error: "اكتب رقم جوال صحيحًا، مثل 05xxxxxxxx.", input: { type: "tel", inputmode: "tel", autocomplete: "tel", dir: "ltr", required: true } })}
            </div>
            <button class="btn-main" type="submit">أرسل متجري للفحص</button>
            <p class="err" id="c-error" role="alert" hidden></p>
            <p class="done" id="c-done" role="status"></p>
            <p class="form-note">${check.endpoint ? "نستخدم بياناتك لفحص متجرك والرد عليك." : "تفتح الرسالة جاهزة في واتساب، ويبدأ الفحص بعد أن ترسلها."} <a href="privacy.html">سياسة الخصوصية</a></p>
          </form>
        </div>
      </section>
      <script type="application/json" id="checkConfig">${JSON.stringify({ endpoint: check.endpoint })}</script>

      <section class="read st-read">
        <div class="container-fluid">
          <h2>أين ننظر في متجرك؟</h2>
          ${definitions([
            { term: "على الجوال", text: "هل يصل الزائر إلى المنتج وزر الشراء بسهولة؟" },
            { term: "صفحة المنتج", text: "هل تجيب الصور والوصف والسعر عن أسئلة المشتري؟" },
            { term: "خطوات الدفع", text: "هل تظهر تكلفة الشحن وطرق الدفع قبل الخطوة الأخيرة؟" },
            { term: "الظهور في البحث", text: "هل عناوين المنتجات ووصفها مكتوبة بكلمات عميلك؟" },
          ], "rows")}
        </div>
      </section>

      <section class="next">
        <div class="container-fluid">
          <h2>ماذا يحدث بعد الإرسال؟</h2>
          ${steps([
            { name: "نتصفح متجرك", text: "من الصفحة الرئيسية حتى خطوات الدفع. ولا نطلب منك كلمة مرور أو صلاحية." },
            { name: "نرسل ثلاث ملاحظات", text: "كل ملاحظة تذكر المشكلة ومكانها وما نقترحه لها." },
            { name: "القرار لك", text: "نفّذها بنفسك، أو احجز اجتماعًا نشرح لك فيه كيف نساعدك." },
          ])}
          <div class="acts">${bookButton("أفضّل اجتماعًا مباشرة", { ink: true })}</div>
        </div>
      </section>`;
