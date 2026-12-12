# piclabs tools

574 free tools for PDFs, images, audio, data and code, in Arabic and English. Everything runs in the browser: no account, no upload, no server doing the work.

**Live site: https://piclabs.app**

## What it is

A static site with no build step and no framework. Each tool is a small module that runs on the page it is opened from, and the third-party libraries a tool needs (pdf.js, pdf-lib, JSZip, ONNX Runtime and others) are loaded from public CDNs only when that tool is used. `LICENSES.md` lists them with their licences.

## piclabs.app

[piclabs.app](https://piclabs.app) is the live site, and it serves this repository's build: the same tools, from Cloudflare Pages at the domain root.

- **Arabic and English.** Every tool works in Arabic, and the Arabic pages are a full right-to-left interface rather than a translated overlay.
- **Installable.** It is a PWA, so Chrome, Edge, Safari and Android can add it to the home screen or the desktop.
- **Offline after the first visit**, because a service worker precaches the shell and each tool's code the first time it is used.

A second copy of the same build runs on GitHub Pages at https://mkprimestudio.github.io/piclabs/, which is why the path shim described below exists.

## The four claims, and the one exception

1. **No sign-up.** There are no accounts and nothing to log in to.
2. **Your files stay on your device.** Files are read in the browser and the output is written back to your device. Nothing is uploaded.
3. **Works offline after the first visit.** A service worker precaches the app shell and each tool's code the first time it is used.
4. **Installable.** It is a PWA, so Chrome, Edge, Safari and Android can install it to the home screen or desktop.

The exception, stated plainly: **the OCR tools send the text they read to be corrected.** Image-to-text and the OCR features extract text on your device, then post that text, never the image and never the file, to `https://piclabs.app/api/clean` so a language model can fix recognition errors. Nothing else leaves the browser.

## Running it locally

The pages use root-absolute paths, so serve the repository root and open it at the root of the server:

```
python3 -m http.server 8080
# then open http://localhost:8080/
```

## Deploying

Any static host works. The production site is on Cloudflare Pages at the domain root. This repository also runs on GitHub Pages, where the site lives under `/piclabs/`: a small `PLROOT` shim in the HTML shells and a `BASE` prefix in the service worker keep every path correct in both places.

## Licence

MIT, see `LICENSE`. Third-party components keep their own licences, listed in `LICENSES.md`.
