# Realtime Vision Studio, Architecture

Personal Lab demo, real on-device inference. The public page runs four MediaPipe models in the visitor browser on the visitor webcam, uploaded image or uploaded video. No simulation, no sample scene, no server inference, frames never leave the device. Production pattern below the pack marker is the discussion architecture for taking this to a deployed product.

## Real pipeline in this demo

```mermaid
flowchart LR
  CAM["Webcam getUserMedia, uploaded image or video"] --> PRE["Preprocess, resize and normalize to model tensor, MediaPipe runtime"]
  PRE --> MODEL["MediaPipe model, GPU delegate, CPU fallback"]
  MODEL --> POST["Postprocess, confidence threshold, boxes, landmarks, gesture geometry"]
  POST --> OVERLAY["Canvas overlay aligned to video, live labels"]
  POST --> STATS["FPS, inference ms, detection counts, session summary"]
```

## Models, lazy loaded per mode

| Mode | MediaPipe task | Model file | Size | Output contract |
|---|---|---|---:|---|
| Object detection | ObjectDetector | EfficientDet-Lite0 float16 | 7.3 MB | detections, boundingBox in pixels, categories with COCO label and score, max 20 |
| Face detection | FaceDetector | BlazeFace short range float16 | 0.2 MB | detections, boundingBox, 6 normalized keypoints, score |
| Hand tracking | HandLandmarker | Hand Landmarker float16 | 7.8 MB | landmarks 21 normalized points per hand, up to 2 hands, handedness and score |
| Pose tracking | PoseLandmarker | Pose Landmarker Lite float16 | 5.8 MB | landmarks 33 normalized points with visibility, 1 pose |

Runtime: `@mediapipe/tasks-vision` 0.10.14 ES module and WebAssembly fileset from jsDelivr CDN, model files from Google storage, both verified reachable. Running mode VIDEO for camera and uploaded video with monotonic timestamps, IMAGE for uploaded stills, switched with setOptions and restored after. Gesture labels are computed in page code from hand landmark geometry, finger extension by tip to wrist distance, and labelled as heuristic. Face mode is detection only, no embeddings, no identity.

## Sequence

```mermaid
sequenceDiagram
  participant U as User
  participant UI as Demo page
  participant CAM as Camera or file
  participant MP as MediaPipe runtime
  U->>UI: Click Start Camera, pick mode
  UI->>CAM: getUserMedia, permission prompt
  CAM-->>UI: MediaStream, device list for selector
  UI->>MP: Lazy load task, GPU delegate, CPU fallback on failure
  loop Each new video frame
    UI->>MP: detectForVideo frame and timestamp
    MP-->>UI: Boxes, landmarks, scores
    UI->>UI: Threshold filter, overlay draw, stats update
  end
  U->>UI: Stop Camera
  UI->>CAM: Stop all tracks, release device
```

## Data flow and contracts

1. Frames captured locally from webcam, uploaded image or uploaded video
2. MediaPipe runtime preprocesses each frame to the model input tensor
3. Inference on GPU delegate where available, CPU fallback, delegate shown on page
4. Postprocess applies the visitor confidence threshold, draws boxes and skeletons, computes gesture from landmarks
5. Telemetry is local only, FPS, inference milliseconds, live labels, session counts, snapshot download composited in browser

Configuration lives in `data/sample.json` mirrored in `app.js`, model URLs, sizes and options. No API keys. Network use is model and runtime download only, cached by the browser after first load. Camera requires HTTPS or localhost and explicit user click, stop releases tracks immediately.

## Failure modes

- Model or runtime CDN blocked, exact error shown with retry, nothing drawn, no fake detections
- GPU delegate creation fails, automatic CPU fallback, delegate label updates, FPS drops honestly
- Camera permission denied, busy or missing, named recovery steps, upload image or video runs the same models
- Inference throws mid-stream, loop stops, error surfaced, camera can be restarted
- Identity is not tracked across frames in this demo, labels are per-frame model output, production tracker design is in the pack below

## Edge cases

- Low light, motion blur and small or occluded objects drop confidence below threshold
- Mirror preview flips overlay coordinates in code so labels stay readable
- Uploaded image switches task to IMAGE mode and back, stills and video share one model instance
- Weak devices show real inference milliseconds, threshold and mode choice are the visitor levers

## Security and governance

On-device inference, no frame upload, consent before camera starts, visible browser camera indicator, stop button releases the device. Face detection without recognition avoids biometric identity processing in this demo. Production consent, retention and workplace policy design is in the pack below.

## Cost and latency honesty

Public demo cost is zero, inference runs on the visitor device, hosting is static files plus model CDN downloads of 0.2 to 7.8 MB per mode on first use. Latency is measured live per frame on the page, not claimed. Production cost drivers are edge hardware or cloud GPU, event storage and human review, estimated in the pack below.

## Scaling 10x and 100x

Edge first, send events not video. Cloud only for hard frames, model updates over the air with rollback. At 100x, partition by tenant and site, cache aggressively, move hot paths to smaller models or edge inference, and keep human review only where confidence or risk demands it.

<!-- production-pack:start -->
## Production-grade architecture pack

This section is the interview and client discussion pack for taking the demo to production. The public demo runs real MediaPipe models in the browser on the visitor camera at zero hosting cost. Figures below are planning estimates in USD, not vendor quotes. Validate with current cloud pricing, committed-use discounts and real traffic before committing budget.

### Production reference architecture

Core production pattern: Edge detection and tracking models, optional cloud analytics. Main components: edge capture, on-device inference, tracker, event publisher, cloud dashboard, model updater.

```mermaid
flowchart LR
  U[Users and channels] --> CDN[CDN and WAF]
  CDN --> GW[API gateway and auth]
  GW --> APP[Application services]
  APP --> AI[AI layer: Edge detection and tracking models, optional cloud analytics]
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

Assumptions: volumes below are completed camera stream hours per month. Peak traffic assumed 3x average hour. Availability target 99.9% for the application tier. Human review cost excluded from cloud totals and called out separately because it is usually the largest operational line.

| Tier | Volume | App compute | AI and model | Data and storage | Network and observability | Monthly total | Yearly total | Cost per 1,000 camera stream hours |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Small | 100 camera stream hours/month | $150 | $120 | $80 | $100 | **$450** | **$5,400** | $4,500.00 |
| Medium | 1,000 camera stream hours/month | $900 | $800 | $600 | $700 | **$3,000** | **$36,000** | $3,000.00 |
| Large | 10,000 camera stream hours/month | $7,000 | $6,000 | $5,000 | $5,200 | **$23,200** | **$278,400** | $2,320.00 |

Indicative resources: Small runs 2 to 4 small container replicas, 1 to 2 vCPU and 2 to 4 GB RAM each, managed Postgres, Redis cache, object storage under 500 GB. Medium runs 6 to 16 replicas with autoscaling, read replica database, dedicated queue workers, 2 to 10 TB storage. Large runs multi-AZ fleets, partitioned data, regional caches, GPU workers where the demo needs them, and committed-use pricing. Bottleneck to watch first: edge GPU capacity and bandwidth if video leaves site.

Free demo cost stays zero: static hosting on Vercel, GitHub Pages and Hugging Face Spaces, inference runs in the visitor browser on real camera frames that never leave the device.

### Scaling, reliability and performance

- Latency budget: 40 ms / 120 ms frame inference on edge. Measure end to end per stage, alert on p95, not averages.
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

1. **Why edge instead of cloud video?** Latency, bandwidth, privacy, works offline.
2. **Tracking identity across cameras?** Re-identification limits, privacy rules, event-level fusion.
3. **Low light and occlusion?** Sensor choice, augmentation, confidence-aware alerts.
4. **Model updates to fleet?** Signed OTA, canary devices, rollback.
5. **Privacy by design?** On-device processing, blurred faces, event metadata only.
6. **FPS versus accuracy tradeoff?** Frame skipping, region of interest, model size per device.
7. **Alert fatigue?** Temporal smoothing, zone rules, precision targets per use case.
8. **Hardware sizing per site?** Streams per accelerator measured, thermal and power limits.
9. **What breaks first at 10x traffic, and what is the cheapest fix?** Bottleneck named in sizing, then cache, queue or replicas before bigger models.
10. **How do you prove quality before launch?** Golden dataset, offline eval gate, shadow mode, staged rollout with rollback.
11. **What is the unit economics?** Cost per successful camera stream hour, tracked weekly against the estimate table.
12. **Build versus buy for the model layer?** Buy commodity inference, build workflow, data and evaluation moats.
13. **Vendor lock-in exit plan?** Provider abstraction, open formats, portable IaC, tested restore on second cloud.
14. **Data residency for UAE, India and EU users?** Region pinning, tenant routing, PDPL, DPDP and GDPR controls.
15. **How are secrets and credentials handled?** Managed vault, short-lived tokens, rotation, no secrets in prompts or code.
16. **What does on-call look like?** SLO alerts, runbooks, error budget, blameless post-incident review.
17. **How do you handle a bad model release?** Version pinning, canary, instant rollback, user communication template.
18. **What would you cut if budget halved?** Smaller model, caching, sampling evals, async paths, keep human gates on risky actions.
<!-- production-pack:end -->
