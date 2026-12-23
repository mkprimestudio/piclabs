<div align="center">

# Piclabs

**أكتر من 600 أداة ملفات تعمل داخل متصفحك — ملفاتك على جهازك.**
**600+ file tools that run in your browser — your files stay on your device.**

**Android app on Google Play: https://play.google.com/store/apps/details?id=tech.piclabs.app**
**تطبيق أندرويد على جوجل بلاي: https://play.google.com/store/apps/details?id=tech.piclabs.app**

[![Website](https://img.shields.io/badge/piclabs.app-live-2563EB?style=flat-square&logo=googlechrome&logoColor=white)](https://piclabs.app)
[![Tools](https://img.shields.io/badge/tools-600%2B-2563EB?style=flat-square)](https://piclabs.app/all-tools)
[![License](https://img.shields.io/badge/license-AGPL--3.0-2563EB?style=flat-square)](LICENSE)
[![No sign-up](https://img.shields.io/badge/sign--up-not%20required-0F172A?style=flat-square)](#)
[![Offline](https://img.shields.io/badge/offline-after%20first%20visit-0F172A?style=flat-square)](#)

<a href="https://piclabs.app"><img src="docs/screenshot.png" alt="Piclabs home page — free file tools that work privately in your browser" width="880"></a>

</div>

**العربية** · [English below](#english)

بيك لابس (Piclabs) موقع أدوات مجاني: أكتر من 600 أداة لملفات PDF والصور والصوت والفيديو والنصوص والبيانات والكود، كلها تعمل داخل المتصفح. الملفات تُعالَج على جهاز المستخدم ولا تُرفع إلى أي سيرفر. بدون حساب وبدون تسجيل، ويعمل دون اتصال بعد أول زيارة.

- الموقع: https://piclabs.app
- النسخة العربية: https://piclabs.app/ar/
- الترخيص: AGPL-3.0 (انظر `LICENSE`)

## الأدوات

أكتر من 600 أداة موزعة على 15 قسمًا: PDF، المستندات المكتبية، الصور، الصوت والفيديو، البيانات، التصميم، الملفات، الأمان، الخصوصية، النصوص، الأعمال، وسائل التواصل، الأدوات المساعدة، تحويل الوحدات، المطورون. كل أداة لها صفحة خاصة بالعربية والإنجليزية على `/tools/<slug>/` و`/ar/tools/<slug>/`.

أمثلة: دمج وضغط PDF، PDF إلى Word، ضغط الصور وتحويل صيغها، استخراج النص من الصور (OCR عربي وإنجليزي)، عدّاد الكلمات، رموز QR، تشفير الملفات بكلمة سر، إزالة البيانات الوصفية، تحويل الوحدات، مواقيت الصلاة، لوحة رسم (Piclabs Draw).

**الخصوصية:** الأدوات المحلية تعالج الملف داخل المتصفح. الاستثناء الوحيد اختياري: زر «صحّح بالذكاء الاصطناعي» في أدوات OCR يرسل النص المقروء فقط، وليس الصورة، إلى Google للتصحيح.

## التشغيل محليًا

الموقع ملفات ثابتة، بدون بناء وبدون تبعيات:

```bash
git clone <repo-url> piclabs
cd piclabs
python3 -m http.server 8080
# ثم افتح http://localhost:8080
```

أو بأي سيرفر ثابت آخر (`npx serve`, nginx, Cloudflare Pages…). لاحظ أن بعض الأدوات تحتاج HTTPS أو localhost للوصول إلى واجهات المتصفح (الكاميرا، الحافظة، Service Worker).

بنية الملفات: `index.html` نقطة الدخول، `app.js` منطق التطبيق، `toolmap.js` خريطة الأدوات، `tools-impl-*.js` تنفيذ الأدوات على دفعات، `i18n-ar.js` نصوص العربية، `sw.js` العمل دون اتصال، ومجلدا `tools/` و`ar/tools/` لصفحات الأدوات.

## المساهمة

المشروع تحت AGPL-3.0: يمكنك استخدامه وتعديله وتوزيعه، وأي نسخة معدّلة تُقدَّم كخدمة على الشبكة يجب أن تُتاح شيفرتها المصدرية تحت نفس الترخيص.

---

## English

Piclabs is a free browser toolbox: 600+ tools for PDFs, images, audio and video, text, data and code. Everything runs inside the browser; files are processed on the user's device and are not uploaded. No account, no sign-up, and it works offline after the first visit.

- Site: https://piclabs.app
- Arabic: https://piclabs.app/ar/
- License: AGPL-3.0 (see `LICENSE`)

### Tools

600+ tools across 15 categories: PDF, Office, Images, Audio & Video, Data, Design, Files, Security, Privacy, Text, Business, Social, Utilities, Units conversion, Developer. Every tool has its own page in English and Arabic at `/tools/<slug>/` and `/ar/tools/<slug>/`.

Examples: merge and compress PDFs, PDF to Word, image compression and format conversion, image OCR (Arabic and English), word counter, QR codes, file encryption with a password, metadata removal, unit converters, prayer times, and Piclabs Draw.

**Privacy:** local tools process files in the browser. The only exception is optional: the "Fix with AI" button in the OCR tools sends the recognised text, never the image, to Google for correction.

### Run locally

The site is static: no build step, no dependencies.

```bash
git clone <repo-url> piclabs
cd piclabs
python3 -m http.server 8080
# open http://localhost:8080
```

Any static server works (`npx serve`, nginx, Cloudflare Pages…). Some tools need HTTPS or localhost for browser APIs (camera, clipboard, Service Worker).

Layout: `index.html` entry point, `app.js` app logic, `toolmap.js` the tool map, `tools-impl-*.js` tool implementations in batches, `i18n-ar.js` Arabic strings, `sw.js` offline support, and the `tools/` and `ar/tools/` page directories.

### Contributing

Licensed under AGPL-3.0: you may use, modify and distribute it, and any modified version offered as a network service must publish its source under the same license.
