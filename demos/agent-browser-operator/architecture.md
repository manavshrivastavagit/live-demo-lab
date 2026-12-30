# Agent Browser Operator, Architecture

Personal Lab demo, synthetic data, browser-local execution. Production pattern below is the discussion architecture.

## Components

```mermaid
flowchart TD
  N0["Planner: Goal decomposition and next action choice"]
  N1["Snapshot: Accessibility tree and DOM summary"]
  N2["Actor: Click, type, scroll with element refs"]
  N3["Verifier: Goal checks after every action"]
  N4["Approval gate: Human confirms submit and payment steps"]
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

1. Task and goal constraints received
2. Page snapshot captured from DOM
3. Planner chooses next action
4. Action executed and result observed
5. Submit waits for human approval

Inputs are synthetic sample data from `data/sample.json`, mirrored in `app.js`. Outputs carry confidence, trace or decision fields so a reviewer can audit every result. No network calls, no API keys, no visitor data leaves the browser.

## Failure modes

- Agent loops on same action, step budget and detection
- Wrong element clicked, verifier rolls back
- Prompt injection in page text, treat page as data

## Edge cases

- Page layout changes mid-task
- Modal or cookie banner blocks action
- Ambiguous button labels

## Security and governance

Sandboxed browser, domain allowlist, no credential typing by agent, approval for irreversible actions.

## Cost and latency honesty

Public demo cost is zero because logic runs in the browser. Production cost drivers are model calls, retrieval, storage and human review time, tracked per request in the observability pattern. Latency budgets are set per stage with graceful degradation.

## Scaling 10x and 100x

Parallel sessions in isolated browsers, replayable traces, action cache for stable flows, cost per task tracked. At 100x, partition by tenant, cache aggressively, move hot paths to smaller models or edge inference, and keep human review only where confidence or risk demands it.

<!-- production-pack:start -->
## Production-grade architecture pack

This section is the interview and client discussion pack for taking the demo to production. The public demo runs in the browser on synthetic data at zero hosting cost. Figures below are planning estimates in USD, not vendor quotes. Validate with current cloud pricing, committed-use discounts and real traffic before committing budget.

### Production reference architecture

Core production pattern: Vision and DOM-grounded agent with approval gates. Main components: task planner, browser fleet, DOM snapshot service, action executor, approval UI, session recorder.

```mermaid
flowchart LR
  U[Users and channels] --> CDN[CDN and WAF]
  CDN --> GW[API gateway and auth]
  GW --> APP[Application services]
  APP --> AI[AI layer: Vision and DOM-grounded agent with approval gates]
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

Assumptions: volumes below are completed browser tasks per month. Peak traffic assumed 3x average hour. Availability target 99.9% for the application tier. Human review cost excluded from cloud totals and called out separately because it is usually the largest operational line.

| Tier | Volume | App compute | AI and model | Data and storage | Network and observability | Monthly total | Yearly total | Cost per 1,000 browser tasks |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Small | 2,000 browser tasks/month | $320 | $600 | $100 | $150 | **$1,170** | **$14,040** | $585.00 |
| Medium | 20,000 browser tasks/month | $2,100 | $4,800 | $700 | $1,000 | **$8,600** | **$103,200** | $430.00 |
| Large | 200,000 browser tasks/month | $15,500 | $40,000 | $5,000 | $7,200 | **$67,700** | **$812,400** | $338.50 |

Indicative resources: Small runs 2 to 4 small container replicas, 1 to 2 vCPU and 2 to 4 GB RAM each, managed Postgres, Redis cache, object storage under 500 GB. Medium runs 6 to 16 replicas with autoscaling, read replica database, dedicated queue workers, 2 to 10 TB storage. Large runs multi-AZ fleets, partitioned data, regional caches, GPU workers where the demo needs them, and committed-use pricing. Bottleneck to watch first: browser session capacity and page latency.

Free demo cost stays zero: static hosting on Vercel, GitHub Pages and Hugging Face Spaces, inference simulated or run in the visitor browser, synthetic data only.

### Scaling, reliability and performance

- Latency budget: 45 s / 3 min per task. Measure end to end per stage, alert on p95, not averages.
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

1. **DOM versus vision grounding?** DOM first for reliability, vision for canvas and layout.
2. **Irreversible actions?** Human approval before submit, payment or delete.
3. **CAPTCHA and bot defences?** Respect site terms, use APIs where available, stop and hand over.
4. **Session isolation?** Ephemeral browsers, credential vault, no shared cookies.
5. **Flaky pages?** Retries with state checks, screenshot evidence, step budgets.
6. **Cost per task?** Browser minutes plus model tokens, cache common flows as scripts.
7. **Audit and replay?** Recorded steps, snapshots, approval record.
8. **When not to use a browser agent?** Stable API exists, use it instead.
9. **What breaks first at 10x traffic, and what is the cheapest fix?** Bottleneck named in sizing, then cache, queue or replicas before bigger models.
10. **How do you prove quality before launch?** Golden dataset, offline eval gate, shadow mode, staged rollout with rollback.
11. **What is the unit economics?** Cost per successful browser task, tracked weekly against the estimate table.
12. **Build versus buy for the model layer?** Buy commodity inference, build workflow, data and evaluation moats.
13. **Vendor lock-in exit plan?** Provider abstraction, open formats, portable IaC, tested restore on second cloud.
14. **Data residency for UAE, India and EU users?** Region pinning, tenant routing, PDPL, DPDP and GDPR controls.
15. **How are secrets and credentials handled?** Managed vault, short-lived tokens, rotation, no secrets in prompts or code.
16. **What does on-call look like?** SLO alerts, runbooks, error budget, blameless post-incident review.
17. **How do you handle a bad model release?** Version pinning, canary, instant rollback, user communication template.
18. **What would you cut if budget halved?** Smaller model, caching, sampling evals, async paths, keep human gates on risky actions.
<!-- production-pack:end -->
