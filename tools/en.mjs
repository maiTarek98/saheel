// يبني النسخة الإنجليزية في en/ من الصفحات العربية نفسها. يستدعيه tools/build.mjs في آخره. الشرح في docs/ENGLISH.md
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { articles } from "./articles.mjs";
import { site } from "./seo.mjs";
import { dict, missing, translateData, t, translateHtml, translateJs, used } from "./i18n/translate.mjs";

export const EN = "en/";
const scripts = ["main", "pages", "booking", "roas", "track"]; // سكربتات فيها نصوص تظهر للزائر
const LANG = /<a class="lang"[^>]*>[^<]*<\/a>/g;

/** زر اللغة. الصفحة العربية تشير إلى مقابلها في en/ والعكس */
export const langLink = (file, short) => `<a class="lang" href="${EN}${file}" hreflang="en" lang="en" dir="ltr"${short ? ' aria-label="English"' : ""}>${short ? "EN" : "English"}</a>`;
const arabicLink = (file, short) => `<a class="lang" href="../${file}" hreflang="ar" lang="ar" dir="rtl"${short ? ' aria-label="العربية"' : ""}>${short ? "ع" : "العربية"}</a>`;

export function englishPage(html, file, root) {
  const url = site.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const slots = [];
  const keep = (s) => `<!--[${slots.push(s) - 1}]-->`;
  html = html
    .replace(/\r\n/g, "\n")
    .replace(LANG, (m) => keep(arabicLink(file, m.includes("aria-label"))))
    .replace(/<link rel="alternate"[^>]*>/g, keep);
  let out = translateHtml(html, file);
  if (site.url)
    out = out
      .replace(new RegExp(`(<link rel="canonical" href="|<meta property="og:url" content=")${url}/`, "g"), `$1${site.url}/${EN}`)
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, (s) => s.replace(new RegExp(`${url}/(?!images/|#)`, "g"), `${site.url}/${EN}`));
  // الصور التي كُتب عليها نص لها نسخة إنجليزية بالاسم نفسه داخل en/
  const image = (path) => { const p = path.replace(/^images\/(articles|og)\//, "images/$1/en/"); return existsSync(root + p) ? p : path; };
  out = out
    .replace('<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">')
    .replace(/"inLanguage":"ar"/g, '"inLanguage":"en"')
    .replace(/,"wordCount":\d+/g, "") // العدد محسوب على النص العربي
    .replace(`"${site.url}/#page"`, `"${site.url}/${EN}#page"`)
    .replace(/(property="og:locale" content=")ar_SA/, "$1en_US").replace(/(property="og:locale:alternate" content=")en_US/, "$1ar_SA")
    .replace(/images\/(?:articles|og)\/[\w.-]+/g, image)
    .replace("css/bootstrap.rtl.min.css", "css/bootstrap.min.css")
    .replace(/fonts\/alyamama-arabic\.woff2/, "fonts/figtree-latin.woff2")
    .replace("</head>", '  <link rel="stylesheet" href="css/ltr.css?v=1" />\n  </head>')
    .replace(new RegExp(`src="js/(${scripts.join("|")})\\.js`, "g"), 'src="@js/$1.js')
    .replace(/((?:src|href)=")((?:images|css|js|fonts)\/)/g, "$1../$2")
    .replace(/srcset="[^"]*"/g, (s) => s.replace(/images\//g, "../images/"))
    .replace(/url\((['"]?)images\//g, "url($1../images/")
    .replace(/src="@js\//g, 'src="js/')
    .replace(/<!--\[(\d+)\]-->/g, (_, i) => slots[i]);
  return out;
}

export function buildEnglish({ root, files, data }) {
  rmSync(root + EN, { recursive: true, force: true });
  mkdirSync(root + EN + "js", { recursive: true });
  for (const f of files) writeFileSync(root + EN + f, englishPage(readFileSync(root + f, "utf8"), f, root));
  for (const f of scripts) {
    const code = translateJs(readFileSync(`${root}js/${f}.js`, "utf8"), f + ".js").replace(/"ar-u-nu-latn-ca-gregory"/g, '"en-AU-u-ca-gregory"');
    writeFileSync(`${root}${EN}js/${f}.js`, `// ملف مولّد من js/${f}.js، لا تعدّله هنا\n${code}`);
  }
  if (data) writeFileSync(root + "data/content.en.json", JSON.stringify(translateData(data, "content.json"), null, 2) + "\n");
  for (const a of articles) for (const s of [a.title, ...a.cover]) t(s, "tools/covers.mjs");
  for (const s of ["حضورٌ أصيل يلتفت له السوق", "وكالة تسويق وهوية رقمية سعودية", "من مقالات صهيل"]) t(s, "tools/og.mjs");
  // الناقص يُكتب في ملف واحد: املأ القيم وانقلها إلى tools/i18n/en.json
  const todo = root + "tools/i18n/missing.json";
  if (missing.size) {
    writeFileSync(todo, JSON.stringify(Object.fromEntries([...missing.keys()].map((k) => [k, ""])), null, 1) + "\n");
    console.log(`تنبيه: ${missing.size} نص بلا ترجمة إنجليزية في: ${[...new Set(missing.values())].join("، ")}. القائمة في tools/i18n/missing.json`);
  } else rmSync(todo, { force: true });
  const old = Object.keys(dict).filter((k) => !used.has(k)).length;
  console.log(`${files.length} صفحة إنجليزية في ${EN}${old ? ` (${old} ترجمة لا تظهر في هذه النسخة)` : ""}`);
}
