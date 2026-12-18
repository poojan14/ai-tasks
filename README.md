# NCB AI Field Lab

A training site with 5 pages showing practical AI use cases for narcotics enforcement officers. Every demo is free and runs in the browser.

| Page | Live demo |
|---|---|
| index.html | Overview and responsible-AI rules |
| intel.html | CDR upload → network graph + centrality ranking |
| cyber.html | Zero-shot AI chat screening + UPI / crypto wallet extraction |
| field.html | DETR object detection + vegetation (ExG) crop mask |
| casework.html | OCR, BERT-NER, Whisper speech-to-text, NDPS checklist |

## Test files
The `samples/` folder holds dummy CDRs, a chat export, a drone image, a scanned seizure note and a call script. Each page has a Test kit box with download links and the expected results.

## Deploy on GitHub Pages
1. Create a new public repository, e.g. `ncb-ai-lab`.
2. Upload every file in this folder (keep the `assets/` folder) to the root of the repository.
3. Go to **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**.
4. After about 1 minute the site is live at `https://<your-username>.github.io/ncb-ai-lab/`.

## Notes
- AI models load from jsDelivr and Hugging Face the first time (25–110 MB each); after that the browser caches them.
- Use Chrome or Edge on a laptop. Office networks that block huggingface.co will stop the AI parts; the rule-based parts still work.
- All data shown on the site is dummy data. Never upload real case material to a public site.
