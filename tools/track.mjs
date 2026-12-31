// القياس. المعرّف يعمل في نسخة النشر فقط، ولا يُحمّل قبل موافقة الزائر. الشرح في docs/TRACKING.md
import { live } from "./trust.mjs";

export const track = { gtm: "" }; // معرّف حاوية Google Tag Manager، مثل GTM-XXXXXXX
if (track.gtm && !/^GTM-[A-Z0-9]+$/.test(track.gtm)) throw new Error("معرّف Google Tag Manager غير صحيح في tools/track.mjs");
export const measuring = Boolean(track.gtm && live);
export const trackTag = (label) => `<script src="js/track.js?v=1" data-page="${label}"${measuring ? ` data-gtm="${track.gtm}"` : ""}></script>`;
