# LLM Observability and Evals

Personal Lab demo by Manav Shrivastava, built personally to explore the latest AI technology hands-on. Distinct from the nine production enterprise solutions.

Live: https://live-demo-lab.vercel.app/demos/llm-observability-evals/
Lab: https://live-demo-lab.vercel.app

## What it proves

Prompt versions, traces, token cost, latency, regression diff and drift alerts. Run an evaluation set against two prompt versions. Compare traces, tokens, cost, latency and quality scores, see the regression diff, and set a drift alert threshold.

Honesty label: Simulation with real calculations. Synthetic data only, runs in the browser, nothing typed or uploaded leaves the page.

## Workflow

1. Prompt version registered with change note
2. Eval dataset runs against both versions
3. Traces capture tokens, cost and latency
4. Scores compared with regression diff
5. Drift monitor alerts on quality drop

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/demos/llm-observability-evals/
```

## Code map

- `index.html` page structure, workflow and architecture sections
- `app.js` interactive logic, commented sections
- `data/sample.json` sample data mirrored in app.js for zero-build reliability
- `architecture.md` component and sequence diagrams, contracts, failure modes, scaling
- Shared design: `../../assets/styles.css`

## Evaluation

Try the happy path, then the failure examples built into the page. Edge cases: Grader disagrees with human labels; Eval set too easy, scores saturate; Traffic mix shifts, drift is real.

## Scaling and discussion

Sample traces in production, full capture on errors, evals in CI, cost attribution per feature and tenant.

Discuss: Choosing graders that match human judgement; Regression gates in CI for prompts; Drift detection without false alarms.

## Hosting

Primary live: https://live-demo-lab.vercel.app/demos/llm-observability-evals/ (Vercel free Hobby). Mirror: GitHub Pages and Hugging Face static Space where verified in root README hosting matrix. Best alternative: Streamlit wrapper in streamlit/, Neon Postgres for traces. Configs in repo root: netlify.toml, firebase.json, render.yaml, wrangler.toml, railway.json, deno.json.

## Production architecture and cost pack

See [architecture.md](architecture.md) for production reference architecture, AWS, Azure and GCP service mapping, deployment topology, resource sizing, monthly and yearly cost estimates by tier, scaling, security, observability and 18 interview discussion topics with answer pointers. Flagship platform view: [docs/production-architecture.md](../../docs/production-architecture.md).
