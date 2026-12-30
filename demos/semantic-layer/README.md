# Enterprise Semantic Layer, Text-to-SQL

Live demo: https://live-demo-lab.vercel.app/demos/semantic-layer/
Back to lab: https://live-demo-lab.vercel.app
Code and architecture: https://github.com/manavshrivastavagit/live-demo-lab/tree/main/demos/semantic-layer

## What it proves

Ask business questions in plain language, see governed SQL, lineage, guardrails and MCP tool trace.

Production proof: 1,000 users, 100 agents, 50 queries/user/day. Synthetic data only, simulation versus real inference is labelled on the page.

## Workflow

1. Business user asks a question
2. Semantic layer maps terms to metrics
3. Guardrails validate the query
4. SQL runs on the warehouse
5. Answer returns with lineage

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/demos/semantic-layer/
```

No build step, no API keys, nothing typed leaves the browser.

## Code map

- `index.html` page structure, live application first, then workflow, architecture, proof, edge cases, scaling and discussion
- `app.js` demo logic in commented sections: data, state, rendering, handlers, init
- `data/` sample data mirrored in `app.js` so the static page needs no fetch and never breaks offline
- `architecture.md` full architecture with diagrams, contracts, failure modes and scaling
- Shared styles live in `../../assets/styles.css`

## Architecture summary

See [architecture.md](architecture.md) for component and sequence diagrams, data flow, contracts, state, failure modes, security, cost and latency honesty, and 10x and 100x scaling.

## Evaluation, edge cases, scaling

Evaluation numbers, edge cases and failure modes are stated on the live page and in `architecture.md`. Baselines are reported even when they win. Scaling path names the first bottleneck before adding model size.

## Discussion questions

1. Where does this design break first at your scale?
2. What evaluation would convince your risk team?
3. Which step should stay human, and why?
4. What is the cost ceiling per successful outcome?

## Production architecture and cost pack

See [architecture.md](architecture.md) for production reference architecture, AWS, Azure and GCP service mapping, deployment topology, resource sizing, monthly and yearly cost estimates by tier, scaling, security, observability and 18 interview discussion topics with answer pointers. Flagship platform view: [docs/production-architecture.md](../../docs/production-architecture.md).
