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

  /* ---------- قوائم الشريط: بالماوس عند المرور، وبالزر للكيبورد واللمس ---------- */
  const megas = new Map();
  for (const megaLi of document.querySelectorAll(".has-mega")) {
    const btn = megaLi.querySelector(".mega-btn");
    let late;
    const mega = (on) => {
      clearTimeout(late);
      if (on) megas.forEach((set, li) => li !== megaLi && set(false));
      megaLi.classList.toggle("open", on);
      nav.classList.toggle("mega-open", !!nav.querySelector(".has-mega.open"));
      btn.setAttribute("aria-expanded", on);
    };
    megas.set(megaLi, mega);
    megaLi.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && mega(true));
    megaLi.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") late = setTimeout(() => mega(false), 180);
    });
    btn.addEventListener("click", (e) => e.pointerType !== "mouse" && mega(btn.getAttribute("aria-expanded") !== "true"));
    megaLi.addEventListener("focusout", (e) => e.relatedTarget && !megaLi.contains(e.relatedTarget) && mega(false));
    megaLi.addEventListener("click", (e) => e.target.closest("a") && mega(false));
    document.addEventListener("pointerdown", (e) => !megaLi.contains(e.target) && mega(false));
    addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !megaLi.classList.contains("open")) return;
      if (megaLi.querySelector(".mega").contains(document.activeElement)) btn.focus();
      mega(false);
    });
  }

  /* ---------- زر الرجوع لأعلى ---------- */
  const up = document.querySelector(".to-up");
  if (up) {
    const read = () => {
      const all = document.documentElement.scrollHeight - innerHeight;
      up.classList.toggle("show", scrollY > 300);
      up.style.setProperty("--read", all > 0 ? Math.min(1, scrollY / all).toFixed(3) : 0);
    };
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    up.addEventListener("click", () => goTo(0));
    read();
  }

  /* ---------- قائمة الموبايل: بوابة ترتفع قوسًا ثم تملأ الشاشة (anime.js) ---------- */
  const gate = document.getElementById("gate");
  if (gate) {
    const btn = document.getElementById("gateBtn");
    const rest = $$("main, footer, .wa-fab, .to-up");
    const move = !calm && window.anime;
    const door = { p: 0 };
    let open = false;
    let runs = [];
    const paint = () => {
      const { p } = door;
      const r = ((innerWidth / 2) * (1 - Math.max(0, (p - 0.55) / 0.45))).toFixed(1);
      gate.style.clipPath = p === 1 ? "" : `inset(${(100 - p * 100).toFixed(2)}% 0 0 round ${r}px ${r}px 0 0)`;
    };
    const set = (on, instant) => {
      if (on === open) return;
      open = on;
      runs.forEach((a) => a.pause());
      runs = [];
      btn.setAttribute("aria-expanded", on);
      btn.setAttribute("aria-label", on ? "إغلاق القائمة" : "القائمة");
      document.documentElement.classList.toggle("gate-open", on);
      rest.forEach((el) => (el.inert = on));
      if (window.lenis) on ? lenis.stop() : lenis.start();
      document.body.style.overflowY = on ? "clip" : "";
      if (on) gate.hidden = false;
      if (!move || instant) {
        door.p = on ? 1 : 0;
        paint();
        gate.hidden = !on;
        return;
      }
      const { animate, stagger, svg } = anime;
      if (!on) {
        runs = [
          animate(".gate-link, .gate-more > button, .gate-foot > *:not(.gate-art)", { opacity: 0, duration: 160, ease: "outQuad" }),
          animate(door, { p: 0, duration: 480, ease: "inOutQuart", onUpdate: paint, onComplete: () => !open && (gate.hidden = true) }),
        ];
        return;
      }
      runs = [
        animate(door, { p: 1, duration: 850, ease: "inOutQuart", onUpdate: paint, onComplete: paint }),
        animate(".gate-link, .gate-more > button", { opacity: [0, 1], translateX: [document.documentElement.dir === "rtl" ? 70 : -70, 0], duration: 800, delay: stagger(60, { start: 330 }), ease: "outExpo" }),
        animate(".gate-art", { opacity: [0, 1], translateY: ["18%", "0%"], duration: 900, delay: 330, ease: "outExpo" }),
        animate(".gate-art img", { opacity: [0, 1], scale: [1.25, 1], translateY: [60, 0], duration: 1300, delay: 380, ease: "outExpo" }),
        animate(svg.createDrawable(".gate-art path"), { draw: ["0 0", "0 1"], duration: 1300, delay: stagger(160, { start: 450 }), ease: "inOutCubic" }),
        animate(".gate-foot > *:not(.gate-art)", { opacity: [0, 1], translateY: [34, 0], duration: 700, delay: stagger(90, { start: 720 }), ease: "outExpo" }),
      ];
    };
    btn.addEventListener("click", () => set(!open));
    const mores = [...gate.querySelectorAll(".gate-more > button")];
    const unfold = (b, on) => {
      b.setAttribute("aria-expanded", on);
      document.getElementById(b.getAttribute("aria-controls")).classList.toggle("open", on);
    };
    mores.forEach((b) =>
      b.addEventListener("click", () => {
        const on = b.getAttribute("aria-expanded") !== "true";
        mores.forEach((x) => unfold(x, x === b && on));
      })
    );
    addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !open) return;
      set(false);
      btn.focus();
    });
    // روابط نفس الصفحة تغلق القائمة، والبقية تنتقل والبوابة مفتوحة
    gate.addEventListener("click", (e) => e.target.closest('a[href^="#"]') && set(false));
    matchMedia("(min-width: 1200px)").addEventListener("change", (e) => e.matches && set(false, true));
    addEventListener("pageshow", (e) => e.persisted && set(false, true));
  }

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
  const rtl = document.documentElement.dir === "rtl";
  const arcade = document.getElementById("arcade");
  if (arcade) {
    $$("[data-scroll]").forEach((b) =>
      b.addEventListener("click", () => {
        const step = arcade.firstElementChild.offsetWidth * (innerWidth < 760 ? 1 : 2);
        arcade.scrollBy({
          left: (b.dataset.scroll === "next") === rtl ? -step : step,
          behavior: calm ? "auto" : "smooth",
        });
      }),
    );
    let from = null;
    let moved = false;
    arcade.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button === 0) { from = { x: e.clientX, l: arcade.scrollLeft }; moved = false; }
    });
    addEventListener("pointermove", (e) => {
      if (!from || (!moved && Math.abs(e.clientX - from.x) < 6)) return;
      moved = true;
      arcade.classList.add("drag");
      arcade.scrollLeft = from.l - (e.clientX - from.x);
    });
    const drop = () => {
      from = null;
      arcade.classList.remove("drag");
    };
    addEventListener("pointerup", drop);
    addEventListener("pointercancel", drop);
    // السحب لا يفتح صفحة الخدمة
    arcade.addEventListener("click", (e) => moved && e.preventDefault(), true);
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
    const panels = $$(".panels .store", results);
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
    "main h2:not(.tile h2, .post h2)", ".lead", ".about dl > div", ".why > div", ".stage", ".quotes figure", ".paths li",
    ".stores article", ".echo article", ".accordion-item", ".cta .acts", ".cta p", ".services details",
    ".rows > div", ".tiles:not(.tiles-slider) > .tile", ".one-when li", ".shops .store > *", ".track-line li", ".next li", ".sum", ".ab-proof .acts",
  ];
  $$(rise.join()).forEach((el) => {
    // التأخير حسب ترتيب العنصر في صفه، بحد أقصى حتى لا ينتظر القارئ
    const i = el.matches("h2, .stage, .acts, .lead, details, .accordion-item") ? 0 : [...el.parentElement.children].indexOf(el);
    el.dataset.rise = "";
    el.style.setProperty("--n", innerWidth < 760 ? 0 : i % 4);
    seen.observe(el);
  });
  // عناصر لها حركة خاصة في CSS كل اتجاه
  $$(".tiles-slider, .track, .journey ol, .cta, .lead-art, .oval").forEach((el) => seen.observe(el));
  $$(".results dd bdi, .shops dd bdi, .totals dd bdi, .sum bdi, .echo strong bdi, .track .tag bdi").forEach((el) => {
    el.dataset.count = "";
    seen.observe(el);
  });
});

/* ---------- روابط الموسم تختفي بعد بدايته ---------- */
document.querySelectorAll("[data-ends]").forEach((el) => { if (Date.now() >= Date.parse(el.dataset.ends + "T00:00+03:00")) el.remove(); });

/* ---------- فتح الأقسام المؤجلة وقت الفراغ ---------- */
{
  const later = [...document.querySelectorAll("main > section, .site-foot")].filter((s) => getComputedStyle(s).contentVisibility === "auto");
  const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 60));
  const next = () => {
    later.shift()?.classList.add("unfold");
    if (later.length) idle(next);
  };
  if (location.hash.length > 1) later.splice(0).forEach((s) => s.classList.add("unfold"));
  else addEventListener("load", () => setTimeout(() => idle(next), 300));
}
