// مكوّنات الموقع: كل شكل متكرر له دالة واحدة هنا، وتقابل partial واحدًا في الـbackend.
// الدوال تأخذ بيانات جاهزة فقط ولا تعرف مصدرها. الشرح والحقول في docs/COMPONENTS.md، والمعاينة في components.html
export const phone = { href: "tel:+966565362089", text: '<bdi dir="ltr">+966 56 536 2089</bdi>' };
export const WA = "https://wa.me/966565362089";
const icon = (name) => `<i class="bi bi-${name}" aria-hidden="true"></i>`;

/* ---------- الأزرار ---------- */
// الزر الرئيسي في الموقع: يفتح صفحة الحجز. service يختار الخدمة مسبقًا، وink للأقسام الفاتحة
const calendar = '<svg class="bi" viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1.7 14.3V7.8a6.3 6.3 0 0 1 12.6 0v6.5zM1.7 8.6h12.6M5.4 11.5h1.4M9.2 11.5h1.4" /></svg>';
export const bookButton = (text = "احجز اجتماعك", { service = "", ink = false, cls = "btn-main" } = {}) =>
  `<a class="${cls}${ink ? " ink" : ""}" href="book.html${service ? "?service=" + service : ""}">${calendar}${text}</a>`;
// واتساب: زر رئيسي للأسئلة السريعة، وwaLine بجانب زر الحجز
export const waButton = (text, { message = "", ink = false } = {}) =>
  `<a class="btn-main${ink ? " ink" : ""}" href="${WA}${message ? "?text=" + encodeURIComponent(message) : ""}">${icon("whatsapp")}${text}</a>`;
export const waLine = (text = "اسألنا على واتساب", { message = "" } = {}) =>
  `<a class="btn-line" href="${WA}${message ? "?text=" + encodeURIComponent(message) : ""}">${icon("whatsapp")}${text}</a>`;
export const lineButton = (text, href, name = "arrow-left") => `<a class="btn-line" href="${href}">${text}${icon(name)}</a>`;
export const phoneButton = (text = phone.text) => `<a class="btn-line" href="${phone.href}">${icon("telephone")}${text}</a>`;

/* ---------- الصور ---------- */
// first للصورة الرئيسية أعلى الصفحة فقط. lazy = false لصور أخرى ظاهرة من البداية
export const image = ({ src, srcset, sizes, alt = "", width, height, first = false, lazy = true }) =>
  `<img src="${src}"${srcset ? ` srcset="${srcset}" sizes="${sizes}"` : ""} alt="${alt}" width="${width}" height="${height}" ${first ? 'fetchpriority="high" ' : lazy ? 'loading="lazy" ' : ""}/>`;

/* ---------- الكارت: واحد للخدمات والمسارات والمقالات ----------
   الكلاسات tile وليس card، لأن Bootstrap له كلاس .card بتنسيقه
   shape: arch (قوس) أو cover (مربع). meta اختياري. tag حسب ترتيب العناوين في الصفحة */
export const card = ({ href, title, text, image: img, shape = "arch", meta = [], tag = "h3" }) => `            <li class="tile">
              <span class="tile-media ${shape}">${image(img)}</span>
              <div class="tile-body">
${meta.length ? `                ${metaLine(meta)}\n` : ""}                <${tag} class="tile-title"><a href="${href}">${title}</a></${tag}>
                <p>${text}</p>
              </div>
            </li>`;
// layout: slider أو 4 أو 3 أو posts أو rows. الكارت نفسه لا يتغير، الحاوية هي التي ترتّبه
export const cards = (layout, items, attrs = "") => `<ul class="tiles tiles-${layout}"${attrs}>
${items.map(card).join("\n")}
          </ul>`;
export const metaLine = (items) => `<div class="post-meta">${items.map((x) => (x.startsWith("<time") ? x : `<span>${x}</span>`)).join("")}</div>`;

/* ---------- كارت المتجر وأرقامه ---------- */
export const number = (v) => `<bdi dir="ltr">${v}</bdi>`;
export const stats = (items, cls = "stats") =>
  `<dl class="${cls}">${items.map(({ label, value, unit, big }) => `<div${big ? ' class="big"' : ""}><dt>${label}</dt><dd>${number(value)}${unit ? ` <small>${unit}</small>` : ""}</dd></div>`).join("")}</dl>`;
export const storeCard = ({ slug, name, category, image: img, stats: s, href = "", anchor = false, on = false }) => `          <article class="store${on ? " on" : ""}"${anchor ? ` id="${slug}"` : ""}>
            ${image(img)}
            <div class="store-body">
              <h3>${name}</h3><p>${category}</p>
              ${stats(s)}${href ? `\n              <div class="acts">${lineButton(`قصة ${name}`, href)}</div>` : ""}
            </div>
          </article>`;

/* ---------- الباقة ---------- */
// from فارغ: السعر بعد الاجتماع. services روابط لصفحات الخدمات
export const packageCard = ({ id, name, fit, services, from, per }) => `            <li class="pack">
              <h3>${name}</h3>
              <p>${fit}</p>
              <p class="pack-price">${from ? `تبدأ من <b>${number(from.toLocaleString("en-US"))}</b> ريال ${per}` : "السعر بعد الاجتماع"}</p>
              <ul>${services.map((s) => `<li>${icon("check2")}<a href="${s.href}">${s.name}</a></li>`).join("")}</ul>
              ${bookButton("احجز لهذه الباقة", { service: `pack-${id}` })}
            </li>`;

/* ---------- عمل من أعمالنا ---------- */
const workSize = { wide: [1600, 900], square: [900, 900] };
export const workCard = ({ id, type, typeName, shape, client, line, alt, video }) => {
  const [width, height] = workSize[shape];
  const src = `images/portfolio/${id}.webp`;
  return `            <li class="wk-item ${shape}" data-kind="${type}">
              <div class="wk-media">${video ? `<video src="${video}" poster="${src}" width="${width}" height="${height}" controls preload="none" playsinline aria-label="${alt}"></video>` : image({ src, alt, width, height })}</div>
              <h3>${client}</h3>
              <p><b>${typeName}</b>${line}</p>
            </li>`;
};
// مكان عمل لم يصل بعد، في المعاينة فقط
export const workSlot = ({ type, typeName, shape }) => `            <li class="wk-item slot ${shape}" data-kind="${type}">
              <div class="wk-media"><span>مكان عمل: ${typeName}<bdi dir="ltr">${workSize[shape].join(" × ")}</bdi></span></div>
              <h3>${todo("اسم العميل")}</h3>
              <p><b>${typeName}</b>${todo("سطر عن العمل")}</p>
            </li>`;

/* ---------- ما ينتظر العميل: يظهر في المعاينة فقط ---------- */
export const todo = (text) => `<mark class="todo">${text}</mark>`;
export const draftNote = (text) => `<aside class="tip draft"><p>${text}</p></aside>`;

/* ---------- نصوص متكررة ---------- */
export const definitions = (items, cls = "") =>
  `<dl${cls ? ` class="${cls}"` : ""}>${items.map(({ term, text }) => `<div><dt${/^[A-Z]/.test(term) ? ' dir="ltr"' : ""}>${term}</dt><dd>${text}</dd></div>`).join("")}</dl>`;
export const steps = (items) => `<ol>${items.map(({ name, text }) => `<li><h3>${name}</h3><p>${text}</p></li>`).join("")}</ol>`;
// مضمار بمحطات: رحلة الشراكة وخطة الموسم. when نص التاريخ، وfrom وto لتمييز الأسبوع الحالي. مرة واحدة في الصفحة
export const track = (items) => `<ol class="track-line" id="trackLine">
${items
  .map(
    ({ name, text, when, from, to, details }) => `            <li${from ? ` data-from="${from}" data-to="${to}"` : ""}>
              <div class="st"><h3>${name}</h3><p>${text}</p>${when ? `<p class="st-when">${when}</p>` : ""}</div>
              <dl>${details.map((d) => `<div><dt>${d.term}</dt><dd>${d.text}</dd></div>`).join("")}</dl>
            </li>`,
  )
  .join("\n")}
          </ol>`;
export const quotes = (items) =>
  `<div class="quotes">${items.map(({ text, name }) => `<figure><blockquote>${text}</blockquote><figcaption>${name}</figcaption></figure>`).join("")}</div>`;
// id فريد في الصفحة. open: أول سؤال مفتوح
export const accordion = ({ id, items, open = false }) => `<div class="accordion" id="${id}">
${items
  .map(({ question, answer }, i) => {
    const on = open && i === 0;
    const q = `${id}-${i + 1}`;
    return `            <div class="accordion-item">
              <h3 class="accordion-header"><button class="accordion-button${on ? "" : " collapsed"}" type="button" data-bs-toggle="collapse" data-bs-target="#${q}" aria-expanded="${on}" aria-controls="${q}">${question}</button></h3>
              <div id="${q}" class="accordion-collapse collapse${on ? " show" : ""}" data-bs-parent="#${id}"><div class="accordion-body">${answer}</div></div>
            </div>`;
  })
  .join("\n")}
          </div>`;

/* ---------- النماذج ---------- */
// input: خصائص الحقل كما هي. رسالة الخطأ تظهر من js عند الحاجة
export const field = ({ id, label, optional = false, error = "", tag = "input", input = {} }) => {
  const attrs = Object.entries(input).map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${v}"`)).join("");
  const more = error ? ` aria-describedby="e-${id}"` : "";
  return `<div class="fld"><label for="${id}">${label}${optional ? " <small>(اختياري)</small>" : ""}</label>${tag === "textarea" ? `<textarea id="${id}"${attrs}${more}></textarea>` : `<input id="${id}"${attrs}${more} />`}${error ? `<p class="err" id="e-${id}" hidden>${error}</p>` : ""}</div>`;
};
// اختيار واحد بشكل زر. on: المختار من البداية
export const pick = (name, value, text, on = false) => `<label class="pick"><input type="radio" name="${name}" value="${value}"${on ? " checked" : ""} /><span>${text}</span></label>`;
export const serviceSelect = (id, groups) => `<div class="fld"><label for="${id}">الخدمة</label><select id="${id}"><option value="">لا أعرف بعد، رشّحوا لي</option>
${groups.map((g) => `              <optgroup label="${g.name}">${g.items.map((s) => `<option value="${s.id}">${s.name}</option>`).join("")}</optgroup>`).join("\n")}
            </select></div>`;

/* ---------- التنقل ---------- */
export const linkList = (items) => `<ul>${items.map(({ href, name }) => `<li><a href="${href}">${name}</a></li>`).join("")}</ul>`;
export const socialLink = ({ href, name, icon: i }) => `<a href="${href}" target="_blank" rel="noopener" aria-label="${name}">${icon(i)}</a>`;
// مجموعات الخدمات: نفسها في قائمة الديسكتوب (بصورة) وقائمة الموبايل (بدونها)
export const menuGroup = ({ href, name, image: img, links }) => `<div><a class="mega-path" href="${href}">${img ? image(img) : ""}${name}</a>${linkList(links)}</div>`;
// متجر بصورته داخل قائمة «نتائجنا» على الديسكتوب
export const menuShot = ({ href, name, category, image: img }) => `<a class="shot" href="${href}">${image(img)}<b>${name}</b><span>${category}</span></a>`;
export const crumbs = (items) =>
  `<nav class="crumbs" aria-label="مسار الصفحة">${items.map(({ href, name }) => `<a href="${href}">${name}</a>`).join(icon("chevron-left"))}</nav>`;
export const toc = (title, items) => `<nav class="toc" aria-labelledby="toc-h">
              <h2 id="toc-h">${title}</h2>
              <ol>
${items.map(({ id, name }) => `                <li><a href="#${id}">${name}</a></li>`).join("\n")}
              </ol>
            </nav>`;

/* ---------- أقسام كاملة ---------- */
// هيرو بسيط بلا صورة: المدونة وصفحات الترقيم والخصوصية
export const plainHero = (title, text = "") => `
      <section class="hero bl-hero">
        <div class="container-fluid">
          <div class="hero-txt">
            <h1>${title}</h1>${text ? `\n            <p>${text}</p>` : ""}
          </div>
        </div>
      </section>`;
// عنوان جانبي وبجانبه كروت بالعرض: مسارات الخدمات و«اقرأ أيضًا»
export const listSection = ({ title, text, items, id = "", cls = "" }) => `
      <section class="sv-path${cls ? " " + cls : ""}"${id ? ` id="${id}" aria-labelledby="h-${id}"` : ""}>
        <div class="container-fluid">
          <div class="sv-head"><h2${id ? ` id="h-${id}"` : ""}>${title}</h2><p>${text}</p></div>
          ${cards("rows", items)}
        </div>
      </section>`;
export const proof = ({ title, text, value, unit = "", button }) => `
      <section class="ab-proof">
        <div class="container-fluid">
          <div><h2>${title}</h2><p class="lead">${text}</p></div>
          <p class="sum"><b>${number(value)}</b>${unit ? ` ${unit}` : ""}</p>
          <div class="acts">${button}</div>
        </div>
      </section>`;
export const voices = ({ title, text, items, button = "", id = "" }) => `
      <section class="voices"${id ? ` id="${id}"` : ""}>
        <div class="container-fluid">
          <h2>${title}</h2>
          <p class="lead">${text}</p>
          ${quotes(items)}${button ? `\n          <div class="acts">${button}</div>` : ""}
        </div>
      </section>`;
// قسم البوابة في آخر كل صفحة
export const cta = ({ title, text = "", buttons, id = "" }) => `
      <section class="cta"${id ? ` id="${id}"` : ""}>
        <div class="container-fluid">
          <h2>${title}</h2>${text ? `\n          <p>${text}</p>` : ""}
          <div class="acts">${buttons.join("")}</div>
        </div>
      </section>`;
