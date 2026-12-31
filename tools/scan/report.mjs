// صفحة التقرير للفريق. كل نص جاء من المتجر يمر على esc، لأنه من خارجنا
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const font = (f) => readFileSync(fileURLToPath(new URL(`../../fonts/${f}.woff2`, import.meta.url))).toString("base64");
const level = { 3: "مهم", 2: "متوسط", 1: "بسيط" };

export const draftReply = ({ name, host, top }) => [
  `مرحبًا ${name || "[اسم العميل]"}، معك فريق صهيل. راجعنا متجرك ${host}، وهذه أهم الملاحظات:`,
  "",
  ...top.map((n, i) => `${i + 1}. ${n.say}`),
  ...(top.length ? [] : ["[لم تجد الأداة ملاحظة مؤكدة. اكتب ملاحظاتك بعد تصفح المتجر]"]),
  "",
  "إذا رغبت، نشرح لك طريقة إصلاحها في اجتماع قصير.",
].join("\n");

export const reportHtml = (r) => {
  const row = (term, text) => `<div><dt>${term}</dt><dd>${text}</dd></div>`;
  const unsure = r.top.some((n) => !n.sure);
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'nonce-scan'">
<title>فحص ${esc(r.host)}</title><style>
@font-face{font-family:Saheel;font-weight:400 700;size-adjust:116%;src:url(data:font/woff2;base64,${font("alyamama-arabic")}) format("woff2");unicode-range:U+0600-06FF,U+200C-200E,U+FB50-FEFC}
@font-face{font-family:Saheel;font-weight:400 700;src:url(data:font/woff2;base64,${font("figtree-latin")}) format("woff2");unicode-range:U+0000-00FF,U+2000-206F}
*{box-sizing:border-box}body{margin:0;background:#f7f1e3;color:#0d2b20;font:400 16px/1.8 Saheel,Tahoma,sans-serif}
header{background:#00432f;color:#f7f1e3;padding:36px 0}main,header>div{width:min(1120px,calc(100% - 40px));margin-inline:auto}
h1{margin:0;font-size:1.9rem;line-height:1.4;overflow-wrap:anywhere}h2{margin:0 0 14px;font-size:1.35rem;color:#00432f}h3{margin:0 0 4px;font-size:1.08rem}p{margin:0}
main{padding-block:36px 64px;display:grid;gap:44px}.two{display:grid;grid-template-columns:1fr 260px;gap:40px;align-items:start}.two>*{min-width:0}
textarea{width:100%;min-height:270px;padding:18px;border:1px solid #b9a77f;border-radius:8px;background:#fff;color:inherit;font:inherit;resize:vertical}
button{margin-top:10px;padding:11px 26px;border:0;border-radius:6px;background:#00432f;color:#fff;font:inherit;font-weight:600;cursor:pointer}button:focus-visible,textarea:focus-visible,a:focus-visible{outline:3px solid #a47b32;outline-offset:2px}
.shot{width:100%;border-radius:14px;border:1px solid #d8c9a3;display:block}figure{margin:0}figcaption{margin-top:8px;font-size:.9rem}
ol{list-style:none;margin:0;padding:0}li{padding:18px 0;border-top:1px solid #d8c9a3}li .tags{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:.88rem;margin-bottom:4px}li b.w3{color:#9a2a16}li b.w2{color:#7a5410}
li p{overflow-wrap:anywhere}li p+p{margin-top:2px}.hand{color:#7a5410;font-weight:600}dl{margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:4px 32px}dl div{padding:10px 0;border-top:1px solid #d8c9a3}dt{font-size:.9rem}dd{margin:0;font-weight:600;overflow-wrap:anywhere}
.tip{padding:14px 18px;border-radius:8px;background:#e9dcbc}ul{margin:0;padding-inline-start:22px}a{color:#00523b}
@media(max-width:760px){.two{grid-template-columns:1fr}.two figure{max-width:260px}}@media print{button{display:none}}
</style></head><body><header><div><h1>فحص متجر <bdi dir="ltr">${esc(r.host)}</bdi></h1><p>${esc(r.when)}، المنصة: ${esc(r.platform)}. للاستخدام الداخلي.</p></div></header><main>
<section class="two"><div><h2>مسودة الرد</h2>${unsure ? '<p class="tip">في المسودة ملاحظات عليها «تأكد بنفسك» في القائمة. افتح المتجر وراجعها قبل الإرسال.</p><br>' : ""}
<textarea id="t" aria-label="مسودة الرد">${esc(r.reply)}</textarea><button type="button" id="c">انسخ الرد</button> <span id="s" role="status"></span></div>
${r.image ? `<figure><img class="shot" alt="أول شاشة من المتجر على الجوال" src="data:image/jpeg;base64,${r.image}"><figcaption>أول شاشة على الجوال</figcaption></figure>` : ""}</section>
<section><h2>كل الملاحظات (${r.notes.length})</h2>${r.notes.length ? `<ol>${r.notes.map((n) => `<li><div class="tags"><b class="w${n.weight}">${level[n.weight]}</b><span>${esc(n.serviceName)}</span>${n.sure ? "" : '<span class="hand">تأكد بنفسك</span>'}</div><h3>${esc(n.title)}</h3><p>ما ظهر: ${esc(n.saw)}</p><p>الحل: ${esc(n.fix)}</p></li>`).join("")}</ol>` : "<p>لم تجد الأداة مشكلة في النقاط التي تفحصها. هذا لا يعني أن المتجر بلا ملاحظات، فتصفّحه بنفسك.</p>"}</section>
<section><h2>أرقام الفحص</h2><dl>
${row("ظهور المحتوى الأساسي", r.lcp ? `${(r.lcp / 1000).toFixed(1)} ثانية` : "لم يُقَس")}${row("حجم التحميل الأول", `${(r.bytes / 1048576).toFixed(1)} م.ب في ${r.count} طلب`)}${row("أدوات القياس التي ظهرت", esc(r.tools.map((t) => t.name + (t.ids.length ? ` (${t.ids.join("، ")})` : "")).join("، ") || "لا شيء"))}${row("خريطة الموقع", r.sitemap ? `موجودة، ${r.sitemap.count} رابط في الملف الأول` : r.sitemap === false ? "لم نجدها" : "لم نتمكن من فحصها")}${row("عنوان الرئيسية", esc(r.title || "فارغ"))}${row("صفحة المنتج", /^https?:/.test(r.product ?? "") ? `<a href="${esc(r.product)}" target="_blank" rel="noopener noreferrer">افتح الصفحة التي فُحصت</a>` : "لم نفحصها")}</dl></section>
<section><h2>راجعها بنفسك، فالأداة لا تراها</h2><ul><li>خطوات الدفع: كم خطوة، وهل يظهر سعر الشحن قبل آخر خطوة؟</li><li>وسائل الدفع: مدى وApple Pay والتقسيط.</li><li>جودة صور المنتجات ووصفها، وهل ترد على سؤال المشتري؟</li><li>التوثيق والسجل التجاري في أسفل المتجر.</li><li>هل يسجّل البكسل الطلب نفسه؟ يحتاج صلاحية من صاحب المتجر.</li></ul></section>
<section class="tip"><p>السرعة قياس واحد من هذا الجهاز على شبكة بطيئة محاكاة، وتختلف من مرة إلى أخرى. <a href="https://pagespeed.web.dev/analysis?url=${encodeURIComponent(r.url)}" target="_blank" rel="noopener noreferrer">أكّدها بأداة PageSpeed</a> قبل أن تذكرها للعميل. وبعض أدوات القياس الظاهرة قد تخص المنصة نفسها. وغياب أداة قياس قد يعني أنها تنتظر موافقة الزائر.${r.partial ? ` ${esc(r.partial)}` : ""}</p><p>أرسل الرد لمن طلب الفحص فقط. ومراسلة متجر لم يطلب تحتاج موافقة مسبقة وفق نظام حماية البيانات الشخصية.</p></section>
</main><script nonce="scan">document.getElementById("c").onclick=async()=>{const t=document.getElementById("t");let ok=true;try{await navigator.clipboard.writeText(t.value)}catch{t.select();ok=document.execCommand("copy")}document.getElementById("s").textContent=ok?"تم النسخ":"حدّد النص وانسخه"}</script></body></html>`;
};
