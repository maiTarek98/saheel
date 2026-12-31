// بيانات الثقة: الشركة، وقصص المتاجر، والباقات. كل ما ينتظر العميل مكانه هنا فقط
// في المعاينة يظهر الناقص معلّمًا. وفي نسخة النشر (SITE_URL) لا تظهر القصة ولا الباقات قبل اعتمادها
import { existsSync } from "node:fs";
import { services } from "./services.mjs";
import { shops } from "./works.mjs";

export const live = Boolean(process.env.SITE_URL);

/* ---------- الشركة: الفارغ لا يظهر في نسخة النشر ---------- */
export const company = {
  hours: "السبت إلى الخميس، من 10 صباحًا إلى 6 مساءً بتوقيت الرياض",
  legal_name: "",
  cr: "", // رقم السجل التجاري
  vat: "", // الرقم الضريبي
  city: "",
  email: "",
};
export const companyLabels = { legal_name: "الاسم النظامي", cr: "السجل التجاري", vat: "الرقم الضريبي", city: "المدينة", email: "البريد" };

/* ---------- القصص ----------
   problem: كيف كان الوضع قبل العمل. did: [الخدمة من services.mjs، ماذا فعلنا]
   approved: true بعد موافقة صاحب المتجر على النشر */
const empty = { approved: false, problem: "", did: [] };
export const stories = {
  coffeetak: { ...empty },
  lataif: { ...empty },
  maria: { ...empty },
  allure: { ...empty },
};
for (const [slug, s] of Object.entries(stories)) for (const [id] of s.did) if (!services[id]) throw new Error(`خدمة غير معروفة في قصة ${slug}: ${id}`);
export const storyReady = (slug) => { const s = stories[slug]; return Boolean(s.approved && s.problem && s.did.length); };
export const storyFile = (slug) => `result-${slug}.html`;
export const shownStories = shops.filter(([slug]) => !live || storyReady(slug));
export const hasStory = (slug) => shownStories.some(([s]) => s === slug);

/* ---------- الباقات: مقترح من خدمات الموقع ----------
   from: أقل سعر بالريال، وper: "شهريًا" أو "للمشروع". بدون from يظهر أن السعر بعد الاجتماع */
export const packagesApproved = false;
export const packages = [
  { id: "launch", name: "باقة الانطلاقة", fit: "مشروع جديد يحتاج هوية ومتجرًا قبل أول إعلان.", services: ["branding", "design", "stores", "analytics"], from: null, per: "للمشروع" },
  { id: "growth", name: "باقة النمو", fit: "متجر يبيع الآن، ويريد مبيعات أكثر من إعلاناته وزياراته.", services: ["ads", "social", "cro", "analytics"], from: null, per: "شهريًا" },
  { id: "search", name: "باقة الظهور", fit: "متجر يعتمد على الإعلان وحده، ويريد أن يجده الناس في البحث.", services: ["seo", "google", "analytics"], from: null, per: "شهريًا" },
];
export const showPackages = packagesApproved || !live;

/* ---------- صفحتا سلة وزد: true بعد أن تؤكد صهيل أنها تقدّم ما فيهما. المحتوى في tools/platforms.mjs ---------- */
export const platformsApproved = { salla: false, zid: false };
export const platforms = [
  { id: "salla", file: "salla-marketing.html", name: "تسويق متاجر سلة", line: "روابط وصفحات وتتبع مضبوطة، ثم إعلان يُقاس.", art: "stores" },
  { id: "zid", file: "zid-marketing.html", name: "تسويق متاجر زد", line: "مراجعة الإعدادات والباقة، ثم الظهور والحملات.", art: "analytics" },
];
export const shownPlatforms = platforms.filter((p) => platformsApproved[p.id] || !live);

/* ---------- أعمالنا: هوية وتصميم وموشن. الصفحة في tools/portfolio.mjs ----------
   لإضافة عمل: ضع الصورة في images/portfolio/<id>.webp، ثم أضف سطرًا هنا. أول القائمة يظهر أولًا
   { id: "name", type: "branding", shape: "wide", client: "اسم العميل", line: "سطر عن العمل", alt: "وصف ما في الصورة", approved: true }
   type:  branding أو design أو motion
   shape: wide بمقاس 1600×900، أو square بمقاس 900×900
   video: للموشن فقط واختياري، مثل "images/portfolio/name.mp4"، وتبقى الصورة غلافًا له
   approved: true بعد موافقة صاحب العمل. وتظهر الصفحة في نسخة النشر عند اكتمال العدد الأدنى */
export const portfolio = [];
export const portfolioMin = 6;
export const portfolioTypes = { branding: "هوية", design: "تصميم", motion: "موشن" };
for (const w of portfolio) {
  for (const k of ["id", "client", "line", "alt"]) if (!w[k]) throw new Error(`عمل ناقص في portfolio: ${w.id ?? "بلا id"} يحتاج ${k}`);
  if (!portfolioTypes[w.type] || !["wide", "square"].includes(w.shape)) throw new Error(`type أو shape غير معروف في portfolio: ${w.id}`);
  for (const f of [`images/portfolio/${w.id}.webp`, w.video]) if (f && !existsSync(new URL(`../${f}`, import.meta.url))) throw new Error(`ملف ناقص للعمل ${w.id}: ${f}`);
}
const okWorks = portfolio.filter((w) => w.approved);
export const portfolioReady = okWorks.length >= portfolioMin;
export const shownWorks = live ? okWorks : portfolio;
export const showPortfolio = portfolioReady || !live;

/* ---------- تقويم المواسم: true بعد مراجعة النصوص. المحتوى في tools/seasons.mjs ---------- */
export const calendarApproved = false;
export const showCalendar = calendarApproved || !live;
