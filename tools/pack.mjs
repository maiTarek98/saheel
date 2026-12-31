// يجمع نسخة نظيفة للرفع في dist/ : صفحات الموقع وملفاتها المستخدمة فقط، بدون tools وdocs والاتجاهات القديمة
//   node tools/pack.mjs                          نسخة معاينة للعميل (لا تظهر في محركات البحث)
//   SITE_URL=https://الدومين node tools/pack.mjs   نسخة النشر
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = join(root, "dist");
const live = Boolean(process.env.SITE_URL);
execFileSync(process.execPath, [join(root, "tools/build.mjs")], { stdio: "inherit" });

const { pages } = await import("./pages.mjs");
const html = ["index.html", ...pages.map((p) => p.file)];
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);

// صورة مشاركة المقال المسودة لا تدخل نسخة النشر
const og = (dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((f) => /\.\w+$/.test(f)).map((f) => [dir + f, f]) : []);
const used = new Set([...og("images/og/"), ...og("images/og/en/")].filter(([, f]) => !f.startsWith("article-") || html.includes(f.replace(/\.jpg$/, ".html"))).map(([p]) => p));
const add = (from, ref) => {
  if (/^(https?:|tel:|mailto:|data:|#)/.test(ref)) return;
  const file = join(dirname(from), ref.split(/[?#]/)[0]).replace(/\\/g, "/");
  if (!file || file.endsWith(".html") || file === "." || used.has(file)) return;
  if (!existsSync(join(root, file))) throw new Error(`ملف ناقص: ${file} (من ${from})`);
  used.add(file);
  if (file.endsWith(".css")) for (const [, u] of readFileSync(join(root, file), "utf8").matchAll(/url\(["']?([^"')]+)["']?\)/g)) add(file, u);
};
// الأنماط المشتركة في ملف واحد: الاتصالات تتفرغ لصورة الهيرو فتظهر أسرع
const shared = ["bootstrap.rtl.min.css", "fonts.css", "base.css", "home-1.css"];
const slim = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^@charset[^;]*;/, "").replace(/\s*\n\s*/g, "\n").trim();
// من Bootstrap تبقى القواعد التي تظهر أصنافها في الصفحات أو في سكربتاتنا، ومعها الحالات التي يضيفها هو بنفسه
const words = new Set(["show", "showing", "hiding", "collapse", "collapsing", "collapsed", "fade", "active", "disabled"]);
for (const f of [...html, "js/main.js", "js/pages.js"]) for (const [w] of readFileSync(join(root, f), "utf8").matchAll(/[A-Za-z][\w-]*/g)) words.add(w);
const purge = (css) => {
  let out = "";
  for (let i = 0; i < css.length; ) {
    const open = css.indexOf("{", i);
    if (open < 0) break;
    const head = css.slice(i, open).trim();
    let depth = 1;
    let end = open + 1;
    for (; depth; end++) depth += css[end] === "{" ? 1 : css[end] === "}" ? -1 : 0;
    const body = css.slice(open + 1, end - 1);
    i = end;
    if (/^@(media|supports)/.test(head)) {
      const inner = purge(body);
      if (inner) out += `${head}{${inner}}`;
    } else if (head.startsWith("@")) out += `${head}{${body}}`;
    else {
      // الفواصل داخل :not() و:is() ليست فواصل بين محددات
      const keep = head.split(/,(?![^(]*\))/).filter((x) => !x.includes("data-bs-theme=dark") && [...x.matchAll(/\.([A-Za-z][\w-]*)/g)].every(([, c]) => words.has(c)));
      if (keep.length) out += `${keep.join(",")}{${body}}`;
    }
  }
  return out;
};
const pack = (list) => list.map((f) => { const css = slim(readFileSync(join(root, "css", f), "utf8")); return f.startsWith("bootstrap") ? purge(css) : css; }).join("\n");
// نسختان من الأنماط المشتركة: العربية من اليمين، والإنجليزية من الشمال
const sets = { ar: { name: "site.css", list: shared }, en: { name: "site-en.css", list: ["bootstrap.min.css", ...shared.slice(1)] } };
for (const s of Object.values(sets)) { s.css = pack(s.list); s.version = createHash("sha1").update(s.css).digest("hex").slice(0, 8); }
const oneCss = (t, { name, list, version }) => {
  let k = 0;
  const out = t.replace(/[ \t]*<link rel="stylesheet" href="((?:\.\.\/)?)css\/([\w.-]+)[^"]*" \/>\n/g, (l, up, f) => (!list.includes(f) ? l : k++ ? "" : `    <link rel="stylesheet" href="${up}css/${name}?v=${version}" />\n`));
  if (k !== list.length) throw new Error("ترتيب ملفات CSS تغيّر، راجع pack.mjs");
  return out;
};
mkdirSync(join(dist, "en"));
for (const f of [...html, ...html.map((x) => "en/" + x)]) {
  let t = readFileSync(join(root, f), "utf8").replace(/\r\n/g, "\n");
  for (const [, u] of t.matchAll(/(?:href|src|poster)="([^"]+)"/g)) add(f, u);
  // الرئيسية رابط واحد: / وليس /index.html
  t = t.replace(/href="(\.\.\/|en\/)?index\.html(#[^"]*)?"/g, (_, d, h) => `href="${d ?? "./"}${h ?? ""}"`);
  for (const [, set] of t.matchAll(/ srcset="([^"]+)"/g)) for (const one of set.split(",")) add(f, one.trim().split(" ")[0]);
  t = oneCss(t, f.startsWith("en/") ? sets.en : sets.ar);
  // صورة الهيرو تُطلب قبل الأنماط
  const hero = t.match(/<img [^>]*fetchpriority="high"[^>]*>/)?.[0].match(/src="([^"]+)"/)[1];
  if (hero) t = t.replace('    <link rel="stylesheet"', `    <link rel="preload" href="${hero}" as="image" fetchpriority="high" />\n    <link rel="stylesheet"`);
  // سكربت Bootstrap للأكورديون فقط، فلا يُحمّل في صفحة بلا أكورديون
  if (!t.includes("data-bs-")) t = t.replace(/[ \t]*<script src="js\/bootstrap[^>]*><\/script>\n/, "");
  if (!live) t = t.replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex, nofollow" />');
  // تعليقات العمل الداخلية لا تُنشر
  t = t.replace(/^[ \t]*<!--[\s\S]*?-->[ \t]*\n/gm, "").replace(/<!--[\s\S]*?-->/g, "");
  writeFileSync(join(dist, f), t);
}
for (const f of [...shared, "bootstrap.min.css"]) used.delete("css/" + f);
mkdirSync(join(dist, "css"));
for (const s of Object.values(sets)) writeFileSync(join(dist, "css", s.name), s.css);
for (const f of used) {
  mkdirSync(dirname(join(dist, f)), { recursive: true });
  cpSync(join(root, f), join(dist, f));
}
cpSync(join(root, "robots.txt"), join(dist, "robots.txt"));
if (live) cpSync(join(root, "sitemap.xml"), join(dist, "sitemap.xml"));

// لاستضافات Apache. غيرها يحتاج إعدادًا مقابلًا
writeFileSync(
  join(dist, ".htaccess"),
  `ErrorDocument 404 /404.html
AddType font/woff2 .woff2
AddType image/webp .webp
<IfModule mod_deflate.c>
  <IfModule mod_filter.c>
    AddOutputFilterByType DEFLATE text/html text/css application/javascript text/javascript application/json image/svg+xml application/xml text/plain
  </IfModule>
</IfModule>
<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
${live ? "" : '  Header set X-Robots-Tag "noindex, nofollow"\n'}  <FilesMatch "\\.(woff2|webp|svg|jpg|png)$">
    Header set Cache-Control "public, max-age=2592000"
  </FilesMatch>
  <FilesMatch "\\.(css|js)$">
    Header set Cache-Control "public, max-age=604800"
  </FilesMatch>
  <FilesMatch "\\.html$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>
`,
);
console.log(`dist/ جاهز: ${html.length} صفحة و${used.size + 2} ملف، ${live ? "نسخة نشر" : "نسخة معاينة بلا فهرسة"}`);
