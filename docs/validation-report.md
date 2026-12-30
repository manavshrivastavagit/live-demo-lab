# Live Demo Lab validation report

Validated 30 Dec 2026. Method: HTTP checks on landing and all 16 demo pages on Vercel, mirror spot checks on Hugging Face Space and GitHub Pages, Node DOM harness exercising every demo handler with stubbed browser APIs, internal link check, copy check for em dashes, banned word and confidential names.

Result: 16 of 16 demos pass. Landing and all 16 pages returned HTTP 200. Internal links: 0 missing. Copy: clean. Honest simulation labels preserved, synthetic data only.

| Demo | Result | Harness | Demo readiness | Live URL |
|---|---|---|---:|---|
| fine-tuning-playground | Pass | 2 handlers exercised | 9.4/10 | https://live-demo-lab.vercel.app/demos/fine-tuning-playground/ |
| rag-evaluation-lab | Pass | 3 handlers exercised | 9.4/10 | https://live-demo-lab.vercel.app/demos/rag-evaluation-lab/ |
| semantic-layer | Pass | 1 handlers exercised | 9.4/10 | https://live-demo-lab.vercel.app/demos/semantic-layer/ |
| ticket-triage | Pass | 4 handlers exercised | 9.4/10 | https://live-demo-lab.vercel.app/demos/ticket-triage/ |
| agent-hub | Pass | 1 handlers exercised | 9.3/10 | https://live-demo-lab.vercel.app/demos/agent-hub/ |
| ai-security-red-team | Pass | 4 handlers exercised | 9.3/10 | https://live-demo-lab.vercel.app/demos/ai-security-red-team/ |
| live-copilot | Pass | 2 handlers exercised | 9.3/10 | https://live-demo-lab.vercel.app/demos/live-copilot/ |
| llm-observability-evals | Pass | 1 handlers exercised | 9.3/10 | https://live-demo-lab.vercel.app/demos/llm-observability-evals/ |
| mcp-tool-playground | Pass | 2 handlers exercised | 9.3/10 | https://live-demo-lab.vercel.app/demos/mcp-tool-playground/ |
| multimodal-document-intelligence | Pass | 2 handlers exercised | 9.3/10 | https://live-demo-lab.vercel.app/demos/multimodal-document-intelligence/ |
| voice-trainer | Pass | 5 handlers exercised | 9.3/10 | https://live-demo-lab.vercel.app/demos/voice-trainer/ |
| agent-browser-operator | Pass | 2 handlers exercised | 9.2/10 | https://live-demo-lab.vercel.app/demos/agent-browser-operator/ |
| edge-ai-optimizer | Pass | 1 handlers exercised | 9.2/10 | https://live-demo-lab.vercel.app/demos/edge-ai-optimizer/ |
| realtime-vision-studio | Pass | 3 handlers exercised | 9.2/10 | https://live-demo-lab.vercel.app/demos/realtime-vision-studio/ |
| vision-bom | Pass | 2 handlers exercised | 9.2/10 | https://live-demo-lab.vercel.app/demos/vision-bom/ |
| voice-to-action-assistant | Pass | 4 handlers exercised | 9.2/10 | https://live-demo-lab.vercel.app/demos/voice-to-action-assistant/ |

Readiness basis: working interaction, clear workflow, architecture pack in folder, honest labels, discussion depth. Known limits: public demos simulate production AI in the browser, webcam and microphone depend on visitor browser permission with typed fallbacks, data JSON is mirrored in app.js for zero-build reliability.

Production architecture, multi-cloud mapping, sizing and monthly and yearly cost estimates: [production-architecture.md](production-architecture.md) and each demo folder architecture.md.
