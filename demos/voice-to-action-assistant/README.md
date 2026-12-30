# Voice-to-Action Assistant

Personal Lab demo by Manav Shrivastava, built personally to explore the latest AI technology hands-on. Distinct from the nine production enterprise solutions.

Live: https://live-demo-lab.vercel.app/demos/voice-to-action-assistant/
Lab: https://live-demo-lab.vercel.app

## What it proves

Hindi and English commands to calendar, email and task actions with confirmation. Speak or type a command in English or Hindi. Intent and slots are extracted, an action card is prepared, and nothing executes until you confirm.

Honesty label: Browser speech optional. Synthetic data only, runs in the browser, nothing typed or uploaded leaves the page.

## Workflow

1. Speech or text command received
2. Language detected, intent classified
3. Slots extracted: who, when, what
4. Action card prepared for confirmation
5. Confirmed action executes with audit entry

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/demos/voice-to-action-assistant/
```

## Code map

- `index.html` page structure, workflow and architecture sections
- `app.js` interactive logic, commented sections
- `data/sample.json` sample data mirrored in app.js for zero-build reliability
- `architecture.md` component and sequence diagrams, contracts, failure modes, scaling
- Shared design: `../../assets/styles.css`

## Evaluation

Try the happy path, then the failure examples built into the page. Edge cases: Mixed Hindi and English in one sentence; Ambiguous time like kal subah; Background noise corrupts a name.

## Scaling and discussion

On-device wake word, cloud NLU for hard cases, per-user vocabulary, latency budget per stage.

Discuss: Code-switching Hindi English NLU; Confirmation UX that stays fast; Voice latency budget end to end.

## Hosting

Primary live: https://live-demo-lab.vercel.app/demos/voice-to-action-assistant/ (Vercel free Hobby). Mirror: GitHub Pages and Hugging Face static Space where verified in root README hosting matrix. Best alternative: Cloudflare Workers edge NLU, Firebase for action sync. Configs in repo root: netlify.toml, firebase.json, render.yaml, wrangler.toml, railway.json, deno.json.

## Production architecture and cost pack

See [architecture.md](architecture.md) for production reference architecture, AWS, Azure and GCP service mapping, deployment topology, resource sizing, monthly and yearly cost estimates by tier, scaling, security, observability and 18 interview discussion topics with answer pointers. Flagship platform view: [docs/production-architecture.md](../../docs/production-architecture.md).
