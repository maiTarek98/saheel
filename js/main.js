// يُضاف الكلاس قبل أول رسم. لو الجافاسكريبت لم يعمل يبقى كل المحتوى ظاهرًا
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!calm) document.documentElement.classList.add("anim");

document.addEventListener("DOMContentLoaded", () => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- القائمة ---------- */
  const nav = document.getElementById("mainNav");
  const menu = document.getElementById("menu");
  const onScroll = () => nav.classList.toggle("fixed", scrollY > 60);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a") && menu.classList.contains("show"))
      bootstrap.Collapse.getOrCreateInstance(menu).hide();
  });

  /* ---------- القسم الحالي يظهر في القائمة ---------- */
  const links = new Map($$('.bar .nav-link[href^="#"]').map((l) => [document.getElementById(l.hash.slice(1))?.closest("section"), l]));
  const spy = new IntersectionObserver(
    (list) =>
      list.forEach((e) => {
        const link = links.get(e.target);
        link?.classList.toggle("here", e.isIntersecting);
        e.isIntersecting ? link?.setAttribute("aria-current", "true") : link?.removeAttribute("aria-current");
      }),
    { rootMargin: "-45% 0px -54% 0px" },
  );
  links.forEach((l, s) => s && spy.observe(s));

  /* ---------- رواق الخدمات: أسهم وسحب بالماوس ---------- */
  const arcade = document.getElementById("arcade");
  if (arcade) {
    $$("[data-scroll]").forEach((b) =>
      b.addEventListener("click", () => {
        const step = arcade.firstElementChild.offsetWidth * (innerWidth < 760 ? 1 : 2);
        arcade.scrollBy({
          left: b.dataset.scroll === "next" ? -step : step, // الصفحة RTL
          behavior: calm ? "auto" : "smooth",
        });
      }),
    );
    let from = null;
    arcade.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button === 0) from = { x: e.clientX, l: arcade.scrollLeft };
    });
    addEventListener("pointermove", (e) => {
      if (!from) return;
      arcade.classList.add("drag");
      arcade.scrollLeft = from.l - (e.clientX - from.x);
    });
    const drop = () => {
      from = null;
      arcade.classList.remove("drag");
    };
    addEventListener("pointerup", drop);
    addEventListener("pointercancel", drop);
    arcade.addEventListener("dragstart", (e) => e.preventDefault());
  }

  /* ---------- موجة الصوت ---------- */
  const wave = document.getElementById("wave");
  if (wave) {
    const N = innerWidth < 700 ? 40 : 96;
    const base = Array.from({ length: N }, (_, i) => {
      const x = i / (N - 1);
      const env = 0.18 + 0.82 * Math.exp(-((x - 0.3) ** 2) / 0.025) + 0.45 * Math.exp(-((x - 0.74) ** 2) / 0.012);
      return Math.min(1, env * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6))));
    });
    wave.innerHTML = base.map((h) => `<i style="transform:scaleY(${h.toFixed(3)})"></i>`).join("");
    if (!calm) {
      const bars = [...wave.children];
      const now = base.map(() => 0);
      let at = null;
      let raf = 0;
      const hero = wave.parentElement;
      hero.addEventListener("pointermove", (e) => (at = (e.clientX / innerWidth) * (N - 1)));
      hero.addEventListener("pointerleave", () => (at = null));
      const draw = (t) => {
        bars.forEach((b, i) => {
          let h = base[i] * (0.72 + 0.28 * Math.sin(t / 420 + i * 0.45));
          if (at !== null) h = h * 0.7 + 0.75 * Math.exp(-((i - at) ** 2) / 30);
          now[i] += (Math.min(1, h) - now[i]) * 0.12;
          b.style.transform = `scaleY(${now[i].toFixed(3)})`;
        });
        raf = requestAnimationFrame(draw);
      };
      // تعمل فقط وهي ظاهرة على الشاشة
      new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting) raf = requestAnimationFrame(draw);
      }).observe(wave);
    }
  }

  const goTo = (y) => (window.lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: calm ? "auto" : "smooth" }));

  /* ---------- نتائج العملاء: المشروع يتغير مع السكرول ---------- */
  const results = document.querySelector(".results");
  const scroller = results?.querySelector(".scroller");
  if (scroller) {
    const names = $$(".names button", results);
    const panels = $$(".panel", results);
    const box = results.querySelector(".panels");
    const range = () => scroller.offsetHeight - innerHeight;
    let now = 0;
    const update = () => {
      if (!results.classList.contains("pinned")) return;
      const p = Math.min(1, Math.max(0, -scroller.getBoundingClientRect().top / range())) * panels.length;
      const i = Math.min(panels.length - 1, Math.floor(p));
      names.forEach((b, k) => b.style.setProperty("--p", Math.min(1, Math.max(0, p - k)).toFixed(3)));
      if (i === now) return;
      box.classList.toggle("back", i < now);
      now = i;
      names.forEach((b, k) => {
        b.classList.toggle("on", k === i);
        k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current");
      });
      panels.forEach((el, k) => el.classList.toggle("on", k === i));
      if (!calm) $$("dd bdi", panels[i]).forEach(count);
    };
    // الشاشات القصيرة جدًا (موبايل بالعرض) تعرض المتاجر تحت بعضها
    const fit = matchMedia("(min-height: 500px), (min-width: 1001px) and (min-height: 470px)");
    const mode = () => {
      results.classList.toggle("pinned", fit.matches);
      update();
    };
    fit.addEventListener("change", mode);
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    names.forEach((b, k) =>
      b.addEventListener("click", () =>
        goTo(scroller.getBoundingClientRect().top + scrollY + (range() * (k + 0.5)) / panels.length),
      ),
    );
    mode();
  }

  /* ---------- روابط الخدمات في الفوتر تفتح الرواق على الخدمة نفسها ---------- */
  $$("[data-service]").forEach((a) =>
    a.addEventListener("click", () => {
      const li = arcade.children[a.dataset.service];
      const pad = parseFloat(getComputedStyle(arcade).scrollPaddingRight) || 0;
      arcade.scrollBy({ left: li.getBoundingClientRect().right - (arcade.getBoundingClientRect().right - pad), behavior: "auto" });
    }),
  );

  if (calm) return;

  /* ---------- عنوان الهيرو كلمة كلمة ---------- */
  $$(".hero h1").forEach((h) => {
    h.innerHTML = h.textContent
      .trim()
      .split(/\s+/)
      .map((w, i) => `<span class="w" style="--n:${i}">${w}</span>`)
      .join(" ");
  });

  /* ---------- عدّاد الأرقام ---------- */
  function count(el) {
    const end = (el.dataset.end ??= el.textContent);
    const num = parseFloat(end.replace(/,/g, ""));
    const dec = (end.match(/\.(\d+)/) || ["", ""])[1].length;
    const tail = end.replace(/[\d.,]/g, "");
    const t0 = performance.now();
    const run = (el._run = (t) => {
      if (el._run !== run) return;
      const p = Math.min(1, Math.max(0, (t - t0) / 1400));
      const v = num * (1 - (1 - p) ** 4);
      el.textContent =
        p === 1 ? end : v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + tail;
      if (p < 1) requestAnimationFrame(run);
    });
    requestAnimationFrame(run);
  }

  /* ---------- الظهور عند النزول ---------- */
  const seen = new IntersectionObserver(
    (list) =>
      list.forEach((e) => {
        if (!e.isIntersecting) return;
        seen.unobserve(e.target);
        e.target.classList.add("in");
        if (e.target.matches("[data-count]")) count(e.target);
      }),
    { threshold: 0.15, rootMargin: "0px 0px -6% 0px" },
  );
  const rise = [
    "main h2", ".lead", ".about dl > div", ".why > div", ".stage", ".quotes figure", ".paths li",
    ".stores article", ".echo article", ".accordion-item", ".cta .acts", ".cta p", ".services details",
  ];
  $$(rise.join()).forEach((el) => {
    // التأخير حسب ترتيب العنصر في صفه، بحد أقصى حتى لا ينتظر القارئ
    const i = el.matches("h2, .stage, .acts, .lead, details, .accordion-item") ? 0 : [...el.parentElement.children].indexOf(el);
    el.dataset.rise = "";
    el.style.setProperty("--n", innerWidth < 760 ? 0 : i % 4);
    seen.observe(el);
  });
  // عناصر لها حركة خاصة في CSS كل اتجاه
  $$(".arcade, .track, .journey ol, .cta, .lead-art, .oval").forEach((el) => seen.observe(el));
  $$(".results dd bdi, .echo strong bdi, .track .tag bdi").forEach((el) => {
    el.dataset.count = "";
    seen.observe(el);
  });
});
