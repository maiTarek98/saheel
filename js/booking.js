// صفحة الحجز (book.html) وصفحة التأكيد (booked.html) وفحص المتجر (store-check.html)
// بدون endpoint: الطلب رسالة واتساب، ولا يخرج شيء من المتصفح قبل أن يرسلها العميل.
// مع endpoint: يُرسل إلى الـbackend. العقد في docs/BOOKING.md
(() => {
  const KEY = "saheel-booking";
  const RIYADH = 3 * 36e5; // فرق ثابت، السعودية بلا توقيت صيفي
  const $ = (id) => document.getElementById(id);
  const fmt = (o) => new Intl.DateTimeFormat("ar-u-nu-latn-ca-gregory", { timeZone: "Asia/Riyadh", ...o });
  const dayName = fmt({ weekday: document.documentElement.lang === "en" ? "short" : "long" });
  const dayNum = fmt({ day: "numeric" });
  const month = fmt({ month: "long" });
  const fullDay = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const clock = fmt({ hour: "numeric", minute: "2-digit", hour12: true });
  const at = (day, time) => new Date(`${day}T${time}:00+03:00`);
  const save = (b) => { try { sessionStorage.setItem(KEY, JSON.stringify(b)); } catch {} };
  const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };
  // مصدر الزائر والقياس من js/track.js
  const track = window.saheelTrack;
  const tag = (href) => track?.tag(href) ?? href;
  const METHODS = { phone: "مكالمة هاتفية", meet: "Google Meet" };

  const waHref = (b) => {
    const d = new Date(b.starts_at);
    const text = [
      `مرحبًا صهيل، أنا ${b.name}، وأرغب في حجز اجتماع.`,
      `اليوم: ${fullDay.format(d)}`,
      `الساعة: ${clock.format(d)} بتوقيت الرياض`,
      `الطريقة: ${METHODS[b.method]}`,
      `الجوال: ${b.phone}`,
      b.store_url && `الرابط: ${b.store_url}`,
      b.service_name && `الخدمة: ${b.service_name}`,
      b.note && `أرقام الحملة: ${b.note}`,
    ].filter(Boolean).join("\n");
    return tag(`https://wa.me/966565362089?text=${encodeURIComponent(text)}`);
  };

  // أرقام عربية ومسافات تُقبل، والناتج بصيغة دولية
  const intl = (text) => {
    const v = text.replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[\s()-]/g, "").replace(/^00/, "+");
    if (/^(\+?966|0)?5\d{8}$/.test(v)) return "+966" + v.slice(-9);
    return /^\+(?!966)\d{8,15}$/.test(v) ? v : "";
  };
  const err = (id, bad, el) => {
    $(id).hidden = !bad;
    el?.setAttribute("aria-invalid", bad);
    return !bad;
  };

  /* ---------- فحص المتجر ---------- */
  const ask = $("checkForm");
  if (ask) {
    const { endpoint } = JSON.parse($("checkConfig").textContent);
    const link = () => {
      const v = $("c-link").value.trim();
      try {
        const u = new URL(/^https?:\/\//i.test(v) ? v : "https://" + v);
        return /^[^\s.]+(\.[^\s.]+)+$/.test(u.hostname) && !/\s/.test(v) && !u.username ? u.href : "";
      } catch { return ""; }
    };
    const rules = {
      link: () => err("e-c-link", !link(), $("c-link")),
      name: () => err("e-c-name", !$("c-name").value.trim(), $("c-name")),
      phone: () => err("e-c-phone", !intl($("c-phone").value), $("c-phone")),
    };
    for (const k in rules) $("c-" + k).addEventListener("input", () => $("e-c-" + k).hidden || rules[k]());
    const button = ask.querySelector('[type="submit"]');
    const finish = (text, href, label, blank) => {
      const a = Object.assign(document.createElement("a"), { href, textContent: label });
      if (blank) Object.assign(a, { target: "_blank", rel: "noopener" });
      a.dataset.sent = "";
      $("c-done").replaceChildren(text + " ", a);
      track?.send("store_check_request", { check_status: endpoint ? "sent" : "whatsapp" });
    };
    ask.addEventListener("submit", async (e) => {
      e.preventDefault();
      $("c-error").hidden = true;
      $("c-done").replaceChildren();
      const bad = Object.keys(rules).filter((k) => !rules[k]());
      if (bad.length) return $("c-" + bad[0]).focus();
      const on = ask.querySelector('[name="problem"]:checked');
      const b = { store_url: link(), problem: on.value, name: $("c-name").value.trim(), phone: intl($("c-phone").value) };
      if (!endpoint) {
        const text = [`مرحبًا صهيل، أنا ${b.name}، وأرغب في فحص متجري مجانًا.`, `المتجر: ${b.store_url}`, `ما يقلقني: ${on.nextElementSibling.textContent}`, `الجوال: ${b.phone}`].join("\n");
        const href = tag(`https://wa.me/966565362089?text=${encodeURIComponent(text)}`);
        window.open(href, "_blank", "noopener");
        return finish("رسالتك جاهزة في واتساب، أرسلها ليبدأ الفحص. لم تُفتح؟", href, "افتحها من هنا", true);
      }
      button.disabled = true;
      try {
        const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...b, from: track?.data }) });
        if (!r.ok) throw new Error(r.status);
        ask.reset();
        finish("وصلنا رابط متجرك، ونرسل لك الملاحظات على واتساب.", "book.html", "احجز اجتماعًا الآن");
      } catch {
        $("c-error").textContent = "لم يصلنا الطلب. حاول مرة أخرى، أو راسلنا على واتساب.";
        $("c-error").hidden = false;
      }
      button.disabled = false;
    });
    return;
  }

  /* ---------- الحجز ---------- */
  const form = $("bookForm");
  if (form) {
    const cfg = JSON.parse($("bookConfig").textContent);
    const days = $("b-days");
    const times = $("b-times");
    let busy = new Set();

    const picks = (box, name, items) => {
      box.replaceChildren(...items.map(({ value, lines, label }) => {
        const l = document.createElement("label");
        l.className = "pick";
        const i = Object.assign(document.createElement("input"), { type: "radio", name, value });
        i.setAttribute("aria-label", label);
        const s = document.createElement("span");
        s.append(...lines.map((t, k) => Object.assign(document.createElement(k === 1 ? "b" : "span"), { textContent: t })));
        l.append(i, s);
        return l;
      }));
    };
    const free = (day) => cfg.times.filter((t) => {
      const d = at(day, t);
      return d - Date.now() >= cfg.notice_hours * 36e5 && !busy.has(d.getTime());
    });
    const openDays = () => {
      const out = [];
      for (let i = 0; out.length < cfg.show_days && i < 60; i++) {
        const d = new Date(Date.now() + RIYADH + i * 864e5);
        const day = d.toISOString().slice(0, 10);
        if (cfg.days.includes(d.getUTCDay()) && !cfg.closed.includes(day) && free(day).length) out.push(day);
      }
      return out;
    };
    const chosen = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value;
    const showDays = () => {
      const keep = chosen("day");
      picks(days, "day", openDays().map((day) => {
        const d = at(day, "12:00");
        return { value: day, lines: [dayName.format(d), dayNum.format(d), month.format(d)], label: fullDay.format(d) };
      }));
      const again = [...days.querySelectorAll("input")].find((i) => i.value === keep);
      if (again) again.checked = true;
      showTimes();
    };
    const showTimes = () => {
      const day = chosen("day");
      const keep = chosen("time");
      $("b-hint").hidden = Boolean(day);
      picks(times, "time", day ? free(day).map((t) => ({ value: t, lines: [clock.format(at(day, t))], label: clock.format(at(day, t)) })) : []);
      const again = [...times.querySelectorAll("input")].find((i) => i.value === keep);
      if (again) again.checked = true;
    };
    const loadBusy = async () => {
      if (!cfg.endpoint) return;
      try {
        const r = await fetch(cfg.endpoint, { headers: { Accept: "application/json" } });
        if (r.ok) busy = new Set((await r.json()).busy.map((t) => Date.parse(t)));
      } catch {} // السيرفر يرفض الموعد المحجوز عند الإرسال في كل الأحوال
      showDays();
    };
    showDays();
    loadBusy();

    const service = $("b-service");
    const asked = new URLSearchParams(location.search).get("service");
    if (asked && [...service.options].some((o) => o.value === asked)) service.value = asked;

    // أرقام حاسبة ROAS: تظهر للزائر هنا، ولا تُرفق إلا إذا بقي الاختيار مفعّلًا
    let extra = null;
    let figures = "";
    try { figures = sessionStorage.getItem("saheel-roas") ?? ""; } catch {}
    if (figures) {
      const l = document.createElement("label");
      l.className = "ro-vat";
      extra = Object.assign(document.createElement("input"), { type: "checkbox", id: "b-figures", checked: true });
      l.append(extra, Object.assign(document.createElement("span"), { textContent: `أرفق أرقامي من الحاسبة: ${figures}` }));
      form.querySelector('[type="submit"]').before(l);
    }

    const phone = () => intl($("b-phone").value);
    const rules = {
      day: () => err("e-day", !chosen("day")),
      time: () => err("e-time", !chosen("time")),
      name: () => err("e-b-name", !$("b-name").value.trim(), $("b-name")),
      phone: () => err("e-b-phone", !phone(), $("b-phone")),
    };
    form.addEventListener("change", (e) => {
      if (e.target.name === "day") { rules.day(); showTimes(); }
      if (e.target.name === "time") rules.time();
    });
    for (const k of ["name", "phone"]) $("b-" + k).addEventListener("input", () => $("e-b-" + k).hidden || rules[k]());

    const button = form.querySelector('[type="submit"]');
    const fail = (text) => {
      $("b-error").textContent = text;
      $("b-error").hidden = false;
      button.disabled = false;
    };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      $("b-error").hidden = true;
      const bad = Object.keys(rules).filter((k) => !rules[k]());
      if (bad.length) {
        const first = { day: days.querySelector("input"), time: times.querySelector("input") ?? days.querySelector("input"), name: $("b-name"), phone: $("b-phone") }[bad[0]];
        return first?.focus();
      }
      const starts = `${chosen("day")}T${chosen("time")}:00+03:00`;
      if (!free(chosen("day")).includes(chosen("time"))) {
        showDays();
        return fail("فات هذا الموعد. اختر موعدًا آخر.");
      }
      const b = {
        starts_at: starts, minutes: cfg.minutes, method: chosen("method"),
        name: $("b-name").value.trim(), phone: phone(), store_url: $("b-link").value.trim(), service: service.value,
        note: extra?.checked ? figures : "",
      };
      const page = { ...b, service_name: service.value ? service.selectedOptions[0].textContent : "" };
      if (!cfg.endpoint) {
        save({ ...page, status: "whatsapp" });
        window.open(waHref(page), "_blank", "noopener");
        location.href = form.action;
        return;
      }
      button.disabled = true;
      try {
        const r = await fetch(cfg.endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...b, from: track?.data }) });
        if (r.status === 409) {
          await loadBusy();
          return fail("حُجز هذا الموعد قبل لحظات. اختر موعدًا آخر.");
        }
        if (!r.ok) throw new Error(r.status);
        save({ ...page, status: (await r.json()).status === "confirmed" ? "confirmed" : "pending" });
        location.href = form.action;
      } catch {
        fail("لم يصلنا الطلب. حاول مرة أخرى، أو راسلنا على واتساب.");
      }
    });
    addEventListener("pageshow", (e) => e.persisted && ((button.disabled = false), showDays()));
    return;
  }

  /* ---------- التأكيد ---------- */
  const b = $("d-title") && load();
  if (!b?.starts_at) return;
  const start = new Date(b.starts_at);
  const end = new Date(+start + b.minutes * 6e4);
  const sure = b.status === "confirmed";
  const [title, text] = {
    whatsapp: ["اخترت موعدك، بقي أن ترسله لنا", "رسالة الموعد جاهزة في واتساب. إن لم تُفتح أو لم ترسلها بعد، فأرسلها من الزر. يثبت الموعد بعد ردنا عليك."],
    pending: ["وصلنا طلبك", "نراجع الموعد ونؤكده لك على جوالك."],
    confirmed: ["تم حجز اجتماعك", "ننتظرك في الموعد. وإن احتجت إلى تغييره، فراسلنا على واتساب."],
  }[b.status] ?? [];
  if (!title) return;
  $("d-title").textContent = title;
  $("d-text").textContent = text;
  $("d-day").textContent = fullDay.format(start);
  $("d-time").textContent = `${clock.format(start)} بتوقيت الرياض، لمدة ${b.minutes} دقيقة`;
  $("d-method").textContent = METHODS[b.method];
  $("d-info").hidden = $("d-acts").hidden = $("d-change").hidden = false;
  $("d-empty").hidden = true;
  if (b.status === "whatsapp") {
    $("d-wa").href = waHref(b);
    $("d-wa").dataset.sent = "";
  }
  else $("d-wa").lastChild.textContent = "راسلنا على واتساب";

  // لا بيانات شخصية في رابط التقويم: العنوان والوقت فقط
  const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const name = `اجتماع مع صهيل${sure ? "" : " (بانتظار التأكيد)"}`;
  $("d-google").href = `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: name, dates: `${stamp(start)}/${stamp(end)}`, ctz: "Asia/Riyadh" })}`;
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Saheel//Booking//AR", "BEGIN:VEVENT", `UID:${stamp(start)}@saheel`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${name}`, `STATUS:${sure ? "CONFIRMED" : "TENTATIVE"}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  $("d-ics").href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));

  // قياس التحويل مرة واحدة لكل طلب
  if (track && !b.counted) {
    track.send("booking_request", { booking_status: b.status, service: b.service });
    save({ ...b, counted: true });
  }
})();
