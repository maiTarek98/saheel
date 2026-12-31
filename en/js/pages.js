// ملف مولّد من js/pages.js، لا تعدّله هنا

document.addEventListener("DOMContentLoaded", () => {
  const track = document.getElementById("trackLine");
  if (track) {
    const items = [...track.children];
    const run = () => {
      const r = track.getBoundingClientRect();
      const y = Math.min(r.height, Math.max(0, innerHeight * 0.55 - r.top));
      track.style.setProperty("--y", Math.min(r.height - 30, Math.max(4, y - 13)).toFixed(1) + "px");
      items.forEach((li) => li.classList.toggle("past", li.offsetTop + 30 <= y));
    };
    addEventListener("scroll", run, { passive: true });
    addEventListener("resize", run);
    run();
  }
  const today = new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
  const until = document.getElementById("untilSeason");
  if (until) {
    const left = Math.round((Date.parse(until.dataset.until) - Date.parse(today)) / 864e5);
    if (left > 0) {
      const part = left % 100;
      until.querySelector("b").textContent = left > 2 ? left : "";
      until.querySelector("span").textContent = left === 1 ? "1 day left" : left === 2 ? "2 days left" : part >= 3 && part <= 10 ? "days left" : part > 10 ? "days left" : "days left";
      until.hidden = false;
    }
  }
  document.querySelectorAll("[data-from]").forEach((li) => {
    if (today < li.dataset.from || today > li.dataset.to) return;
    li.classList.add("now");
    li.querySelector(".st-when").append(Object.assign(document.createElement("b"), { textContent: "This week" }));
  });
  const year = [...document.querySelectorAll("#seasonsList > li")];
  const nextUp = year.find((li) => today <= li.dataset.end);
  year.forEach((li) => {
    const { prep, start, end } = li.dataset;
    const text = today > end ? "Ended" : today >= start ? "Season started" : today >= prep ? "Time to prepare" : li === nextUp ? "Next season" : "";
    li.classList.toggle("over", today > end);
    if (text) li.querySelector(".se-prep").append(" ", Object.assign(document.createElement("b"), { textContent: text }));
  });
  const arches = document.querySelectorAll(".big-arch, .one-arch, .tiles-4 .arch, .tiles-3 .arch");
  if (arches.length && window.anime && document.documentElement.classList.contains("anim")) {
    const { animate, svg } = anime;
    const NS = "http://www.w3.org/2000/svg";
    const fit = (el) => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const o = el.matches(".big-arch") ? 13 : w < 130 ? 5.75 : 9.75; 
      const r = w / 2 - o;
      const [a, b] = el.querySelectorAll(".arch-line path");
      a.setAttribute("d", `M${w - o} ${h}V${w / 2}A${r} ${r} 0 0 0 ${w / 2} ${o}`);
      b.setAttribute("d", `M${o} ${h}V${w / 2}A${r} ${r} 0 0 1 ${w / 2} ${o}`);
    };
    const resized = new ResizeObserver((list) => list.forEach((e) => fit(e.target)));
    const seen = new IntersectionObserver(
      (list) =>
        list.forEach((e) => {
          if (!e.isIntersecting) return;
          seen.unobserve(e.target);
          const el = e.target;
          const hero = el.matches(".big-arch, .one-arch");
          const turn = el.closest("li") && innerWidth >= 760 ? [...el.closest("ul").children].indexOf(el.closest("li")) : 0;
          el.querySelector(".arch-line").style.opacity = 1;
          animate(svg.createDrawable(el.querySelectorAll(".arch-line path")), {
            draw: ["0 0", "0 1"],
            duration: hero ? 1900 : 1400,
            delay: (hero ? 500 : 350) + turn * 140,
            ease: "inOutCubic",
          });
        }),
      { threshold: 0.15 },
    );
    arches.forEach((el) => {
      const s = document.createElementNS(NS, "svg");
      s.setAttribute("class", "arch-line");
      s.setAttribute("aria-hidden", "true");
      s.append(document.createElementNS(NS, "path"), document.createElementNS(NS, "path"));
      s.style.opacity = 0;
      el.append(s);
      el.classList.add("drawn");
      fit(el);
      resized.observe(el);
      seen.observe(el);
    });
  }
  const prose = document.getElementById("prose");
  if (prose) {
    const links = [...document.querySelectorAll(".toc a")];
    const heads = links.map((a) => document.getElementById(a.hash.slice(1)));
    const mark = () => {
      let now = -1;
      heads.forEach((h, i) => h.getBoundingClientRect().top < innerHeight * 0.35 && (now = i));
      links.forEach((a, i) => (i === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    };
    addEventListener("scroll", mark, { passive: true });
    addEventListener("resize", mark);
    mark();
    const share = document.getElementById("share");
    if (!share) return;
    const link = document.querySelector('link[rel="canonical"]')?.href ?? location.origin + location.pathname;
    const title = document.querySelector("h1").textContent.trim();
    const u = encodeURIComponent(link);
    const to = {
      wa: `https://wa.me/?text=${encodeURIComponent(`${title}\n${link}`)}`,
      x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${u}`,
      in: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    };
    share.hidden = false;
    share.querySelector('[data-to="copy"]').hidden = !navigator.clipboard;
    share.addEventListener("click", async (e) => {
      const go = e.target.closest("button")?.dataset.to;
      if (!go) return;
      if (go !== "copy") return void window.open(to[go], "_blank", "noopener");
      const say = document.getElementById("copied");
      try {
        await navigator.clipboard.writeText(link);
        say.textContent = "Link copied";
      } catch {
        say.textContent = "Couldn't copy. Copy it from the address bar";
      }
      setTimeout(() => (say.textContent = ""), 3000);
    });
  }
  const form = document.getElementById("askForm");
  if (!form) return;
  const f = (id) => document.getElementById("f-" + id);
  const service = f("service");
  const asked = new URLSearchParams(location.search).get("service");
  if (asked && [...service.options].some((o) => o.value === asked)) service.value = asked;
  const check = (el) => {
    const bad = !el.value.trim();
    el.setAttribute("aria-invalid", bad);
    document.getElementById(el.getAttribute("aria-describedby")).hidden = !bad;
    return !bad;
  };
  const must = [f("name"), f("msg")];
  must.forEach((el) => el.addEventListener("input", () => el.getAttribute("aria-invalid") === "true" && check(el)));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = must.filter((el) => !check(el));
    if (bad.length) return bad[0].focus();
    const link = f("link").value.trim();
    const text = [
      `Hello Saheel, I'm ${f("name").value.trim()}.`,
      service.value ? `Service: ${service.selectedOptions[0].textContent}` : "I need a recommendation for the right service.",
      link && `Link: ${link}`,
      `Goal: ${f("msg").value.trim()}`,
    ].filter(Boolean).join("\n");
    const plain = `${form.action}?text=${encodeURIComponent(text)}`;
    const href = window.saheelTrack?.tag(plain) ?? plain;
    window.saheelTrack?.send("contact_request", { service: service.value });
    window.open(href, "_blank", "noopener");
    const done = document.getElementById("f-done");
    done.textContent = "Your message is ready in WhatsApp. All that's left is to press send. ";
    const again = Object.assign(document.createElement("a"), { href, target: "_blank", rel: "noopener", textContent: "Didn't open? Open it from here" });
    again.dataset.sent = "";
    done.append(again);
  });
});
