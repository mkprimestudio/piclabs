# Licences

## Piclabs Draw (the whiteboard)

The board at /tools/draw/ is a single prebuilt bundle in `vendor/pldraw/`. It is built
from these packages, all of which allow commercial use and modification:

| Component | Version | Licence | Source |
| --- | --- | --- | --- |
| @excalidraw/excalidraw (editor, MIT licensed open-source code) | 0.18.1 | MIT | https://github.com/excalidraw/excalidraw |
| roughjs (its sketch renderer) | 4.6.6 | MIT | https://github.com/rough-stuff/rough |
| react / react-dom | 19.2.0 | MIT | https://github.com/facebook/react |
| mermaid + @mermaid-js/parser, cytoscape (loaded only if the Mermaid import is used) | as bundled | MIT | https://github.com/mermaid-js/mermaid |
| katex (loaded only if a formula is inserted) | as bundled | MIT | https://github.com/KaTeX/KaTeX |
| dompurify | as bundled | MPL-2.0 OR Apache-2.0 (used under Apache-2.0) | https://github.com/cure53/DOMPurify |

The rest of the bundle's dependency tree is MIT, ISC, Apache-2.0, BSD-3-Clause, 0BSD or
CC0-1.0. No GPL, AGPL or paid component is included. The Excalidraw name and logo are not
used in the interface; the product is presented as Piclabs Draw.

The editor bundle is fetched only on the Piclabs Draw page. Nothing else on the site loads
it, and no other page's payload changed.

The permission notices those licences require to travel with the software are
reproduced in full, verbatim from the installed packages, in
[THIRD-PARTY-NOTICES.txt](/THIRD-PARTY-NOTICES.txt). This page stays the readable
summary; that file is the notices themselves.

piclabs tools is a static site. Everything runs in the browser, and the libraries below are loaded from public CDNs at the moment a tool needs them, not bundled into the page.

## OCR

| Component | Licence | Source |
| --- | --- | --- |
| PaddleOCR PP-OCR models (detection, Arabic recognition) | Apache-2.0 | https://github.com/PaddlePaddle/PaddleOCR |
| Arabic recognition weights (ONNX conversion) | Apache-2.0 | https://huggingface.co/deepghs/paddleocr |
| @ocr-web/core, @ocr-web/models-ppocrv5 (inference pipeline) | MIT | https://github.com/bent2685/ocr-web |
| onnxruntime-web | MIT | https://github.com/microsoft/onnxruntime |

## PDF

| Component | Licence | Source |
| --- | --- | --- |
| @cantoo/pdf-lib | MIT | https://github.com/cantoo-scribe/pdf-lib |
| @pdf-lib/fontkit | MIT | https://github.com/Hopding/fontkit |
| pdf.js | Apache-2.0 | https://github.com/mozilla/pdf.js |

## Files and images

| Component | Licence | Source |
| --- | --- | --- |
| JSZip (used under the MIT option of its dual licence) | MIT or GPL-3.0-or-later | https://github.com/Stuk/jszip |
| gifenc | MIT | https://github.com/mattdesl/gifenc |

## Media (video and audio)

| Component | Licence | Source |
| --- | --- | --- |
| mediabunny (vendored as vendor/mediabunny/mediabunny.min.js) | MPL-2.0 | https://github.com/Vanilagy/mediabunny |

mediabunny is used unmodified; its MPL-2.0 notice travels in the file header.

## Arabic text shaping

| Component | Licence | Source |
| --- | --- | --- |
| arabic-persian-reshaper (vendored as fonts/reshaper.js) | MIT | https://github.com/alex-clay/arabic-persian-reshaper |

## Fonts

| Font | Licence | Source |
| --- | --- | --- |
| Noto Naskh Arabic | SIL Open Font License 1.1 | https://fonts.google.com/noto/specimen/Noto+Naskh+Arabic |
| Bricolage Grotesque | SIL Open Font License 1.1 | https://fonts.google.com/specimen/Bricolage+Grotesque |
| Figtree | SIL Open Font License 1.1 | https://fonts.google.com/specimen/Figtree |

The site's own code (HTML, CSS, JavaScript written for piclabs tools) is not covered by these licences.
