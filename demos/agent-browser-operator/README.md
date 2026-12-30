# Agent Browser Operator

Personal Lab demo by Manav Shrivastava, built personally to explore the latest AI technology hands-on. Distinct from the nine production enterprise solutions.

Live: https://live-demo-lab.vercel.app/demos/agent-browser-operator/
Lab: https://live-demo-lab.vercel.app

## What it proves

Plan, act, observe loop on sample web pages with DOM snapshot and human approval. Give the agent a task on a sample web app. Watch the plan, act, observe loop read the DOM snapshot, click and type, and stop for your approval before any submit action.

Honesty label: Simulation, approval gated. Synthetic data only, runs in the browser, nothing typed or uploaded leaves the page.

## Workflow

1. Task and goal constraints received
2. Page snapshot captured from DOM
3. Planner chooses next action
4. Action executed and result observed
5. Submit waits for human approval

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/demos/agent-browser-operator/
```

## Code map

- `index.html` page structure, workflow and architecture sections
- `app.js` interactive logic, commented sections
- `data/sample.json` sample data mirrored in app.js for zero-build reliability
- `architecture.md` component and sequence diagrams, contracts, failure modes, scaling
- Shared design: `../../assets/styles.css`

## Evaluation

Try the happy path, then the failure examples built into the page. Edge cases: Page layout changes mid-task; Modal or cookie banner blocks action; Ambiguous button labels.

## Scaling and discussion

Parallel sessions in isolated browsers, replayable traces, action cache for stable flows, cost per task tracked.

Discuss: DOM snapshot versus screenshot grounding; When browser agents beat APIs; Guardrails for irreversible actions.

## Hosting

Primary live: https://live-demo-lab.vercel.app/demos/agent-browser-operator/ (Vercel free Hobby). Mirror: GitHub Pages and Hugging Face static Space where verified in root README hosting matrix. Best alternative: Render or Railway container for isolated browser sessions. Configs in repo root: netlify.toml, firebase.json, render.yaml, wrangler.toml, railway.json, deno.json.

## Production architecture and cost pack

See [architecture.md](architecture.md) for production reference architecture, AWS, Azure and GCP service mapping, deployment topology, resource sizing, monthly and yearly cost estimates by tier, scaling, security, observability and 18 interview discussion topics with answer pointers. Flagship platform view: [docs/production-architecture.md](../../docs/production-architecture.md).
