# Live Demo Lab

Six live enterprise AI demos by **Manav Shrivastava**, AI Solution Architect. Try each demo, then read the architecture and bring hard questions on edge cases, scalability, cost and governance.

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

Real models and Space: https://huggingface.co/manavshrivastava and https://huggingface.co/spaces/manavshrivastava/ticket-triage

## Architecture overview

```mermaid
flowchart TD
  Visitor --> StaticSite[Static site, Vercel or GitHub Pages]
  StaticSite --> Demos[6 in-browser demos, synthetic data]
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
  index.html                 landing page, six demo cards
  assets/styles.css          shared design system
  demos/
    voice-trainer/           index.html, app.js, README.md, architecture.md, data/
    live-copilot/            same structure
    semantic-layer/          same, plus warehouse sample data
    vision-bom/              same, plus component catalogue data
    agent-hub/               same, plus agent plan data
    ticket-triage/           same, plus benchmark data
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
- [Overall architecture](docs/architecture.md)

## Security and data

Synthetic and sample data only. No client names, no confidential material, no personal data collection, no analytics trackers in the demo page. Production designs include PII redaction, role-based access, audit logs and human approval gates, detailed per demo.

## Client meeting discussion guide

1. Pick the demo closest to your problem, try to break it live.
2. Walk the architecture diagram in the matching `docs/` file.
3. Stress edge cases, failure modes and the human review queue.
4. Scale it 10x and 100x, find the first bottleneck and cost driver.
5. Agree evaluation metrics and governance before discussing models.

## License

MIT, see LICENSE. Production figures are Manav Shrivastava confirmed delivery results. Demo code is portfolio material.
