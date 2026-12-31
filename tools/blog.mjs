// قوالب المقالات: القائمة، والمقال، وتحويل النص إلى HTML
import { articles } from "./articles.mjs";
import { bookButton as book, cards, crumbs, cta, draftNote, image, listSection, metaLine, plainHero, toc as tocList, waLine } from "./components.mjs";
import { pageCount, pageFile, pageItems, pager, perPage } from "./paginate.mjs";
import { paths, services } from "./services.mjs";

export const articleFile = (a) => `article-${a.slug}.html`;
export const groupOf = (a) => paths.find((p) => p.list.includes(a.service));
// الغلاف المربع من tools/covers.mjs. عنوان المقال مكتوب بجانبه دائمًا، لذلك alt فارغ في القوائم
export const coverFile = (a, size = "") => `images/articles/${a.slug}${size}.webp`;
const cover = (a, { small, first, alt } = {}) =>
  small
    ? { src: coverFile(a, "-s"), width: 300, height: 300, alt }
    : { src: coverFile(a), width: 1000, height: 1000, first, alt, ...(first ? {} : { srcset: `${coverFile(a, "-m")} 640w, ${coverFile(a)} 1000w`, sizes: "(max-width: 760px) 92vw, (max-width: 1000px) 46vw, 32vw" }) };

const inline = (t) =>
  t
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/\[\[(.+?)\]\]/g, "<mark>$1</mark>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');

export function toHtml(md) {
  const out = [];
  const toc = [];
  const lines = md.trim().split("\n").map((l) => l.trim());
  const take = (test) => {
    const got = [];
    while (lines.length && test.test(lines[0])) got.push(lines.shift().replace(test, ""));
    return got;
  };
  while (lines.length) {
    const l = lines[0];
    if (!l) lines.shift();
    else if (l.startsWith("### ")) out.push(`<h3>${inline(lines.shift().slice(4))}</h3>`);
    else if (l.startsWith("## ")) {
      const text = lines.shift().slice(3);
      toc.push([`part-${toc.length + 1}`, text]);
      out.push(`<h2 id="${toc.at(-1)[0]}">${inline(text)}</h2>`);
    } else if (l.startsWith("- ")) out.push(`<ul>${take(/^- /).map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`);
    else if (/^\d+\. /.test(l)) out.push(`<ol>${take(/^\d+\. /).map((x) => `<li>${inline(x)}</li>`).join("")}</ol>`);
    else if (l.startsWith("> ")) out.push(`<aside class="tip">${take(/^> /).map((x) => `<p>${inline(x)}</p>`).join("")}</aside>`);
    else if (l.startsWith("|")) {
      const [head, ...rows] = take(/^\|/).map((r) => r.replace(/\|\s*$/, "").split("|").map((c) => inline(c.trim())));
      out.push(`<table><thead><tr>${head.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join("")}</tr>`).join("")}</tbody></table>`);
    } else out.push(`<p>${inline(lines.shift())}</p>`);
  }
  return { html: out.join("\n"), toc };
}

export const words = (a) => `${a.lead} ${a.short.join(" ")} ${a.body}`.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
export const minutes = (a) => Math.max(1, Math.round(words(a) / 170));
const readTime = (a) => {
  const m = minutes(a);
  return m === 1 ? "دقيقة قراءة" : m === 2 ? "دقيقتا قراءة" : m <= 10 ? `${m} دقائق قراءة` : `${m} دقيقة قراءة`;
};
export const day = (d) => new Intl.DateTimeFormat("ar-u-nu-latn-ca-gregory", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));

export const articleCard = (a, { tag, small } = {}) => ({
  href: articleFile(a), title: a.title, text: a.lead, image: cover(a, { small }), shape: "cover", tag,
  meta: small ? [] : [groupOf(a).name, readTime(a)],
});

export const blogPages = Array.from({ length: pageCount(articles, perPage.articles) }, (_, i) => {
  const n = i + 1;
  const last = pageCount(articles, perPage.articles);
  return {
    file: pageFile("blog.html", n),
    nav: "blog.html",
    cls: "p-blog",
    body: `${n === 1 ? plainHero("مقالات تفيدك في متجرك وتسويقك", "إجابات عملية عن البحث والإعلان والهوية والمتاجر، تقرؤها في دقائق وتطبّقها بنفسك.") : plainHero(`المقالات، الصفحة ${n}`)}

      <section class="bl-list">
        <div class="container-fluid">
          ${cards("posts", pageItems(articles, perPage.articles, n).map((a) => articleCard(a, { tag: "h2" })))}
          ${pager("blog.html", n, last, "صفحات المقالات")}
        </div>
      </section>`,
  };
});

// مقالات القسم نفسه أولًا، ثم البقية
export const related = (service, size, skip) => {
  const mine = paths.find((p) => p.list.includes(service)).list;
  const rank = (a) => (a.service === service ? 0 : mine.includes(a.service) ? 1 : 2);
  return articles.filter((a) => a !== skip).sort((a, b) => rank(a) - rank(b)).slice(0, size);
};

export const readMore = (title, text, list) => listSection({ title, text, cls: "more-posts", items: list.map((a) => articleCard(a, { small: true })) });

export const articlePage = (a) => {
  const g = groupOf(a);
  const s = services[a.service];
  const { html, toc } = toHtml(a.body);
  return {
    file: articleFile(a),
    nav: "blog.html",
    cls: "p-post",
    body: `
      <article>
        <header class="hero one-hero po-hero">
          <div class="container-fluid">
            <div class="hero-txt">
              ${crumbs([{ href: "index.html", name: "الرئيسية" }, { href: "blog.html", name: "المقالات" }])}
              <h1>${a.title}</h1>
              <p>${a.lead}</p>
              ${metaLine([g.name, `<time datetime="${a.updated ?? a.date}">${a.updated ? "آخر تحديث " : ""}${day(a.updated ?? a.date)}</time>`, readTime(a)])}
            </div>
            <div class="cover one-cover">${image(cover(a, { first: true, alt: `غلاف المقال: ${a.cover.join("، ")}` }))}</div>
          </div>
        </header>

        <div class="post">
          <div class="container-fluid">
            ${tocList("في هذا المقال", toc.map(([id, t]) => ({ id, name: t.replace(/^\d+\. /, "") })))}
            <div class="prose" id="prose">
${a.draft ? `              ${draftNote("مسودة للمراجعة. لا تظهر في نسخة النشر قبل اعتمادكم.")}\n` : ""}              <div class="short"><h2>باختصار</h2><ul>${a.short.map((x) => `<li>${x}</li>`).join("")}</ul></div>
${html}
              <footer class="post-end">
                <p>${a.end ?? `هل تريد من يتولى هذا عنك؟ اطّلع على خدمة <a href="service-${a.service}.html">${s.name}</a>.`}</p>
                <div class="share" id="share" hidden>
                  <span>شارك المقال</span>
                  <button type="button" data-to="wa" aria-label="مشاركة على واتساب"><i class="bi bi-whatsapp" aria-hidden="true"></i></button>
                  <button type="button" data-to="x" aria-label="مشاركة على إكس"><i class="bi bi-twitter-x" aria-hidden="true"></i></button>
                  <button type="button" data-to="in" aria-label="مشاركة على لينكد إن"><i class="bi bi-linkedin" aria-hidden="true"></i></button>
                  <button type="button" data-to="copy">نسخ الرابط</button>
                  <span role="status" id="copied"></span>
                </div>
              </footer>
            </div>
          </div>
        </div>
      </article>
${readMore("اقرأ أيضًا", "مقالات قريبة من هذا الموضوع", related(a.service, 3, a))}
${cta({ title: "عندك سؤال عن وضعك أنت؟", text: "أرسله لنا كما هو، ونجيبك بما يناسب مشروعك.", buttons: [book(), waLine(undefined, { message: `مرحبًا صهيل، قرأت مقال «${a.title}» وعندي سؤال: ` })] })}`,
  };
};
