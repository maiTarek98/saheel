// حاسبة ROAS المجانية. الحساب كله في المتصفح (js/roas.js)، ولا يُحفظ أو يُرسل شيء إلا إذا اختار الزائر إرفاق أرقامه بالحجز
import { articles } from "./articles.mjs";
import { articleFile, readMore } from "./blog.mjs";
import { bookButton, cta, definitions, field, lineButton, number } from "./components.mjs";
import { checkLine } from "./check.mjs";

export const roasFile = "roas-calculator.html";
// أرقام المثال الظاهرة عند فتح الصفحة، ومعها نتيجتها كي تُقرأ بلا JavaScript
const sample = { spend: 1000, sales: 4000, margin: 40 };
const even = 100 / sample.margin;
const roas = sample.sales / sample.spend;
const profit = (sample.sales * sample.margin) / 100 - sample.spend;
const most = (sample.sales * sample.margin) / 100;
const scale = Math.max(roas, even) * 1.25;
const two = (n) => n.toFixed(2);
const sar = (n) => n.toLocaleString("en-US");

const guide = articles.find((a) => a.slug === "how-to-calculate-roas");
const more = ["how-to-calculate-roas", "visits-without-sales", "weekly-store-metrics"].map((s) => articles.find((a) => a.slug === s));
const money = (id, label, value, error) => field({ id, label, error, input: { type: "text", inputmode: "decimal", autocomplete: "off", dir: "ltr", ...(value === "" ? {} : { value }) } });

export const roasPage = `
      <section class="hero ct-hero bk-hero ro-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>حاسبة العائد الإعلاني ROAS</h1>
            <p>اكتب ثلاثة أرقام من حملتك، واعرف هل ربحت منها أم خسرت.</p>
          </div>
          <form class="ask-form" id="roasForm" novalidate>
            <noscript><p>الحاسبة تحتاج تفعيل JavaScript. طريقة الحساب مشروحة أسفل الصفحة.</p></noscript>
            ${money("r-spend", "تكلفة الإعلان بالريال", sar(sample.spend), "اكتب رقمًا أكبر من صفر.")}
            ${money("r-sales", "المبيعات التي جاءت من الإعلان بالريال", sar(sample.sales), "اكتب رقمًا، أو صفرًا إن لم تأتِ مبيعات.")}
            ${money("r-margin", "هامش الربح قبل الإعلان %", sample.margin, "اكتب نسبة أكبر من صفر ولا تزيد على 100.")}
            <details class="ro-help">
              <summary>لا تعرف هامش ربحك؟ احسبه من منتج واحد</summary>
              <div class="fld-2">
                ${money("r-price", "سعر البيع", "", "")}
                ${money("r-cost", "تكلفة الطلب", "", "")}
              </div>
              <p class="form-note">تكلفة الطلب: المنتج والشحن والتغليف ورسوم الدفع.</p>
              <p class="err" id="r-low" role="status" hidden>التكلفة تساوي السعر أو تزيد عليه، فلا يبقى هامش للإعلان.</p>
            </details>
            <label class="ro-vat"><input type="checkbox" id="r-vat" /><span>المبيعات وسعر البيع يشملان ضريبة القيمة المضافة 15%</span></label>
            <button class="btn-main ro-go" type="submit">اعرض النتيجة</button>
            <p class="form-note" id="r-note">هذه أرقام مثال، غيّرها بأرقام حملتك. وتبقى أرقامك في جهازك.</p>
          </form>
          <div class="ro-out" id="roasOut" data-state="win">
            <p class="ro-num"><span>العائد الإعلاني</span><b id="r-roas" dir="ltr">${two(roas)}</b></p>
            <div class="ro-bar" id="r-bar" aria-hidden="true" style="--now:${(roas / scale) * 100}%;--even:${(even / scale) * 100}%"><i></i><span>التعادل</span></div>
            <div role="status">
              <p class="ro-say" id="r-say">حملتك رابحة</p>
              <p id="r-why">تبقى لك ${number(sar(profit))} ريال بعد تكلفة المنتجات والإعلان.</p>
            </div>
            <dl class="bk-facts">
              <div><dt>نقطة التعادل</dt><dd id="r-even"><bdi dir="ltr">${two(even)}</bdi></dd></div>
              <div><dt>الربح بعد الإعلان</dt><dd id="r-profit"><bdi dir="ltr">${sar(profit)}</bdi> ريال</dd></div>
              <div><dt>أقصى تكلفة إعلان لهذه المبيعات</dt><dd id="r-most"><bdi dir="ltr">${sar(most)}</bdi> ريال</dd></div>
            </dl>
            <div class="acts" id="r-acts">${bookButton("ناقش أرقامك في اجتماع", { service: "ads" })}</div>
          </div>
        </div>
      </section>

      <section class="read st-read">
        <div class="container-fluid">
          <h2>كيف حسبنا النتيجة؟</h2>
          ${definitions([
            { term: "العائد الإعلاني", text: "المبيعات من الإعلان ÷ تكلفة الإعلان." },
            { term: "نقطة التعادل", text: "1 ÷ هامش الربح. عندها تغطي المبيعات تكلفتها وتكلفة الإعلان، بلا ربح ولا خسارة." },
            { term: "الربح بعد الإعلان", text: "المبيعات × هامش الربح، ثم نطرح تكلفة الإعلان. لا يشمل الرواتب والإيجار والمصاريف الثابتة." },
            { term: "قبل أن تحكم", text: "استخدم مبيعات الإعلان وحدها، واطرح الطلبات الملغاة والمرتجعة. وأيام قليلة لا تكفي لقرار." },
          ], "rows")}
          <div class="acts">${lineButton("اقرأ الشرح بالأمثلة", articleFile(guide))}</div>
        </div>
      </section>
${readMore("بعد أن تعرف رقمك", "مقالات تساعدك على تحسينه", more)}
${cta({ title: "الرقم عندك، والخطة نبنيها معًا", text: "نراجع حملاتك وصفحات متجرك، ونحدد من أين يبدأ التحسين.", buttons: [bookButton("احجز اجتماعك", { service: "ads" }), checkLine] })}`;
