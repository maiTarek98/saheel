// سكرول ناعم للماوس في كل الصفحات. اللمس يبقى طبيعيًا كما في الجهاز
if (window.Lenis && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  window.lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: { offset: -76, duration: 1.2 } });
}
