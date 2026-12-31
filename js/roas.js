// حاسبة ROAS (roas-calculator.html). لا تُرسل أي رقم من المتصفح
(() => {
  const $ = (id) => document.getElementById(id);
  const form = $("roasForm");
  if (!form) return;
  const VAT = 1.15;
  const sar = (n) => Math.round(n).toLocaleString("en-US");
  // أرقام عربية وفواصل تُقبل. الفارغ وغير المفهوم NaN
  const num = (id) => {
    const v = $(id).value
      .replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c))
      .replace(/٫/g, ".")
      .replace(/[,٬،\s%٪]/g, "");
    return /^(\d+\.?\d*|\.\d+)$/.test(v) ? +v : NaN;
  };
  const err = (id, bad) => {
    $("e-" + id).hidden = !bad;
    $(id).setAttribute("aria-invalid", bad);
  };
  const put = (id, text, unit = "") => {
    const b = Object.assign(document.createElement("bdi"), { dir: "ltr", textContent: text });
    $(id).replaceChildren(b, unit);
  };
  let own = false; // غيّر الزائر أرقام المثال
  let note = "";

  const show = () => {
    const vat = $("r-vat").checked ? VAT : 1;
    const spend = num("r-spend");
    const sales = num("r-sales") / vat;
    const margin = num("r-margin") / 100;
    const ok = { "r-spend": spend > 0, "r-sales": sales >= 0, "r-margin": margin > 0 && margin <= 1 };
    // الحقل الفارغ أثناء الكتابة ليس خطأ
    for (const id in ok) err(id, !ok[id] && $(id).value.trim() !== "");
    const out = $("roasOut");
    const hasRoas = ok["r-spend"] && ok["r-sales"];
    const roas = sales / spend;
    $("r-roas").textContent = hasRoas ? roas.toFixed(2) : "0.00";
    note = "";
    if (!hasRoas || !ok["r-margin"]) {
      out.dataset.state = "wait";
      $("r-say").textContent = hasRoas ? "بقي هامش الربح" : "أكمل الأرقام";
      $("r-why").textContent = hasRoas ? "من دونه لا نعرف هل هذا العائد ربح أم خسارة." : "نحتاج تكلفة الإعلان ومبيعاته وهامش ربحك.";
      for (const id of ["r-even", "r-profit", "r-most"]) $(id).textContent = "لم يُحسب بعد";
      return;
    }
    const even = 1 / margin;
    const most = sales * margin;
    const profit = most - spend;
    // فرق 5% من تكلفة الإعلان نعدّه تعادلًا
    const state = Math.abs(profit) <= spend * 0.05 ? "even" : profit > 0 ? "win" : "loss";
    out.dataset.state = state;
    const top = Math.max(roas, even) * 1.25;
    $("r-bar").style.setProperty("--now", `${(roas / top) * 100}%`);
    $("r-bar").style.setProperty("--even", `${(even / top) * 100}%`);
    $("r-say").textContent = { win: "حملتك رابحة", even: "حملتك عند التعادل تقريبًا", loss: "حملتك خاسرة" }[state];
    $("r-why").textContent = {
      win: `تبقى لك ${sar(profit)} ريال بعد تكلفة المنتجات والإعلان.`,
      even: "المبيعات تغطي تكلفتها وتكلفة الإعلان، ولا يبقى ربح يُذكر.",
      loss: `تحتاج مبيعات أكثر بقيمة ${sar((spend * even - sales) * vat)} ريال من الإعلان نفسه لتصل إلى التعادل.`,
    }[state];
    put("r-even", even.toFixed(2));
    put("r-profit", (profit < -0.5 ? "-" : "") + sar(Math.abs(profit)), " ريال");
    put("r-most", sar(most), " ريال");
    if (own) note = `تكلفة الإعلان ${sar(spend)} ريال، المبيعات منه ${sar(sales)} ريال، الهامش ${+(margin * 100).toFixed(1)}%، العائد ${roas.toFixed(2)}، التعادل ${even.toFixed(2)}`;
  };

  const fromProduct = () => {
    const price = num("r-price") / ($("r-vat").checked ? VAT : 1);
    const cost = num("r-cost");
    const ready = price > 0 && cost >= 0;
    $("r-low").hidden = !(ready && cost >= price);
    if (ready) $("r-margin").value = cost < price ? +(((price - cost) / price) * 100).toFixed(1) : "";
  };

  // على الجوال النتيجة أسفل النموذج: الزر أو Enter ينقل إليها، أو إلى أول رقم ناقص
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const empty = ["r-spend", "r-sales", "r-margin"].find((id) => !$(id).value.trim() || $(id).getAttribute("aria-invalid") === "true");
    if (empty) return $(empty).focus();
    document.activeElement?.blur();
    if (matchMedia("(max-width: 1000px)").matches) window.lenis ? lenis.scrollTo("#roasOut", { offset: -100 }) : $("roasOut").scrollIntoView();
  });
  form.addEventListener("input", (e) => {
    own = true;
    $("r-note").textContent = "الحساب على جهازك، ولا نحفظ أرقامك.";
    if (["r-price", "r-cost"].includes(e.target.id) || (e.target.id === "r-vat" && $("r-price").value)) fromProduct();
    show();
  });
  // الأرقام تنتقل إلى صفحة الحجز داخل المتصفح، وليس في الرابط. وهناك يقرر الزائر إرفاقها
  $("r-acts").addEventListener("click", (e) => {
    if (!e.target.closest("a")) return;
    try { note ? sessionStorage.setItem("saheel-roas", note) : sessionStorage.removeItem("saheel-roas"); } catch {}
    window.saheelTrack?.send("roas_to_booking");
  });
  // رجوع المتصفح يعيد ما كتبه الزائر
  addEventListener("pageshow", () => {
    own ||= [...form.querySelectorAll("input")].some((i) => (i.type === "checkbox" ? i.checked : i.value !== i.defaultValue));
    if (own) show();
  });
})();
