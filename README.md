<div align="center">

<img src="banner.png" alt="Piclabs: 600+ file, image and PDF tools that run inside your browser" width="1200">

<h1>600+ file tools that never upload your files.</h1>

<p>
  <a href="https://piclabs.app"><img src="https://img.shields.io/badge/piclabs.app-open-3B82F6?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Open piclabs.app"></a>
  <a href="https://github.com/mkprimestudio/piclabs"><img src="https://img.shields.io/badge/source-GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="Source on GitHub"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-22C55E?style=for-the-badge" alt="License: AGPL-3.0"></a>
  <a href="https://github.com/mkprimestudio/piclabs/releases/latest"><img src="https://img.shields.io/badge/APK-v1.0.4%20%C2%B7%203.8%20MB-0F172A?style=for-the-badge&logo=android&logoColor=3DDC84" alt="Android APK, v1.0.4, 3.8 MB"></a>
</p>

</div>

Piclabs is a free browser toolbox: 600+ tools for PDFs, images, audio and video, text, data and code.
Every file is processed on the device it is already on. Nothing is uploaded, there is no account, and the site keeps working offline after the first visit.

<a href="https://piclabs.app"><img src="docs/screenshot.png" alt="Piclabs home page" width="900"></a>

## Who it's for

- Anyone who needs one file job done now and does not want to install a program or hand a document to a stranger's server: merge two PDFs, shrink photos for a form, turn a scan into Word, pull the text out of an image.
- People on a work, school or borrowed computer where nothing can be installed.
- Anyone on a slow or metered connection, or working with a document that should not leave the machine.

## How to run

The site is static: no build step, no dependencies, no backend.

```bash
git clone https://github.com/mkprimestudio/piclabs.git
cd piclabs
python3 -m http.server 8080
# open http://localhost:8080
```

Any static server works (`npx serve`, nginx, Cloudflare Pages). A few tools need HTTPS or localhost for browser APIs (camera, clipboard, Service Worker).

## What's inside

600+ tools across 15 sections: PDF, Office documents, images, audio and video, data, design, files, security, privacy, text, business, social, utilities, unit conversion, and developer tools. Every tool has its own page in English at `/tools/<slug>/` and in Arabic at `/ar/tools/<slug>/`.

Examples: merge and compress PDFs, PDF to Word, image compression and format conversion, image OCR in Arabic and English, word counter, QR codes, file encryption with a password, metadata removal, unit converters, prayer times, and Piclabs Draw.

Layout: `index.html` is the entry point, `app.js` the app logic, `toolmap.js` the tool map, `tools-impl-*.js` the tool implementations in batches, `i18n-ar.js` the Arabic strings, `sw.js` offline support, and `tools/` plus `ar/tools/` hold the per-tool pages.

**Privacy:** the local tools process the file inside the browser. The one exception is optional: the "Fix with AI" button in the OCR tools sends the recognised text, never the image, to Google for correction.

## Android

The same toolbox ships as an Android app on Google Play: [tech.piclabs.app](https://play.google.com/store/apps/details?id=tech.piclabs.app). APK builds are attached to [Releases](https://github.com/mkprimestudio/piclabs/releases) (`piclabs-1.0.4.apk`, 3.8 MB, Android 6.0 and newer).

## License

AGPL-3.0, see [`LICENSE`](LICENSE). You may use, modify and distribute it. If you run a modified version as a network service, you have to publish its source under the same license.

---

<div dir="rtl">

## العربية

بيك لابس موقع أدوات مجاني: أكتر من 600 أداة لملفات PDF والصور والصوت والفيديو والنصوص والبيانات والكود، كلها تعمل داخل المتصفح. الملفات تُعالَج على جهاز المستخدم ولا تُرفع إلى أي سيرفر. بدون حساب وبدون تسجيل، ويعمل دون اتصال بعد أول زيارة.

- الموقع: https://piclabs.app
- النسخة العربية: https://piclabs.app/ar/
- الترخيص: AGPL-3.0 (انظر `LICENSE`)

### لمين الأداة

- أي حد محتاج يخلّص شغلانة على ملف دلوقتي، من غير ما ينزّل برنامج ولا يرفع مستند على سيرفر حد تاني: دمج PDF، ضغط صور لفورم، تحويل سكان لكلمة، استخراج نص من صورة.
- اللي شغال على جهاز شغل أو جامعة أو جهاز مش بتاعه، ومش قادر ينزّل حاجة.
- اللي النت عنده ضعيف أو محدود، أو الملف اللي في إيده المفروض ما يخرجش من الجهاز.

### التشغيل محليًا

```bash
git clone https://github.com/mkprimestudio/piclabs.git
cd piclabs
python3 -m http.server 8080
# ثم افتح http://localhost:8080
```

أو بأي سيرفر ثابت آخر. بعض الأدوات تحتاج HTTPS أو localhost للوصول إلى واجهات المتصفح (الكاميرا، الحافظة، Service Worker).

### الأدوات

أكتر من 600 أداة موزعة على 15 قسمًا: PDF، المستندات المكتبية، الصور، الصوت والفيديو، البيانات، التصميم، الملفات، الأمان، الخصوصية، النصوص، الأعمال، وسائل التواصل، الأدوات المساعدة، تحويل الوحدات، المطورون.

**الخصوصية:** الأدوات المحلية تعالج الملف داخل المتصفح. الاستثناء الوحيد اختياري: زر «صحّح بالذكاء الاصطناعي» في أدوات OCR يرسل النص المقروء فقط، وليس الصورة، إلى Google للتصحيح.

</div>
