// ملف مولّد من js/roas.js، لا تعدّله هنا

(() => {
  const $ = (id) => document.getElementById(id);
  const form = $("roasForm");
  if (!form) return;
  const VAT = 1.15;
  const sar = (n) => Math.round(n).toLocaleString("en-US");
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
  let own = false; 
  let note = "";
  const show = () => {
    const vat = $("r-vat").checked ? VAT : 1;
    const spend = num("r-spend");
    const sales = num("r-sales") / vat;
    const margin = num("r-margin") / 100;
    const ok = { "r-spend": spend > 0, "r-sales": sales >= 0, "r-margin": margin > 0 && margin <= 1 };
    for (const id in ok) err(id, !ok[id] && $(id).value.trim() !== "");
    const out = $("roasOut");
    const hasRoas = ok["r-spend"] && ok["r-sales"];
    const roas = sales / spend;
    $("r-roas").textContent = hasRoas ? roas.toFixed(2) : "0.00";
    note = "";
    if (!hasRoas || !ok["r-margin"]) {
      out.dataset.state = "wait";
      $("r-say").textContent = hasRoas ? "Profit margin still missing" : "Complete the numbers";
      $("r-why").textContent = hasRoas ? "Without it we can't tell whether this return is a profit or a loss." : "We need your ad spend, the sales it brought and your profit margin.";
      for (const id of ["r-even", "r-profit", "r-most"]) $(id).textContent = "Not calculated yet";
      return;
    }
    const even = 1 / margin;
    const most = sales * margin;
    const profit = most - spend;
    const state = Math.abs(profit) <= spend * 0.05 ? "even" : profit > 0 ? "win" : "loss";
    out.dataset.state = state;
    const top = Math.max(roas, even) * 1.25;
    $("r-bar").style.setProperty("--now", `${(roas / top) * 100}%`);
    $("r-bar").style.setProperty("--even", `${(even / top) * 100}%`);
    $("r-say").textContent = { win: "Your campaign is profitable", even: "Your campaign is roughly at break-even", loss: "Your campaign is losing money" }[state];
    $("r-why").textContent = {
      win: `You keep SAR ${sar(profit)} after product and ad costs.`,
      even: "Sales cover their own cost and the ad cost, with no profit to speak of.",
      loss: `You need SAR ${sar((spend * even - sales) * vat)} more in sales from the same ads to break even.`,
    }[state];
    put("r-even", even.toFixed(2));
    put("r-profit", (profit < -0.5 ? "-" : "") + sar(Math.abs(profit)), " SAR");
    put("r-most", sar(most), " SAR");
    if (own) note = `Ad spend SAR ${sar(spend)}, sales from it SAR ${sar(sales)}, margin ${+(margin * 100).toFixed(1)}%, ROAS ${roas.toFixed(2)}, break-even ${even.toFixed(2)}`;
  };
  const fromProduct = () => {
    const price = num("r-price") / ($("r-vat").checked ? VAT : 1);
    const cost = num("r-cost");
    const ready = price > 0 && cost >= 0;
    $("r-low").hidden = !(ready && cost >= price);
    if (ready) $("r-margin").value = cost < price ? +(((price - cost) / price) * 100).toFixed(1) : "";
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const empty = ["r-spend", "r-sales", "r-margin"].find((id) => !$(id).value.trim() || $(id).getAttribute("aria-invalid") === "true");
    if (empty) return $(empty).focus();
    document.activeElement?.blur();
    if (matchMedia("(max-width: 1000px)").matches) window.lenis ? lenis.scrollTo("#roasOut", { offset: -100 }) : $("roasOut").scrollIntoView();
  });
  form.addEventListener("input", (e) => {
    own = true;
    $("r-note").textContent = "The calculation runs on your device, and we don't store your numbers.";
    if (["r-price", "r-cost"].includes(e.target.id) || (e.target.id === "r-vat" && $("r-price").value)) fromProduct();
    show();
  });
  $("r-acts").addEventListener("click", (e) => {
    if (!e.target.closest("a")) return;
    try { note ? sessionStorage.setItem("saheel-roas", note) : sessionStorage.removeItem("saheel-roas"); } catch {}
    window.saheelTrack?.send("roas_to_booking");
  });
  addEventListener("pageshow", () => {
    own ||= [...form.querySelectorAll("input")].some((i) => (i.type === "checkbox" ? i.checked : i.value !== i.defaultValue));
    if (own) show();
  });
})();
