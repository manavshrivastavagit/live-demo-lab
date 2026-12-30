# RAG Evaluation Lab, Architecture

Personal Lab demo, synthetic data, browser-local execution. Production pattern below is the discussion architecture.

## Components

```mermaid
flowchart TD
  N0["Ingestion: Parsing, chunking and metadata filters"]
  N1["Index: Vector plus keyword hybrid search"]
  N2["Retrieval: Top-k, rerank and diversity controls"]
  N3["Generation: Grounded answer with citation ids"]
  N4["Evaluation: Faithfulness, precision, recall and latency"]
  N0 --> N1
  N1 --> N2
  N2 --> N3
  N3 --> N4
```

## Sequence

```mermaid
sequenceDiagram
  participant U as User
  participant UI as Demo page
  participant S as System
  participant H as Human gate
  U->>UI: Input or action
  UI->>S: Validate and process
  S-->>UI: Result with confidence or trace
  UI->>H: Approval where irreversible
  H-->>UI: Approve or reject
  UI-->>U: Final result and audit entry
```

## Data flow and contracts

1. Documents chunked with overlap
2. Embeddings and keyword index built
3. Hybrid retrieval ranks candidate chunks
4. Reranker selects evidence
5. Answer generated with citations and scored

Inputs are synthetic sample data from `data/sample.json`, mirrored in `app.js`. Outputs carry confidence, trace or decision fields so a reviewer can audit every result. No network calls, no API keys, no visitor data leaves the browser.

## Failure modes

- Relevant chunk ranked low, hybrid search and rerank
- Citation does not support claim, faithfulness check
- Chunk too small loses context, overlap tuning

## Edge cases

- Question needs two documents combined
- Stale document contradicts new policy
- No answer in corpus, system must refuse

## Security and governance

Access control at chunk level, prompt injection screening on documents, citation audit trail.

## Cost and latency honesty

Public demo cost is zero because logic runs in the browser. Production cost drivers are model calls, retrieval, storage and human review time, tracked per request in the observability pattern. Latency budgets are set per stage with graceful degradation.

## Scaling 10x and 100x

Incremental indexing, metadata partitions, cache frequent queries, evaluate on a golden set before every release. At 100x, partition by tenant, cache aggressively, move hot paths to smaller models or edge inference, and keep human review only where confidence or risk demands it.

<!-- production-pack:start -->
## Production-grade architecture pack

This section is the interview and client discussion pack for taking the demo to production. The public demo runs in the browser on synthetic data at zero hosting cost. Figures below are planning estimates in USD, not vendor quotes. Validate with current cloud pricing, committed-use discounts and real traffic before committing budget.

### Production reference architecture

Core production pattern: Embeddings, hybrid retrieval, reranker and LLM answer with citations. Main components: ingestion pipeline, chunker, vector and keyword indexes, retriever, reranker, generator, eval harness.

```mermaid
flowchart LR
  U[Users and channels] --> CDN[CDN and WAF]
  CDN --> GW[API gateway and auth]
  GW --> APP[Application services]
  APP --> AI[AI layer: Embeddings, hybrid retrieval, reranker and LLM answer with citations]
  APP --> Q[Queue and async workers]
  APP --> DB[(Operational DB and cache)]
  AI --> VEC[(Vector and object storage)]
  APP --> OBS[Logs, metrics, traces, evals]
  Q --> HUMAN[Human review and approval]
  HUMAN --> APP
```

```mermaid
sequenceDiagram
  participant User
  participant Gateway
  participant App
  participant AI as AI layer
  participant Data
  participant Review as Human review
  User->>Gateway: authenticated request, tenant context
  Gateway->>App: validated request, rate limit, request id
  App->>AI: task with governed context and tools
  AI->>Data: retrieval or tool calls, scoped credentials
  Data-->>AI: evidence and results
  AI-->>App: output with confidence and citations or evidence
  alt low confidence or risky action
    App->>Review: approval task with full context
    Review-->>App: approve, edit or reject
  end
  App-->>User: result, audit id, feedback control
```

### Multi-cloud service mapping

| Component | AWS | Azure | GCP | Design note |
|---|---|---|---|---|
| CDN and WAF | CloudFront, WAF | Front Door, WAF | Cloud CDN, Cloud Armor | Cache static assets, block abuse at edge |
| API gateway and auth | API Gateway, Cognito | API Management, Entra ID | API Gateway, Identity Platform | Tenant claims, quotas, request ids |
| Compute | ECS Fargate or EKS, Lambda | Container Apps or AKS, Functions | Cloud Run or GKE, Cloud Functions | Serverless first, Kubernetes when GPU or long-running workers dominate |
| Queue and events | SQS, EventBridge | Service Bus, Event Grid | Pub/Sub, Eventarc | Async jobs, retries, dead-letter queues |
| Cache | ElastiCache Redis | Azure Cache for Redis | Memorystore | Sessions, rate limits, result cache |
| Database | Aurora PostgreSQL, DynamoDB | Azure SQL or Cosmos DB | Cloud SQL, Firestore | Postgres default, document store only where access pattern fits |
| Vector search | OpenSearch, pgvector | Azure AI Search, pgvector | Vertex AI Vector Search, pgvector | ACL filters before ranking |
| Object storage | S3 | Blob Storage | Cloud Storage | Versioning, lifecycle, signed URLs |
| Model serving | Bedrock, SageMaker | Azure OpenAI, AI Foundry | Vertex AI | Provider abstraction, model version pinning |
| Secrets | Secrets Manager, KMS | Key Vault | Secret Manager, KMS | Short-lived tokens, rotation, envelope encryption |
| Observability | CloudWatch, X-Ray | Azure Monitor, App Insights | Cloud Monitoring, Trace | OpenTelemetry traces across app and model calls |

### Deployment topology and delivery

- Environments: dev, stage, prod, with stage mirroring prod topology at smaller scale and synthetic or masked data only.
- Infrastructure as code: Terraform for multi-cloud portability, Bicep acceptable for Azure-only estates. No console changes in prod.
- CI/CD: build, unit and contract tests, security scan, offline AI eval gate, container signing, canary deploy, automated rollback on SLO burn.
- Compute decision: serverless containers by default for API and workers. Kubernetes only when GPU scheduling, custom networking or steady high utilisation makes it cheaper to operate. Long jobs always queue based.
- Release: feature flags for prompt, model and workflow versions. Every AI change is a release with eval evidence, not a silent config edit.

### Resource sizing

Assumptions: volumes below are completed answered questions per month. Peak traffic assumed 3x average hour. Availability target 99.9% for the application tier. Human review cost excluded from cloud totals and called out separately because it is usually the largest operational line.

| Tier | Volume | App compute | AI and model | Data and storage | Network and observability | Monthly total | Yearly total | Cost per 1,000 answered questions |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Small | 20,000 answered questions/month | $240 | $550 | $220 | $150 | **$1,160** | **$13,920** | $58.00 |
| Medium | 200,000 answered questions/month | $1,400 | $4,600 | $1,600 | $900 | **$8,500** | **$102,000** | $42.50 |
| Large | 2,000,000 answered questions/month | $10,500 | $39,000 | $12,000 | $6,500 | **$68,000** | **$816,000** | $34.00 |

Indicative resources: Small runs 2 to 4 small container replicas, 1 to 2 vCPU and 2 to 4 GB RAM each, managed Postgres, Redis cache, object storage under 500 GB. Medium runs 6 to 16 replicas with autoscaling, read replica database, dedicated queue workers, 2 to 10 TB storage. Large runs multi-AZ fleets, partitioned data, regional caches, GPU workers where the demo needs them, and committed-use pricing. Bottleneck to watch first: index freshness and reranker latency.

Free demo cost stays zero: static hosting on Vercel, GitHub Pages and Hugging Face Spaces, inference simulated or run in the visitor browser, synthetic data only.

### Scaling, reliability and performance

- Latency budget: 900 ms / 2.5 s cited answer. Measure end to end per stage, alert on p95, not averages.
- 10x scale: autoscale stateless services, cache hot paths, move slow work to queues, add read replicas, tighten per-tenant quotas.
- 100x scale: partition by tenant or region, precompute aggregates, sample human review and evals, negotiate committed model capacity, load test the bottleneck before buying bigger models.
- Backpressure: queue depth alarms, graceful degradation to smaller model or cached answer, clear user messaging instead of silent timeouts.
- SLO and SLA: 99.9% availability, p95 latency target above, error budget policy pauses feature releases when burned.
- HA and DR: multi-AZ by default, backups with tested restore, RTO 4 hours and RPO 1 hour for standard tier, multi-region active-passive for regulated or revenue-critical use.
- Load test plan: realistic payload mix, peak 3x, soak test for memory leaks, chaos test killing a worker and a model provider.

### Security, privacy and compliance

- AuthN and AuthZ: SSO with OIDC or SAML, role based access, tenant isolation enforced in data layer, not only UI.
- Data protection: TLS everywhere, encryption at rest with managed keys, PII redaction before model calls and logs, retention by data class.
- AI-specific risks: prompt injection, tool abuse, data exfiltration and model output handling, covered by input, retrieval, tool and output guardrails.
- Audit: immutable log of user, tenant, prompt and model version, tool calls, approvals and outputs, exportable for SOC 2, GDPR, UAE PDPL and India DPDP reviews.
- Secrets: vault managed, short-lived scoped tokens for tools, rotation tested, never in prompts, code or tickets.

### Data, evaluation and model governance

- Data lifecycle: ingestion contracts, schema versioning, lineage from source to answer, quality checks, deletion propagation to indexes and caches.
- Evaluation: golden dataset per release, offline gate, shadow traffic, online sampling with human labels, drift alerts on input mix and quality.
- Feedback loop: user corrections and reviewer edits become labelled data only after privacy review and deduplication.
- Model governance: registry with owner, version, eval scores, cost profile, approval record and rollback target for every model and prompt.

### Observability and operations

- Telemetry: structured logs, metrics, OpenTelemetry traces, token and cost accounting per tenant, feature and model version.
- Alerts: SLO burn, queue depth, model error rate, cost anomaly, eval quality drop, security guardrail spikes.
- Runbooks: provider outage, bad model release, data pipeline stall, cost spike, security incident, each with owner and first three actions.
- Ownership: product owner, platform owner, AI owner, on-call rota, weekly quality and cost review, monthly architecture review.

### Risks, tradeoffs and exit plan

- Main risks: model quality drift, provider price or policy change, data quality debt, human review capacity, compliance scope creep.
- Build versus buy: buy commodity model inference and managed data services, build domain workflow, evaluation, guardrails and user experience.
- Vendor lock-in control: provider abstraction layer, open data formats, portable containers and Terraform, annual exit test restoring core service on a second cloud.
- Cost control: budgets and alerts per tenant, token caps, caching, smaller models for easy cases, human review only where confidence or risk demands it.

### Interview discussion topics

1. **Chunk size and overlap tradeoffs?** Measured on golden set, structure-aware splitting.
2. **Hybrid versus vector only?** Keyword catches codes and names, vector catches meaning.
3. **Faithfulness measurement?** Claim-level checks against retrieved evidence.
4. **No-answer behaviour?** Refuse or clarify when evidence weak, never invent.
5. **Stale documents?** Versioning, effective dates, deletion propagation to index.
6. **Access control in retrieval?** ACL filters before ranking, tenant partitions.
7. **Eval set construction?** Real questions, hard negatives, human labels, regression gate.
8. **Cost per answer?** Embedding amortised, rerank and generation tokens per query.
9. **What breaks first at 10x traffic, and what is the cheapest fix?** Bottleneck named in sizing, then cache, queue or replicas before bigger models.
10. **How do you prove quality before launch?** Golden dataset, offline eval gate, shadow mode, staged rollout with rollback.
11. **What is the unit economics?** Cost per successful answered question, tracked weekly against the estimate table.
12. **Build versus buy for the model layer?** Buy commodity inference, build workflow, data and evaluation moats.
13. **Vendor lock-in exit plan?** Provider abstraction, open formats, portable IaC, tested restore on second cloud.
14. **Data residency for UAE, India and EU users?** Region pinning, tenant routing, PDPL, DPDP and GDPR controls.
15. **How are secrets and credentials handled?** Managed vault, short-lived tokens, rotation, no secrets in prompts or code.
16. **What does on-call look like?** SLO alerts, runbooks, error budget, blameless post-incident review.
17. **How do you handle a bad model release?** Version pinning, canary, instant rollback, user communication template.
18. **What would you cut if budget halved?** Smaller model, caching, sampling evals, async paths, keep human gates on risky actions.
<!-- production-pack:end -->
