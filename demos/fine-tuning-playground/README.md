# Fine-Tuning Playground

Personal Lab demo by Manav Shrivastava, built personally to explore the latest AI technology hands-on. Distinct from the nine production enterprise solutions.

Live: https://live-demo-lab.vercel.app/demos/fine-tuning-playground/
Lab: https://live-demo-lab.vercel.app

## What it proves

Dataset builder, LoRA and QLoRA GPU memory calculator, loss curve, export paths. Build a small instruction dataset, pick a base model and LoRA settings, calculate GPU memory, simulate the training loss curve, and compare before and after evaluation.

Honesty label: Calculator plus simulation. Synthetic data only, runs in the browser, nothing typed or uploaded leaves the page.

## Workflow

1. Dataset examples curated and deduplicated
2. Base model and adapter config chosen
3. Memory estimated before training starts
4. Training runs with loss and eval checkpoints
5. Adapter merged or exported to GGUF and ONNX

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/demos/fine-tuning-playground/
```

## Code map

- `index.html` page structure, workflow and architecture sections
- `app.js` interactive logic, commented sections
- `data/sample.json` sample data mirrored in app.js for zero-build reliability
- `architecture.md` component and sequence diagrams, contracts, failure modes, scaling
- Shared design: `../../assets/styles.css`

## Evaluation

Try the happy path, then the failure examples built into the page. Edge cases: Dataset leaks into eval set; Catastrophic forgetting of general skills; Rank too high overfits small data.

## Scaling and discussion

Start small, scale data quality before parameters, spot GPUs with checkpoints, cost per run tracked.

Discuss: LoRA rank and target modules; When fine-tuning beats RAG; Quantization impact on quality.

## Hosting

Primary live: https://live-demo-lab.vercel.app/demos/fine-tuning-playground/ (Vercel free Hobby). Mirror: GitHub Pages and Hugging Face static Space where verified in root README hosting matrix. Best alternative: Colab or Kaggle notebook in notebooks/, Hugging Face for adapters. Configs in repo root: netlify.toml, firebase.json, render.yaml, wrangler.toml, railway.json, deno.json.

## Production architecture and cost pack

See [architecture.md](architecture.md) for production reference architecture, AWS, Azure and GCP service mapping, deployment topology, resource sizing, monthly and yearly cost estimates by tier, scaling, security, observability and 18 interview discussion topics with answer pointers. Flagship platform view: [docs/production-architecture.md](../../docs/production-architecture.md).
