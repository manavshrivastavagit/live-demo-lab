# Edge AI Optimizer

Personal Lab demo by Manav Shrivastava, built personally to explore the latest AI technology hands-on. Distinct from the nine production enterprise solutions.

Live: https://live-demo-lab.vercel.app/demos/edge-ai-optimizer/
Lab: https://live-demo-lab.vercel.app

## What it proves

Quantization, pruning and distillation tradeoffs for phone, laptop and edge devices. Pick a model and target device, then tune quantization, pruning and distillation. Size, latency and accuracy tradeoffs update together, with a deployment recommendation for ONNX or WebGPU.

Honesty label: Illustrative model, labelled. Synthetic data only, runs in the browser, nothing typed or uploaded leaves the page.

## Workflow

1. Base model profile selected
2. Quantization level chosen
3. Pruning and distillation applied
4. Device constraints checked
5. Export target recommended with tradeoffs

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/demos/edge-ai-optimizer/
```

## Code map

- `index.html` page structure, workflow and architecture sections
- `app.js` interactive logic, commented sections
- `data/sample.json` sample data mirrored in app.js for zero-build reliability
- `architecture.md` component and sequence diagrams, contracts, failure modes, scaling
- Shared design: `../../assets/styles.css`

## Evaluation

Try the happy path, then the failure examples built into the page. Edge cases: Operator not supported on device runtime; Accuracy cliff below 4-bit for some layers; Thermal throttling on sustained load.

## Scaling and discussion

Per-device model variants from one pipeline, over-the-air updates, telemetry on real latency and crashes.

Discuss: INT8 versus INT4 quality cliffs; Distillation data design; WebGPU readiness for production.

## Hosting

Primary live: https://live-demo-lab.vercel.app/demos/edge-ai-optimizer/ (Vercel free Hobby). Mirror: GitHub Pages and Hugging Face static Space where verified in root README hosting matrix. Best alternative: Hugging Face static Space with ONNX WebGPU. Configs in repo root: netlify.toml, firebase.json, render.yaml, wrangler.toml, railway.json, deno.json.

## Production architecture and cost pack

See [architecture.md](architecture.md) for production reference architecture, AWS, Azure and GCP service mapping, deployment topology, resource sizing, monthly and yearly cost estimates by tier, scaling, security, observability and 18 interview discussion topics with answer pointers. Flagship platform view: [docs/production-architecture.md](../../docs/production-architecture.md).
