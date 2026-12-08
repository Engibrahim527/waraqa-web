---
name: frontend-roadmap
description: Frontend craft guide for ورقة's web UI (index.html, studio/studio.js). Use when changing layout, CSS, or interaction in this repo, or when the user asks for a redesign that should not look AI-generated. Based on the learning path in github.com/urboifox/frontend-roadmap (HTML → CSS → Git → JS → CLI → Tailwind → React → state → motion → TypeScript → Node → Next.js → testing).
---

# مهارة الواجهة الأمامية لـ«ورقة»

المصدر: خارطة طريق تعلم الواجهة الأمامية في
https://github.com/urboifox/frontend-roadmap
هذه الخارطة مسار تعلّم وليست أداة. هنا حُوِّلت إلى قواعد عملية لهذا المشروع.

## الأساس أولاً (HTML و CSS قبل أي إطار)
- المشروع ملف `index.html` واحد ووحدة `studio/studio.js`، بلا إطار. لا تُدخل React أو Tailwind أو أداة بناء.
- استعمل وسوم HTML الصحيحة: `button` للأفعال، و`label` مع الحقول، و`role="dialog"` للأوراق المنزلقة.
- الاتجاه RTL: استعمل الخصائص المنطقية (`margin-inline-start`، `inset-inline-start`، `border-inline-start`) بدل left/right.
- الأرقام والمقاسات داخل نص عربي تُعزل بـ `⁦…⁩` أو `direction:ltr`، ويُستعمل `font-variant-numeric:tabular-nums`.

## JavaScript
- لا تغيّر أسماء الأصناف (classes) ولا المعرّفات (ids): الشيفرة تعتمد عليها.
- كل شيء محلي داخل الجهاز؛ لا تُرسل صوراً إلى أي خادم.
- بعد كل تعديل: افتح الصفحة، وافحص `pageerror` في المتصفح، وجرّب الوضعين الفاتح والداكن.

## Git والنشر
- النشر عبر GitHub Pages من الفرع `main`.
- كل نشر يرفع `APP_VERSION` في `index.html` و`v` في `version.json` معاً، مع ملاحظات عربية قصيرة، حتى تظهر رسالة التحديث.

## حتى لا تبدو الواجهة مولّدة آلياً
- لا بطاقات متطابقة بزوايا كبيرة (16–20px) ولا مربعات أيقونات بألوان باستيل. الزوايا هنا من 3 إلى 8px.
- لون الإبراز (`--clay`، أخضر الختم) قليل ومقصود: للتحديد والحالة فقط. الأزرار الأساسية بلون الحبر.
- التسلسل البصري بالخط والخطوط الفاصلة الرفيعة، لا بالظلال الكثيرة.
- العناوين بخط Noto Kufi Arabic، والنص بخط IBM Plex Sans Arabic.
- التفاصيل تأتي من عالم المنتج: شبكة سطح القص، وعلامات القص في زوايا الخانات، ومفاتيح التبديل المربعة.
- لا تكتب نصوصاً تسويقية عامة ولا رموزاً تعبيرية في الواجهة.
