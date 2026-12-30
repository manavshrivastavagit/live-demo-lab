# MCP Tool Playground

Personal Lab demo by Manav Shrivastava, built personally to explore the latest AI technology hands-on. Distinct from the nine production enterprise solutions.

Live: https://live-demo-lab.vercel.app/demos/mcp-tool-playground/
Lab: https://live-demo-lab.vercel.app

## What it proves

Tool discovery, schema validation, permission guardrails and audit log for MCP servers. Discover sample MCP tools, edit tool arguments as JSON, validate them against the schema, and run calls to CRM, calendar and ticket tools. Write actions need permission, and every call lands in the audit log.

Honesty label: Simulation with schema validation. Synthetic data only, runs in the browser, nothing typed or uploaded leaves the page.

## Workflow

1. Client connects and discovers tools
2. Model selects a tool and drafts arguments
3. Schema validation checks types and required fields
4. Permission gate approves write actions
5. Result returns and audit log records the call

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/demos/mcp-tool-playground/
```

## Code map

- `index.html` page structure, workflow and architecture sections
- `app.js` interactive logic, commented sections
- `data/sample.json` sample data mirrored in app.js for zero-build reliability
- `architecture.md` component and sequence diagrams, contracts, failure modes, scaling
- Shared design: `../../assets/styles.css`

## Evaluation

Try the happy path, then the failure examples built into the page. Edge cases: Tool returns partial data; Schema changes between versions; Model invents an argument field.

## Scaling and discussion

Stateless tool servers, per-tenant credentials, rate limits per tool, contract tests on schema change.

Discuss: MCP versus direct API integration; Tool permission design for agents; Versioning tools without breaking clients.

## Hosting

Primary live: https://live-demo-lab.vercel.app/demos/mcp-tool-playground/ (Vercel free Hobby). Mirror: GitHub Pages and Hugging Face static Space where verified in root README hosting matrix. Best alternative: Cloudflare Workers for tool servers, Upstash Redis for audit queue. Configs in repo root: netlify.toml, firebase.json, render.yaml, wrangler.toml, railway.json, deno.json.

## Production architecture and cost pack

See [architecture.md](architecture.md) for production reference architecture, AWS, Azure and GCP service mapping, deployment topology, resource sizing, monthly and yearly cost estimates by tier, scaling, security, observability and 18 interview discussion topics with answer pointers. Flagship platform view: [docs/production-architecture.md](../../docs/production-architecture.md).
