# Computer Vision, Drawing to BOM and Quotation

Live demo: https://live-demo-lab.vercel.app/demos/vision-bom/
Back to lab: https://live-demo-lab.vercel.app
Code and architecture: https://github.com/manavshrivastavagit/live-demo-lab/tree/main/demos/vision-bom

## What it proves

Detect components on an engineering drawing, build a bill of materials and quotation, queue low confidence for human review.

Production proof: 1,000 quotations/month, 5 days to 1 day. Synthetic data only, simulation versus real inference is labelled on the page.

## Workflow

1. Drawing or image uploaded
2. Components detected with confidence
3. Quantities extracted and checked
4. BOM and quotation generated
5. Low confidence goes to human review

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/demos/vision-bom/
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
