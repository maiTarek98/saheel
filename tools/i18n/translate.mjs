// الترجمة: تأخذ الصفحة العربية المبنية وتخرج نسختها الإنجليزية من القاموس en.json.
// القالب والمكوّنات واحدة للغتين، فأي تعديل في tools/ يظهر في الاثنتين. الشرح في docs/ENGLISH.md
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const file = fileURLToPath(new URL("./en.json", import.meta.url));
export const dict = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
export const missing = new Map(); // النص الناقص ← أول صفحة ظهر فيها
export const used = new Set();
const AR = /[\u0600-\u06FF]/;
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, "\u00a0").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const encode = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const attr = (s) => encode(s).replace(/"/g, "&quot;");
let page = "";

/** ترجمة نص واحد. الناقص يبقى بالعربية ويُسجّل في missing */
export const t = (text, from = page) => {
  if (!AR.test(text)) return text;
  const [, a, core, b] = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const key = core.replace(/\s+/g, " ");
  used.add(key);
  if (key in dict) return a + dict[key] + b;
  if (!missing.has(key)) missing.set(key, from);
  return text;
};

/* ---------- النص مع الوسوم التي بداخله: «اقرأ {1}المقال{/1}» وحدة واحدة، حتى يتغير ترتيب الجملة ---------- */
const INLINE = new Set(["a", "b", "strong", "em", "bdi", "span", "small", "time", "mark"]);
const flat = (nodes) => nodes.map((n) => n.raw ?? n.open + flat(n.kids) + n.close).join("");
const hasText = (n) => n.raw !== undefined && /[\p{L}\p{N}]/u.test(n.raw);
const unit = (nodes) => {
  const raw = flat(nodes);
  if (!AR.test(raw)) return raw;
  if (nodes.some(hasText) && nodes.some((n) => n.kids)) {
    const slots = [];
    const pack = (list) => list.map((n) => {
      if (n.raw !== undefined) return decode(n.raw);
      const i = slots.push(n);
      return AR.test(flat(n.kids)) ? `{${i}}${pack(n.kids)}{/${i}}` : `{${i}}`;
    }).join("");
    const key = pack(nodes);
    const out = t(key);
    if (out === key) return raw;
    return encode(out).replace(/\{(\/?)(\d+)\}/g, (_, end, i) => {
      const n = slots[i - 1];
      return end ? n.close : AR.test(flat(n.kids)) ? n.open : flat([n]);
    });
  }
  return nodes.map((n) => (n.raw !== undefined ? (AR.test(n.raw) ? encode(t(decode(n.raw))) : n.raw) : n.open + unit(n.kids) + n.close)).join("");
};
const run = (tokens) => {
  // وسم بلا قرينه داخل المقطع يفصل ما قبله عما بعده
  const root = [];
  const stack = [{ kids: root }];
  let out = "";
  const flush = () => {
    while (stack.length > 1) {
      const n = stack.pop();
      const at = stack.at(-1).kids;
      at.splice(at.indexOf(n), 1, { cut: n.open }, ...n.kids);
    }
    let part = [];
    for (const n of root.splice(0)) n.cut !== undefined ? ((out += unit(part) + n.cut), (part = [])) : part.push(n);
    out += unit(part);
  };
  for (const k of tokens) {
    if (k.text !== undefined) stack.at(-1).kids.push({ raw: k.text });
    else if (k.end) {
      if (stack.length > 1 && stack.at(-1).name === k.name) stack.pop().close = k.tag;
      else { flush(); out += k.tag; }
    } else {
      const n = { name: k.name, open: k.tag, kids: [], close: "" };
      stack.at(-1).kids.push(n);
      stack.push(n);
    }
  }
  flush();
  return out;
};

const attrs = (tag) => tag.replace(/([\s])([\w-]+)="([^"]*)"/g, (all, sp, name, v) => {
  if (name === "href" && v.includes("text=")) return `${sp}href="${v.replace(/text=([^&"]*)/, (_, q) => "text=" + encodeURIComponent(t(decodeURIComponent(q))))}"`;
  return AR.test(v) ? `${sp}${name}="${attr(t(decode(v)))}"` : all;
});
// نص فيه وسوم (إجابة أو مقال): يُترجم كما في الصفحة. القطعة بلا فقرة تُلف مؤقتًا حتى تبقى وحدة واحدة
const inHtml = (v) => (/^\s*<(p|h\d|ul|ol|aside|table|div|dl)\b/.test(v) ? translateHtml(v, page) : translateHtml(`<p>${v}</p>`, page).slice(3, -4));
const json = (v) => (typeof v === "string" ? (/<\w/.test(v) ? inHtml(v) : t(v)) : Array.isArray(v) ? v.map(json) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, json(x)])) : v);
export const translateData = (v, name) => ((page = name), json(v));

export const translateHtml = (html, name) => {
  page = name;
  let out = "";
  let part = [];
  const flush = () => { out += run(part); part = []; };
  for (const [m] of html.replace(/ *<!--(?!\[)[\s\S]*?-->\n?/g, "").matchAll(/<script\b[^>]*>[\s\S]*?<\/script>|<svg\b[\s\S]*?<\/svg>|<[^>]+>|[^<]+/g)) {
    if (m[0] !== "<") { part.push({ text: m }); continue; }
    if (m.startsWith("<script")) {
      flush();
      const [, open, body] = m.match(/^(<script[^>]*>)([\s\S]*)<\/script>$/);
      out += attrs(open) + (open.includes("ld+json") ? JSON.stringify(json(JSON.parse(body))) : body) + "</script>";
      continue;
    }
    const el = m.match(/^<(\/?)([\w-]+)/);
    if (el && INLINE.has(el[2])) part.push({ tag: attrs(m), name: el[2], end: Boolean(el[1]) });
    else { flush(); out += attrs(m); }
  }
  flush();
  return out;
};

/** ملفات js: النصوص بين علامات التنصيص فقط، والمفتاح هو النص كما هو مكتوب بما فيه ${...} */
export const translateJs = (code, name) => {
  page = name;
  const strip = code.replace(/(^|[^:"'`])\/\/[^\n]*/g, (all, a) => (AR.test(all) ? a : all)).replace(/\/\*[\s\S]*?\*\//g, (c) => (AR.test(c) ? "" : c));
  const swap = (s) => s.replace(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'/g, (all, a, b) => {
    const v = a ?? b;
    return AR.test(v) && !/^[٠-٩]+$/.test(v) ? (v.startsWith("<") ? all[0] + translateHtml(v, name).replaceAll(all[0], "\\" + all[0]) + all[0] : JSON.stringify(t(v))) : all;
  });
  // القوالب أولًا: نص بلا قوالب متداخلة وحدة واحدة، والمتداخلة تُترجم أجزاؤها
  let out = "";
  let i = 0;
  while (i < strip.length) {
    const a = strip.indexOf("`", i);
    if (a < 0) { out += swap(strip.slice(i)); break; }
    out += swap(strip.slice(i, a));
    let j = a + 1;
    for (let depth = 0; j < strip.length; j++) {
      if (strip[j] === "\\") j++;
      else if (strip.startsWith("${", j)) { depth++; j++; }
      else if (strip[j] === "}" && depth) depth--;
      else if (strip[j] === "`" && depth) { let k = j + 1; for (let d = 0; k < strip.length; k++) { if (strip.startsWith("${", k)) { d++; k++; } else if (strip[k] === "}" && d) d--; else if (strip[k] === "`" && !d) break; } j = k; }
      else if (strip[j] === "`") break;
    }
    out += "`" + t(strip.slice(a + 1, j)) + "`";
    i = j + 1;
  }
  return out.replace(/\n\s*\n+/g, "\n");
};
