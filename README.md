# Live Demo Lab

Seventeen live AI demos, six enterprise plus eleven Personal Lab, by **Manav Shrivastava**, AI Solution Architect. Try each demo, then read the architecture and bring hard questions on edge cases, scalability, cost and governance.

Live site: https://live-demo-lab.vercel.app
Profile: https://manavshrivastavagit.github.io
LinkedIn: https://www.linkedin.com/in/manav-shrivastava
Hugging Face: https://huggingface.co/manavshrivastava
Book, AI at Scale: https://www.amazon.in/dp/B0GR1R17YR

## Live demos

| Demo | Live link | Production proof | Public demo honesty |
|---|---|---|---|
| Voice Agent Trainer | https://live-demo-lab.vercel.app/demos/voice-trainer/ | 1,000 agents/month, CSAT 70 to 80, 30% better training | Browser simulation, transparent rubric logic |
| Live Call Copilot | https://live-demo-lab.vercel.app/demos/live-copilot/ | 5,000 calls/day, 20 to 10 min resolution, retention +5% | Browser simulation |
| Semantic Layer Text-to-SQL | https://live-demo-lab.vercel.app/demos/semantic-layer/ | 1,000 users, 100 agents, 50 queries/user/day | Sample warehouse, rule-based parser |
| Drawing to BOM | https://live-demo-lab.vercel.app/demos/vision-bom/ | 1,000 quotations/month, 5 days to 1 day | Canvas heuristic, labelled |
| Multi-Agent Hub | https://live-demo-lab.vercel.app/demos/agent-hub/ | 30 agents, 500 users, 5,000 queries/day | Browser simulation, illustrative cost |
| Ticket Triage Ladder | https://live-demo-lab.vercel.app/demos/ticket-triage/ | 1,000 tickets/day, 90% accuracy, 10% human-in-loop | Keyword demo plus real models on Hugging Face |

## Personal Lab demos

Built personally to explore the latest AI technology hands-on, distinct from the nine production enterprise solutions. No invented personal metrics.

| Demo | Live link | Focus | Public demo honesty |
|---|---|---|---|
| Multimodal Document Intelligence | https://live-demo-lab.vercel.app/demos/multimodal-document-intelligence/ | Personal Lab, latest tech exploration | Browser interactive, synthetic data |
| Realtime Vision Studio | https://live-demo-lab.vercel.app/demos/realtime-vision-studio/ | Personal Lab, latest tech exploration | Real webcam MediaPipe inference on-device, object, face, hand, pose |
| RAG Evaluation Lab | https://live-demo-lab.vercel.app/demos/rag-evaluation-lab/ | Personal Lab, latest tech exploration | Browser interactive, synthetic data |
| MCP Tool Playground | https://live-demo-lab.vercel.app/demos/mcp-tool-playground/ | Personal Lab, latest tech exploration | Browser interactive, synthetic data |
| Agent Browser Operator | https://live-demo-lab.vercel.app/demos/agent-browser-operator/ | Personal Lab, latest tech exploration | Browser interactive, synthetic data |
| LLM Observability and Evals | https://live-demo-lab.vercel.app/demos/llm-observability-evals/ | Personal Lab, latest tech exploration | Browser interactive, synthetic data |
| Fine-Tuning Playground | https://live-demo-lab.vercel.app/demos/fine-tuning-playground/ | Personal Lab, latest tech exploration | Browser interactive, synthetic data |
| Voice-to-Action Assistant | https://live-demo-lab.vercel.app/demos/voice-to-action-assistant/ | Personal Lab, latest tech exploration | Browser interactive, synthetic data |
| AI Security Red Team Lab | https://live-demo-lab.vercel.app/demos/ai-security-red-team/ | Personal Lab, latest tech exploration | Browser interactive, synthetic data |
| Edge AI Optimizer | https://live-demo-lab.vercel.app/demos/edge-ai-optimizer/ | Personal Lab, latest tech exploration | Browser interactive, synthetic data |
| Virtual Cloth Try-On | https://live-demo-lab.vercel.app/demos/virtual-cloth-tryon/ | Personal Lab, latest tech exploration | Real webcam pose overlay on-device plus integrated FASHN VTON v1.5 diffusion via official Space |

Real models and Space: https://huggingface.co/manavshrivastava and https://huggingface.co/spaces/manavshrivastava/ticket-triage

## Architecture overview

```mermaid
flowchart TD
  Visitor --> StaticSite[Static site, Vercel or GitHub Pages]
  StaticSite --> Demos[17 in-browser demos]
  Demos --> HF[Hugging Face models and Spaces]
  StaticSite --> Repo[This repo, code and architecture docs]
  Repo --> Discussion[Client discussion: architecture, edge cases, scale, cost, governance]
```

Design choice: landing page `index.html` plus one folder per demo under `demos/<name>/` containing `index.html`, `app.js`, `README.md`, `architecture.md` and `data/`, with shared `assets/styles.css`. No external CDN, no API keys, no server cost, nothing typed by a visitor leaves the browser. Each demo page carries its workflow, architecture, edge cases, failure modes and scaling path. Production systems behind each demo use the architectures in `docs/`.

## Tech stack

- Public demo: HTML, CSS, vanilla JavaScript, Canvas API, Web Speech API with graceful fallback
- Hosting: Vercel free tier primary, GitHub Pages mirror possible, Hugging Face Spaces for model demos
- Production patterns discussed: OpenAI Realtime audio-to-audio, streaming transcription, RAG with citations, semantic layer with MCP and A2A, computer vision detection plus rules, multi-agent orchestration with critic and approver gates, fine-tuning ladder TF-IDF to DistilBERT to LoRA to ONNX

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Vercel: import this repo, framework preset Other, no build command, output root. Clean URLs are enabled in `vercel.json`, so demo pages resolve without the `.html` suffix.
GitHub Pages: enable Pages on the main branch root.
Hugging Face: model demos live as Spaces linked above, static Spaces run quantized models in the browser.

## Evaluation, honest numbers

Ticket triage ladder measured results: TF-IDF 0.938 accuracy, DistilBERT v2 0.914, LoRA v2 queue accuracy 0.950 on n=40 with JSON validity 1.0 versus 0.475 base, ONNX int8 65 MB at 0.900 on 100 test rows. Baselines are reported even when they beat larger models.

## Repository structure

```text
live-demo-lab/
  index.html                 landing page, 6 enterprise plus 11 Personal Lab cards
  assets/styles.css          shared design system
  demos/
    voice-trainer/           index.html, app.js, README.md, architecture.md, data/
    live-copilot/            same structure
    semantic-layer/          same, plus warehouse sample data
    vision-bom/              same, plus component catalogue data
    agent-hub/               same, plus agent plan data
    ticket-triage/           same, plus benchmark data
    multimodal-document-intelligence/  Personal Lab, same structure
    realtime-vision-studio/  Personal Lab, same structure
    rag-evaluation-lab/      Personal Lab, same structure
    mcp-tool-playground/     Personal Lab, same structure
    agent-browser-operator/  Personal Lab, same structure
    llm-observability-evals/ Personal Lab, same structure
    fine-tuning-playground/  Personal Lab, same structure
    voice-to-action-assistant/ Personal Lab, same structure
    ai-security-red-team/     Personal Lab, same structure
    edge-ai-optimizer/       Personal Lab, same structure
  docs/architecture.md       overall architecture
  docs/discussion-guide.md   client meeting discussion guide
```

## Per-demo architecture

- [Realtime Voice Agent Trainer](demos/voice-trainer/architecture.md)
- [Live Call Copilot](demos/live-copilot/architecture.md)
- [Enterprise Semantic Layer, Text-to-SQL](demos/semantic-layer/architecture.md)
- [Computer Vision, Drawing to BOM](demos/vision-bom/architecture.md)
- [Multi-Agent Operations Hub](demos/agent-hub/architecture.md)
- [Ticket Triage, Fine-Tuning Ladder](demos/ticket-triage/architecture.md)
- [Multimodal Document Intelligence](demos/multimodal-document-intelligence/architecture.md)
- [Realtime Vision Studio](demos/realtime-vision-studio/architecture.md)
- [RAG Evaluation Lab](demos/rag-evaluation-lab/architecture.md)
- [MCP Tool Playground](demos/mcp-tool-playground/architecture.md)
- [Agent Browser Operator](demos/agent-browser-operator/architecture.md)
- [LLM Observability and Evals](demos/llm-observability-evals/architecture.md)
- [Fine-Tuning Playground](demos/fine-tuning-playground/architecture.md)
- [Voice-to-Action Assistant](demos/voice-to-action-assistant/architecture.md)
- [AI Security Red Team Lab](demos/ai-security-red-team/architecture.md)
- [Edge AI Optimizer](demos/edge-ai-optimizer/architecture.md)
- [Overall architecture](docs/architecture.md)

## Security and data

Synthetic and sample data only. No client names, no confidential material, no personal data collection, no analytics trackers in the demo page. Production designs include PII redaction, role-based access, audit logs and human approval gates, detailed per demo.

## Client meeting discussion guide

1. Pick the demo closest to your problem, try to break it live.
2. Walk the architecture diagram in the matching `docs/` file.
3. Stress edge cases, failure modes and the human review queue.
4. Scale it 10x and 100x, find the first bottleneck and cost driver.
5. Agree evaluation metrics and governance before discussing models.


## Hosting matrix, free services

Primary live host is Vercel. Mirrors and configs below are honest about status, config ready does not mean live.

| Service | Best fit | Free catch | Status |
|---|---|---|---|
| Vercel Hobby | All 17 demos, static plus serverless | Personal non-commercial, function limits | Live https://live-demo-lab.vercel.app |
| GitHub Pages | Static mirror of full lab | Public repo, bandwidth fair use | gh-pages branch ready, enable Pages in repo Settings, Pages, branch gh-pages to go live at manavshrivastavagit.github.io/live-demo-lab/ |
| Hugging Face Spaces static | Model and browser inference demos | Static free, Gradio or Docker may need PRO | Live https://huggingface.co/spaces/manavshrivastava/live-demo-lab |
| Cloudflare Pages and Workers | Static mirror, edge guardrails, MCP tools | Workers request and CPU limits | Config ready wrangler.toml, account connect needed |
| Netlify | Static mirror | Credit based free plan | Config ready netlify.toml, account connect needed |
| Firebase Hosting | Static plus Firestore sync | Spark plan quotas | Config ready firebase.json, account connect needed |
| Render | Python APIs, browser agent containers | Free services sleep after idle | Config ready render.yaml, account connect needed |
| Railway | Containers and databases | Monthly usage credit, sleeps idle | Config ready railway.json, account connect needed |
| Streamlit Community Cloud | RAG and observability data apps | Sleeps after inactivity, public repo | Wrappers ready in streamlit/, account connect needed |
| Google Colab | Fine-tuning and vision training proof | Session limits, not client hosting | Notebooks ready in notebooks/, open via GitHub |
| Kaggle Notebooks | Training proof and datasets | Session and GPU quotas | Notebooks ready, account needed to run |
| Supabase, Neon, Upstash, Cloudflare D1 R2 KV | Demo data, pgvector, traces, cache, storage | Free quotas, pause policies vary | Architecture option, no live database in public demo |
| Oracle Cloud Always Free | Always-on VM phase 2 | Capacity and setup effort | Phase 2 option, not used |

Connect steps: Cloudflare `wrangler pages deploy . --project-name live-demo-lab`, Netlify import repo publish root, Firebase `firebase deploy --only hosting`, Render blueprint from render.yaml, Railway deploy from repo, Streamlit deploy streamlit/rag_evaluation_app.py or streamlit/observability_app.py. Colab: open notebooks/fine-tuning-playground.ipynb from GitHub with Open in Colab.

## License

MIT, see LICENSE. Production figures are Manav Shrivastava confirmed delivery results. Demo code is portfolio material.

## Production architecture and costs

[docs/production-architecture.md](docs/production-architecture.md) covers the flagship multi-cloud platform, shared services and small-tier monthly and yearly cost summary for the first 16 demos. Each demo folder `architecture.md` includes production reference architecture, AWS, Azure and GCP mapping, resource sizing, cost tiers, scaling, security, observability and interview discussion topics.
