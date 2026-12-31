// الترقيم: عدد العناصر في كل صفحة، وروابط الصفحات، وشكل شريط الترقيم
export const perPage = { articles: 6, works: 2 };

export const pageCount = (list, size) => Math.max(1, Math.ceil(list.length / size));
export const pageItems = (list, size, n) => list.slice((n - 1) * size, n * size);
// الصفحة الأولى دائمًا هي الرابط الأصلي بدون رقم، حتى لا يصبح لها رابطان
export const pageFile = (file, n) => (n === 1 ? file : file.replace(".html", `-${n}.html`));

// أول صفحة وآخر صفحة وما حول الحالية، وبينها … عند الحاجة
export function pageWindow(now, last) {
  const show = [...new Set([1, now - 1, now, now + 1, last])].filter((n) => n >= 1 && n <= last).sort((a, b) => a - b);
  return show.flatMap((n, i) => {
    const gap = i ? n - show[i - 1] : 1;
    return gap === 1 ? [n] : gap === 2 ? [n - 1, n] : ["…", n];
  });
}

export function pager(file, now, last, label) {
  if (last < 2) return "";
  const side = (n, text, icon, rel) => {
    const body = rel === "prev" ? `<i class="bi bi-${icon}" aria-hidden="true"></i><span>${text}</span>` : `<span>${text}</span><i class="bi bi-${icon}" aria-hidden="true"></i>`;
    return n < 1 || n > last ? `<span class="pg-side off" aria-hidden="true">${body}</span>` : `<a class="pg-side" href="${pageFile(file, n)}" rel="${rel}" aria-label="الصفحة ${text}ة">${body}</a>`;
  };
  const nums = pageWindow(now, last).map((n) =>
    n === "…" ? '<li aria-hidden="true">…</li>' : `<li><a href="${pageFile(file, n)}" aria-label="الصفحة ${n}"${n === now ? ' aria-current="page"' : ""}>${n}</a></li>`,
  );
  return `<nav class="pager" aria-label="${label}">${side(now - 1, "السابق", "arrow-right", "prev")}<ol>${nums.join("")}</ol>${side(now + 1, "التالي", "arrow-left", "next")}</nav>`;
}
