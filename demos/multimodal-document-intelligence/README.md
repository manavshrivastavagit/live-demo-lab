# Multimodal Document Intelligence

Personal Lab demo by Manav Shrivastava, built personally to explore the latest AI technology hands-on. Distinct from the nine production enterprise solutions.

Live: https://live-demo-lab.vercel.app/demos/multimodal-document-intelligence/
Lab: https://live-demo-lab.vercel.app

## What it proves

Extract fields and tables from invoices and contracts, validate, route low confidence to review. Pick a sample invoice or contract, or paste your own text and preview an image. Fields are extracted locally with confidence, validation rules run, and uncertain values go to a human review queue.

Honesty label: Simulation plus local parsing. Synthetic data only, runs in the browser, nothing typed or uploaded leaves the page.

## Workflow

1. Document arrives as image, PDF or text
2. Layout and OCR extract blocks and tables
3. Vision language model maps fields to schema
4. Validation rules check totals, dates and tax
5. Low confidence fields go to human review

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/demos/multimodal-document-intelligence/
```

## Code map

- `index.html` page structure, workflow and architecture sections
- `app.js` interactive logic, commented sections
- `data/sample.json` sample data mirrored in app.js for zero-build reliability
- `architecture.md` component and sequence diagrams, contracts, failure modes, scaling
- Shared design: `../../assets/styles.css`

## Evaluation

Try the happy path, then the failure examples built into the page. Edge cases: Rotated or low contrast scans; Multi-page contracts with annexures; Handwritten corrections over printed text.

## Scaling and discussion

Queue pages in parallel, cache OCR, small extractor first and larger vision model only for low confidence pages. Cost tracked per page.

Discuss: When vision model beats OCR plus rules; Confidence thresholds and review staffing; Schema versioning for new document types.

## Hosting

Primary live: https://live-demo-lab.vercel.app/demos/multimodal-document-intelligence/ (Vercel free Hobby). Mirror: GitHub Pages and Hugging Face static Space where verified in root README hosting matrix. Best alternative: Render or Railway Python API for OCR workers, Supabase storage for documents. Configs in repo root: netlify.toml, firebase.json, render.yaml, wrangler.toml, railway.json, deno.json.

## Production architecture and cost pack

See [architecture.md](architecture.md) for production reference architecture, AWS, Azure and GCP service mapping, deployment topology, resource sizing, monthly and yearly cost estimates by tier, scaling, security, observability and 18 interview discussion topics with answer pointers. Flagship platform view: [docs/production-architecture.md](../../docs/production-architecture.md).
