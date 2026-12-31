// بيانات الثقة: الشركة، وقصص المتاجر، والباقات. كل ما ينتظر العميل مكانه هنا فقط
// في المعاينة يظهر الناقص معلّمًا. وفي نسخة النشر (SITE_URL) لا تظهر القصة ولا الباقات قبل اعتمادها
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
