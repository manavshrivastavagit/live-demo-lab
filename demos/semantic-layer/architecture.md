# Enterprise Semantic Layer, Text-to-SQL

Production proof: 1,000 users, 100 agents, 50 queries/user/day, MCP and A2A.

Demo honesty: the public page is a browser simulation on synthetic data unless stated otherwise. Production architecture below is the real design pattern from delivery experience, with client details removed.

## Architecture

```mermaid
flowchart LR
  A[User] --> B[Experience layer]
  B --> C[AI services]
  C --> D[Governed tools and data]
  C --> E[Evaluation and audit]
  E --> F[Human review where needed]
```

User or agent -> semantic metric resolution -> access check -> SQL generation against semantic model -> read-only warehouse execution -> lineage log.

## Sequence

```mermaid
sequenceDiagram
  User -> Agent: business question
  Agent -> MCP tool semantic.resolve_metric
  MCP -> Access check: role and row security
  Agent -> Warehouse: governed SQL, read-only
  Warehouse -> User: result plus lineage
```

## Data flow and contracts

MCP tools: resolve_metric, check_access, execute_readonly, record_lineage. Metric contract: name, definition, owner, version, grain, allowed dimensions.

## State

Public demo state lives only in the browser tab and resets on reload. Production state is server-side, versioned and auditable, with the contracts above as the boundary.

## Edge cases and failure modes

Ambiguous metric, hallucinated join blocked by semantic constraints, expensive query, stale definition.

## Scaling 10x and 100x

Metric store shared by BI and agents, result caching, query federation, usage analytics. Governance and caching dominate at 50k queries/day.

At 100x, add regional deployment, stricter cost budgets per tenant, sampled human evaluation, and capacity planning on the bottleneck named above before adding model size.

## Cost and latency notes

Public demo cost is zero, it runs in the browser. Production cost drivers are model calls, streaming minutes, retrieval and human review time. Latency budget is set per interaction and measured end to end, not per model call alone. Illustrative figures on the demo page are labelled illustrative.

## Security and governance

Read-only execution, PII excluded from semantic models, full query audit.

## Discussion guide

1. Where does this design break first at your scale?
2. What evaluation would convince your risk team?
3. Which step should stay human, and why?
4. What is the cost ceiling per successful outcome?

<!-- production-pack:start -->
## Production-grade architecture pack

This section is the interview and client discussion pack for taking the demo to production. The public demo runs in the browser on synthetic data at zero hosting cost. Figures below are planning estimates in USD, not vendor quotes. Validate with current cloud pricing, committed-use discounts and real traffic before committing budget.

### Production reference architecture

Core production pattern: LLM planner over governed semantic model, SQL generation with guardrails. Main components: semantic catalogue, metric definitions, query planner, SQL validator, warehouse executor, lineage and audit.

```mermaid
flowchart LR
  U[Users and channels] --> CDN[CDN and WAF]
  CDN --> GW[API gateway and auth]
  GW --> APP[Application services]
  APP --> AI[AI layer: LLM planner over governed semantic model, SQL generation with guardrails]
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

Assumptions: volumes below are completed business questions per month. Peak traffic assumed 3x average hour. Availability target 99.9% for the application tier. Human review cost excluded from cloud totals and called out separately because it is usually the largest operational line.

| Tier | Volume | App compute | AI and model | Data and storage | Network and observability | Monthly total | Yearly total | Cost per 1,000 business questions |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Small | 20,000 business questions/month | $250 | $500 | $400 | $150 | **$1,300** | **$15,600** | $65.00 |
| Medium | 200,000 business questions/month | $1,500 | $4,200 | $3,500 | $900 | **$10,100** | **$121,200** | $50.50 |
| Large | 2,000,000 business questions/month | $11,000 | $36,000 | $30,000 | $6,500 | **$83,500** | **$1,002,000** | $41.75 |

Indicative resources: Small runs 2 to 4 small container replicas, 1 to 2 vCPU and 2 to 4 GB RAM each, managed Postgres, Redis cache, object storage under 500 GB. Medium runs 6 to 16 replicas with autoscaling, read replica database, dedicated queue workers, 2 to 10 TB storage. Large runs multi-AZ fleets, partitioned data, regional caches, GPU workers where the demo needs them, and committed-use pricing. Bottleneck to watch first: warehouse concurrency and query cost.

Free demo cost stays zero: static hosting on Vercel, GitHub Pages and Hugging Face Spaces, inference simulated or run in the visitor browser, synthetic data only.

### Scaling, reliability and performance

- Latency budget: 2 s / 6 s answered question. Measure end to end per stage, alert on p95, not averages.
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

1. **Why semantic layer before text-to-SQL?** Metrics defined once, joins and filters governed, ambiguity reduced.
2. **How is dangerous SQL blocked?** Read-only role, AST validation, row limits, cost caps, allowlisted tables.
3. **Wrong answer handling?** Show SQL, lineage, confidence, clarification questions, feedback loop.
4. **Metric definition ownership?** Data product owners, versioning, change review.
5. **Row-level security?** Identity propagated to warehouse, policy tags on columns.
6. **Cache strategy?** Result cache by metric and filter hash, invalidation on refresh.
7. **MCP and agent access?** Governed tools with scopes, quotas and audit per agent.
8. **Warehouse cost control?** Query budgets per team, materialised aggregates, workload queues.
9. **What breaks first at 10x traffic, and what is the cheapest fix?** Bottleneck named in sizing, then cache, queue or replicas before bigger models.
10. **How do you prove quality before launch?** Golden dataset, offline eval gate, shadow mode, staged rollout with rollback.
11. **What is the unit economics?** Cost per successful business question, tracked weekly against the estimate table.
12. **Build versus buy for the model layer?** Buy commodity inference, build workflow, data and evaluation moats.
13. **Vendor lock-in exit plan?** Provider abstraction, open formats, portable IaC, tested restore on second cloud.
14. **Data residency for UAE, India and EU users?** Region pinning, tenant routing, PDPL, DPDP and GDPR controls.
15. **How are secrets and credentials handled?** Managed vault, short-lived tokens, rotation, no secrets in prompts or code.
16. **What does on-call look like?** SLO alerts, runbooks, error budget, blameless post-incident review.
17. **How do you handle a bad model release?** Version pinning, canary, instant rollback, user communication template.
18. **What would you cut if budget halved?** Smaller model, caching, sampling evals, async paths, keep human gates on risky actions.
<!-- production-pack:end -->
