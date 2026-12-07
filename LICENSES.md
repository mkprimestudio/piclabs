# Licences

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
