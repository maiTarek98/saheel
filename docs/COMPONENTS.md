# دليل المكوّنات للـbackend

كل شكل متكرر في الموقع له مكوّن واحد. اعمل لكل صف في الجدول partial واحدًا (Blade أو Twig أو غيرهما)، واستدعه في كل الصفحات.

- **المعاينة:** افتح `components.html`. تعرض كل مكوّن مرة، ومعه الـHTML المطلوب.
- **المصدر:** `tools/components.mjs`. كل دالة تأخذ بيانات جاهزة وتُخرج HTML، ولا تعرف من أين جاءت البيانات.
- **تحويل البيانات إلى حقول المكوّن:** `tools/sections.mjs` و`articleCard` في `tools/blog.mjs`. هذا دور الـcontroller.
- **البيانات:** `data/content.json`.

## المكوّنات

| المكوّن | الحقول | أين يُستخدم | البيانات |
|---|---|---|---|
| `card` | `href`، `title`، `text`، `image{src, srcset, sizes, alt, width, height}`، `shape`، `meta[]`، `tag` | كل الخدمات والمسارات والمقالات | `services`، `service_groups`، `articles` |
| `cards` | `layout`، `items[]` | حاوية الكروت | |
| `storeCard` | `slug`، `name`، `category`، `image`، `stats[]`، `href`، `anchor`، `on` | صفحة النتائج، وعارض الرئيسية | `results` |
| `stats` | `items[{label, value, unit, big}]`، `cls` | داخل `storeCard`، ومجموع النتائج | `results` |
| `definitions` | `items[{term, text}]`، `cls` | القيم، تفاصيل الخدمة، قراءة الأرقام | `values`، `services[].work` |
| `accordion` | `id`، `items[{question, answer}]`، `open` | الرئيسية، الأسئلة | `faqs` |
| `quotes`، `voices` | `items[{text, name}]`، ومع `voices` العنوان والزر | الرئيسية، النتائج | `testimonials` |
| `pick` | `name`، `value`، `text`، `on` | اختيارات الحجز وفحص المتجر | |
| `track` | `items[{name, text, when, from, to, details[]}]` | رحلة الشراكة، وخطة رمضان | `journey`، `season.plan` |
| `packageCard` | `id`، `name`، `fit`، `services[]`، `from`، `per` | الباقات | `packages` |
| `workCard` | `id`، `type`، `typeName`، `shape` (wide أو square)، `client`، `line`، `alt`، `video` | أعمالنا | `portfolio` |
| `workSlot` | `type`، `typeName`، `shape` | مكان عمل لم يصل، في المعاينة فقط | |
| `todo`، `draftNote` | `text` | بيانات تنتظر العميل، في المعاينة فقط | |
| `steps` | `items[{name, text}]` | محطات الرئيسية، التواصل، تفاصيل الموعد | `journey` |
| `bookButton` | `text`، `service`، `ink`، `cls` | الزر الرئيسي في الموقع، يفتح `/book` | |
| `waButton`، `waLine`، `lineButton`، `phoneButton` | `text`، `message`، `ink` / `href`، `icon` | الأسئلة السريعة وبجانب زر الحجز | `site.phone` |
| `field`، `serviceSelect` | `id`، `label`، `optional`، `error`، `tag`، `input{}` / `groups[]` | الحجز، التواصل | `service_groups`، `services` |
| `cta` | `title`، `text`، `buttons[]`، `id` | آخر الصفحات | |
| `proof` | `title`، `text`، `value`، `unit`، `button` | من نحن، والخدمات التي لها نتيجة | |
| `listSection` | `title`، `text`، `items[]`، `id`، `cls` | مسارات الخدمات، «اقرأ أيضًا» | |
| `plainHero` | `title`، `text` | المدونة، صفحات الترقيم، الخصوصية | |
| `crumbs` | `items[{href, name}]` | الخدمة، المقال | |
| `metaLine` | `items[]` | كارت المقال، وأعلى المقال | |
| `toc` | `title`، `items[{id, name}]` | المقال، الخصوصية | عناوين `h2` |
| `pager` (في `paginate.mjs`) | `file`، `now`، `last`، `label` | المدونة، النتائج | |
| `menuGroup`، `linkList`، `socialLink` | `href`، `name`، `links[]` / `icon` | الهيدر، قائمة الموبايل، الفوتر | `service_groups`، `services` |
| `menuShot` | `href`، `name`، `category`، `image` | قائمة «نتائجنا» في الهيدر | `stores` |

الهيدر والفوتر وزر واتساب ورابط «تخطَّ إلى المحتوى»: layout واحد لكل الصفحات، ومصدرها `index.html`. الرابط أول عنصر في `body`، وهدفه `#main-start` أول عنصر في `main`.

الأقسام من الثالث فصاعدًا تُحسب بعد فتح الصفحة لتخفيف الحمل (`content-visibility` في `home-1.css`، ويفتحها `main.js`). اجعل كل قسم `section` مباشرة داخل `main`.

## الكارت

الـHTML ثابت، والحاوية هي التي ترتّبه:

```html
<ul class="tiles tiles-4">
  <li class="tile">
    <span class="tile-media arch"><img src="" alt="" width="490" height="508" loading="lazy" /></span>
    <div class="tile-body">
      <h3 class="tile-title"><a href="">الاسم</a></h3>
      <p>الوصف</p>
    </div>
  </li>
</ul>
```

| الحاوية | الشكل | المكان |
|---|---|---|
| `tiles-slider` | شريط يُسحب | خدمات الرئيسية (مع `id="arcade"`) |
| `tiles-4` | أربعة أعمدة | المسارات |
| `tiles-3` | ثلاثة أعمدة | «خدمات تكمل معها» |
| `tiles-posts` | ثلاثة أعمدة للمقالات | المدونة، الرئيسية |
| `tiles-rows` | صفوف بصورة صغيرة وسهم | صفحة الخدمات، «اقرأ أيضًا» |

- `tile-media` معها `arch` للخدمات، أو `cover` للمقالات.
- صورة المقال ثلاثة مقاسات: `slug.webp` بمقاس 1000، و`slug-m.webp` بمقاس 640 للجوال، و`slug-s.webp` بمقاس 300 داخل `tiles-rows`. كارت `tiles-posts` يضع الأول والثاني في `srcset` مع `sizes`.
- `tag` يتغير حسب ترتيب العناوين: `h2` في صفحة المدونة، و`h3` تحت عنوان قسم.
- الكارت كله قابل للضغط من رابط العنوان. لا تضف رابطًا ثانيًا حوله.
- اسم الكلاس `tile` وليس `card`، لأن Bootstrap له `.card` بتنسيق مختلف.

مثال Blade:

```blade
{{-- resources/views/components/card.blade.php --}}
@props(['href', 'title', 'text', 'image', 'shape' => 'arch', 'meta' => [], 'tag' => 'h3'])
<li class="tile">
  <span class="tile-media {{ $shape }}"><img src="{{ $image['src'] }}" alt="{{ $image['alt'] ?? '' }}" width="{{ $image['width'] }}" height="{{ $image['height'] }}" loading="lazy" /></span>
  <div class="tile-body">
    @if ($meta)<div class="post-meta">@foreach ($meta as $m)<span>{{ $m }}</span>@endforeach</div>@endif
    <{{ $tag }} class="tile-title"><a href="{{ $href }}">{{ $title }}</a></{{ $tag }}>
    <p>{{ $text }}</p>
  </div>
</li>
```

## كارت المتجر

نفس الـHTML في المكانين. داخل `.shops` يظهر صورة وبجانبها النص، وداخل `.panels` يظهر في عارض الرئيسية. في العارض: `on` للمتجر الأول فقط، وعدد أزرار `.names` وترتيبها مثل الكروت.

## قواعد

- الإنجليزية تُولّد من المكوّنات نفسها، فلا تكتب قالبًا ثانيًا لها. استخدم `inline-start` و`inline-end` بدل `right` و`left` في CSS، وما لا يصلح له ذلك فمكانه `css/ltr.css`. راجع `docs/ENGLISH.md`.
- شكل جديد متكرر: دالة في `components.mjs`، ثم صف هنا، ثم عنصر في `tools/kit.mjs`.
- لا تعدّل ما بين `<!-- part:... -->` و`<!-- /part -->` في `index.html`، لأن البناء يكتب فوقه.
- النص المتكرر يُكتب مرة واحدة: `content.mjs` أو `services.mjs` أو `articles.mjs` أو `works.mjs`.
- بعد أي تعديل: `node tools/build.mjs`.
- `answer` في الأسئلة و`body_html` في المقالات فيهما HTML. نظّفهما عند الحفظ واطبعهما بلا escape. الباقي كله بـescape.
