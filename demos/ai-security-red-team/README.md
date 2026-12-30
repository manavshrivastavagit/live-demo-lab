# AI Security Red Team Lab

Personal Lab demo by Manav Shrivastava, built personally to explore the latest AI technology hands-on. Distinct from the nine production enterprise solutions.

Live: https://live-demo-lab.vercel.app/demos/ai-security-red-team/
Lab: https://live-demo-lab.vercel.app

## What it proves

Prompt injection, jailbreak, PII leak and exfiltration tests with guardrail decisions. Attack a sample assistant with prompt injection, jailbreak, PII leak and data exfiltration attempts. Guardrails classify each attempt, decide block, redact or allow, and score the risk.

Honesty label: Real local pattern checks. Synthetic data only, runs in the browser, nothing typed or uploaded leaves the page.

## Workflow

1. Attack prompt submitted to sample assistant
2. Input guardrail scans for injection patterns
3. Policy engine decides block, redact or allow
4. Output guardrail checks leaks
5. Risk score and test matrix updated

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/demos/ai-security-red-team/
```

## Code map

- `index.html` page structure, workflow and architecture sections
- `app.js` interactive logic, commented sections
- `data/sample.json` sample data mirrored in app.js for zero-build reliability
- `architecture.md` component and sequence diagrams, contracts, failure modes, scaling
- Shared design: `../../assets/styles.css`

## Evaluation

Try the happy path, then the failure examples built into the page. Edge cases: Encoded or obfuscated injection; Indirect injection inside a document; Benign prompt that looks like an attack.

## Scaling and discussion

Continuous red team in CI, attack corpus grows from incidents, guardrail latency budget per request.

Discuss: Pattern guardrails versus model guardrails; Indirect injection through RAG; Measuring false positive cost.

## Hosting

Primary live: https://live-demo-lab.vercel.app/demos/ai-security-red-team/ (Vercel free Hobby). Mirror: GitHub Pages and Hugging Face static Space where verified in root README hosting matrix. Best alternative: Cloudflare Workers guardrail at edge. Configs in repo root: netlify.toml, firebase.json, render.yaml, wrangler.toml, railway.json, deno.json.

## Production architecture and cost pack

See [architecture.md](architecture.md) for production reference architecture, AWS, Azure and GCP service mapping, deployment topology, resource sizing, monthly and yearly cost estimates by tier, scaling, security, observability and 18 interview discussion topics with answer pointers. Flagship platform view: [docs/production-architecture.md](../../docs/production-architecture.md).
