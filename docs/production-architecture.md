# Live Demo Lab production architecture

Flagship multi-cloud platform architecture for all 16 demos: 6 Enterprise Demos and 10 Personal Lab demos. Public demos run free in the browser on synthetic data. This document describes how the same systems run in production for a client, with shared platform services so each product does not rebuild auth, observability, evaluation and guardrails.

Estimates in USD, planning only, not vendor quotes. Small tier assumes the per-demo volumes stated in each architecture pack, 99.9% availability, managed services, human review cost excluded.

## Shared platform

```mermaid
flowchart TB
  subgraph Channels
    WEB[Web and mobile]
    DESK[Agent desktop]
    API[Partner APIs]
  end
  subgraph Platform
    GW[Gateway, auth, tenant quotas]
    ORCH[Workflow and agent orchestration]
    TOOLS[Governed tool registry, MCP]
    EVAL[Evaluation and guardrails]
    OBS[Observability, cost accounting]
  end
  subgraph Products
    P1[Voice and copilot]
    P2[Semantic layer and RAG]
    P3[Vision and documents]
    P4[Agents, MCP, browser operator]
    P5[Triage, fine-tuning, edge]
    P6[Security and observability labs]
  end
  subgraph Data
    DB[(Postgres and cache)]
    VEC[(Vector and object storage)]
    WH[(Warehouse and lineage)]
  end
  Channels --> GW --> ORCH
  ORCH --> Products
  ORCH --> TOOLS
  Products --> Data
  EVAL --> ORCH
  OBS --> ORCH
```

## Platform decisions

- One identity, tenant model, audit log, evaluation harness and cost ledger across products. Product teams own workflow and domain data.
- Serverless containers default. Kubernetes for GPU fleets, realtime media or steady high utilisation. Queue every long or risky job.
- Model provider abstraction with version pinning, canary releases, eval gates and rollback. No silent prompt changes in production.
- Data residency by tenant routing: UAE, India, EU and US regions, with PDPL, DPDP and GDPR controls, retention and deletion propagation.
- Security layers: WAF, gateway auth, tenant isolation in data layer, PII redaction, prompt and tool guardrails, immutable audit.

## Small tier cost summary, all 16

| Demo | Architecture pack | Monthly estimate | Yearly estimate |
|---|---|---:|---:|
| Realtime Voice Agent Trainer | [voice-trainer](../demos/voice-trainer/architecture.md) | $750 | $9,000 |
| Live Call Copilot | [live-copilot](../demos/live-copilot/architecture.md) | $1,580 | $18,960 |
| Enterprise Semantic Layer Text-to-SQL | [semantic-layer](../demos/semantic-layer/architecture.md) | $1,300 | $15,600 |
| Computer Vision Drawing to BOM | [vision-bom](../demos/vision-bom/architecture.md) | $700 | $8,400 |
| Multi-Agent Operations Hub | [agent-hub](../demos/agent-hub/architecture.md) | $1,400 | $16,800 |
| Ticket Triage Fine-Tuning Ladder | [ticket-triage](../demos/ticket-triage/architecture.md) | $350 | $4,200 |
| Multimodal Document Intelligence | [multimodal-document-intelligence](../demos/multimodal-document-intelligence/architecture.md) | $1,170 | $14,040 |
| Realtime Vision Studio | [realtime-vision-studio](../demos/realtime-vision-studio/architecture.md) | $450 | $5,400 |
| RAG Evaluation Lab | [rag-evaluation-lab](../demos/rag-evaluation-lab/architecture.md) | $1,160 | $13,920 |
| MCP Tool Playground | [mcp-tool-playground](../demos/mcp-tool-playground/architecture.md) | $780 | $9,360 |
| Agent Browser Operator | [agent-browser-operator](../demos/agent-browser-operator/architecture.md) | $1,170 | $14,040 |
| LLM Observability and Evals | [llm-observability-evals](../demos/llm-observability-evals/architecture.md) | $930 | $11,160 |
| Fine-Tuning Playground | [fine-tuning-playground](../demos/fine-tuning-playground/architecture.md) | $910 | $10,920 |
| Voice-to-Action Assistant | [voice-to-action-assistant](../demos/voice-to-action-assistant/architecture.md) | $990 | $11,880 |
| AI Security Red Team Lab | [ai-security-red-team](../demos/ai-security-red-team/architecture.md) | $840 | $10,080 |
| Edge AI Optimizer | [edge-ai-optimizer](../demos/edge-ai-optimizer/architecture.md) | $680 | $8,160 |
| **All 16 if run separately at small tier** |  | **$15,160** | **$181,920** |

Shared platform services typically remove 20 to 35 percent duplication when several products run together, mainly gateway, observability, evaluation and identity. Model usage and human review remain product-specific and dominate at scale.

## Discussion guide

1. Which demo maps to your highest-value workflow, and what volume and latency would production need?
2. Where must data reside, and which regulator or client policy drives that?
3. What quality evidence would your risk team need before launch?
4. Which actions must stay human-approved, and what review capacity exists?
5. What is the cost ceiling per successful outcome, not per API call?
6. Build versus buy boundary for models, tools and data platform?
7. Exit plan if a model provider changes price, policy or availability?
8. First 90 days: pilot scope, golden dataset, shadow mode, staged rollout, success metrics.
